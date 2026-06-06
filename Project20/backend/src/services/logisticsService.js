import { getOne, run, query } from '../database/connection.js';
import { logger } from '../utils/logger.js';

export const logisticsService = {
  async getLogisticsList({ status, page = 1, pageSize = 20 } = {}) {
    let sql = `
      SELECT l.*, o.total_amount, o.created_at as order_created_at,
             u.username, u.country
      FROM logistics l
      JOIN orders o ON l.order_id = o.id
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND l.status = ?';
      params.push(status);
    }

    const countSql = sql.replace('SELECT l.*, o.total_amount, o.created_at as order_created_at, u.username, u.country', 'SELECT COUNT(*) as total');
    const countResult = await getOne(countSql, params);
    const total = countResult.total;

    sql += ' ORDER BY l.shipped_at DESC, l.id DESC LIMIT ? OFFSET ?';
    params.push(pageSize, (page - 1) * pageSize);

    const list = await query(sql, params);

    return { list, total, page, pageSize };
  },

  async getLogisticsById(id) {
    const logistics = await getOne(`
      SELECT l.*, o.total_amount, o.created_at as order_created_at,
             o.shipping_address, u.username, u.country
      FROM logistics l
      JOIN orders o ON l.order_id = o.id
      JOIN users u ON o.user_id = u.id
      WHERE l.id = ?
    `, [id]);

    if (!logistics) {
      throw new Error('物流记录不存在');
    }

    const tracks = await query(`
      SELECT * FROM logistics_tracks 
      WHERE logistics_id = ? 
      ORDER BY time ASC
    `, [id]);

    return { ...logistics, tracks };
  },

  async getLogisticsByOrderId(orderId, userId) {
    let sql = `
      SELECT l.*, o.total_amount, o.created_at as order_created_at,
             o.shipping_address
      FROM logistics l
      JOIN orders o ON l.order_id = o.id
      WHERE l.order_id = ?
    `;
    const params = [orderId];

    if (userId) {
      sql += ' AND o.user_id = ?';
      params.push(userId);
    }

    const logistics = await getOne(sql, params);

    if (!logistics) {
      return null;
    }

    const tracks = await query(`
      SELECT * FROM logistics_tracks 
      WHERE logistics_id = ? 
      ORDER BY time ASC
    `, [logistics.id]);

    return { ...logistics, tracks };
  },

  async shipOrder(orderId) {
    const order = await getOne('SELECT * FROM orders WHERE id = ?', [orderId]);
    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.status !== 'paid') {
      throw new Error('订单未支付，无法发货');
    }

    const logistics = await getOne('SELECT * FROM logistics WHERE order_id = ?', [orderId]);
    if (!logistics) {
      throw new Error('物流记录不存在');
    }

    await run(`
      UPDATE logistics 
      SET status = 'shipped', shipped_at = CURRENT_TIMESTAMP
      WHERE order_id = ?
    `, [orderId]);

    await run('UPDATE orders SET status = ? WHERE id = ?', ['shipped', orderId]);

    await run(`
      INSERT INTO logistics_tracks (logistics_id, time, status, location, description, is_cross_border)
      VALUES (?, CURRENT_TIMESTAMP, '已揽收', '中国 仓库', '包裹已从仓库发出，等待快递员揽收', 0)
    `, [logistics.id]);

    return this.getLogisticsById(logistics.id);
  },

  async addTrack(logisticsId, { status, location, description, isCrossBorder = false }) {
    const logistics = await getOne('SELECT * FROM logistics WHERE id = ?', [logisticsId]);
    if (!logistics) {
      throw new Error('物流记录不存在');
    }

    await run(`
      INSERT INTO logistics_tracks (logistics_id, time, status, location, description, is_cross_border)
      VALUES (?, CURRENT_TIMESTAMP, ?, ?, ?, ?)
    `, [logisticsId, status, location, description, isCrossBorder ? 1 : 0]);

    if (status === '已签收') {
      await run('UPDATE logistics SET status = ? WHERE id = ?', ['delivered', logisticsId]);
      await run('UPDATE orders SET status = ? WHERE id = ?', ['delivered', logistics.order_id]);
    } else if (status.includes('清关') || status.includes('海关')) {
      await run('UPDATE logistics SET status = ? WHERE id = ?', ['customs', logisticsId]);
    }

    return this.getLogisticsById(logisticsId);
  },

  async simulateLogisticsUpdate(logisticsId) {
    const logistics = await getOne(`
      SELECT l.*, u.country
      FROM logistics l
      JOIN orders o ON l.order_id = o.id
      JOIN users u ON o.user_id = u.id
      WHERE l.id = ?
    `, [logisticsId]);

    if (!logistics) {
      throw new Error('物流记录不存在');
    }

    const tracks = await query(`
      SELECT * FROM logistics_tracks 
      WHERE logistics_id = ? 
      ORDER BY time DESC
      LIMIT 1
    `, [logisticsId]);

    const trackSteps = [
      { status: '已发出', location: '中国 转运中心', description: '包裹已发往国际航班', isCrossBorder: false },
      { status: '海关申报中', location: '中国 上海浦东机场', description: '正在进行出境海关申报', isCrossBorder: true },
      { status: '航班起飞', location: '中国 上海浦东机场', description: '国际航班已起飞', isCrossBorder: true },
      { status: '航班到达', location: `${logistics.country} 国际机场`, description: '航班已到达目的地国家', isCrossBorder: true },
      { status: '清关中', location: `${logistics.country} 海关`, description: '正在进行入境清关', isCrossBorder: true },
      { status: '清关完成', location: `${logistics.country} 海关`, description: '海关清关已完成', isCrossBorder: true },
      { status: '派送中', location: `${logistics.country} 本地配送中心`, description: '包裹正在派送中', isCrossBorder: false },
      { status: '已签收', location: `${logistics.country} 收件地址`, description: '包裹已成功签收', isCrossBorder: false }
    ];

    const currentStepIndex = tracks && tracks.length > 0
      ? trackSteps.findIndex(s => s.status === tracks[0].status) + 1
      : 0;

    if (currentStepIndex >= trackSteps.length) {
      return this.getLogisticsById(logisticsId);
    }

    const nextStep = trackSteps[currentStepIndex];
    
    return this.addTrack(logisticsId, nextStep);
  }
};
