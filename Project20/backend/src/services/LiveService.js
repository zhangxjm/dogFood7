import { getOne, run, query } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { generateUUID, parseJSON, toCamelCase } from '../utils/helpers.js';

export const liveService = {
  async getLiveRooms({ status, page = 1, pageSize = 20 }) {
    let sql = `
      SELECT lr.*, u.username as anchor_name, u.avatar as anchor_avatar
      FROM live_rooms lr
      JOIN users u ON lr.anchor_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND lr.status = ?';
      params.push(status);
    }

    const countSql = sql.replace('SELECT lr.*, u.username as anchor_name, u.avatar as anchor_avatar', 'SELECT COUNT(*) as total');
    const countResult = await getOne(countSql, params);
    const total = countResult.total;

    sql += ' ORDER BY CASE lr.status WHEN "living" THEN 1 WHEN "waiting" THEN 2 ELSE 3 END, lr.start_time DESC LIMIT ? OFFSET ?';
    params.push(pageSize, (page - 1) * pageSize);

    const rooms = await query(sql, params);

    return { list: rooms.map(toCamelCase), total, page, pageSize };
  },

  async getLiveRoomById(id) {
    const room = await getOne(`
      SELECT lr.*, u.username as anchor_name, u.avatar as anchor_avatar
      FROM live_rooms lr
      JOIN users u ON lr.anchor_id = u.id
      WHERE lr.id = ?
    `, [id]);

    if (!room) {
      throw new Error('直播间不存在');
    }

    const products = await query(`
      SELECT p.*, lp.sort_order
      FROM live_products lp
      JOIN products p ON lp.product_id = p.id
      WHERE lp.live_id = ?
      ORDER BY lp.sort_order
    `, [id]);

    const productList = products.map(p => ({
      ...toCamelCase(p),
      images: parseJSON(p.images, [])
    }));

    return { ...toCamelCase(room), products: productList };
  },

  async createLiveRoom(anchorId, { title, coverImage, productIds, startTime }) {
    const result = await run(`
      INSERT INTO live_rooms (title, anchor_id, cover_image, status, start_time)
      VALUES (?, ?, ?, 'waiting', ?)
    `, [title, anchorId, coverImage || '', startTime || null]);

    const roomId = result.lastID;

    if (productIds && productIds.length > 0) {
      productIds.forEach(async (productId, index) => {
        await run(`
          INSERT INTO live_products (live_id, product_id, sort_order)
          VALUES (?, ?, ?)
        `, [roomId, productId, index + 1]);
      });
    }

    return this.getLiveRoomById(roomId);
  },

  async updateLiveRoomStatus(id, status, userId) {
    const room = await getOne('SELECT * FROM live_rooms WHERE id = ?', [id]);
    if (!room) {
      throw new Error('直播间不存在');
    }

    if (room.anchor_id !== userId) {
      const user = await getOne('SELECT role FROM users WHERE id = ?', [userId]);
      if (user.role !== 'admin') {
        throw new Error('权限不足');
      }
    }

    const updateData = { status };
    if (status === 'living') {
      updateData.start_time = new Date().toISOString();
    } else if (status === 'ended') {
      updateData.end_time = new Date().toISOString();
    }

    await run(`
      UPDATE live_rooms 
      SET status = ?,
          start_time = COALESCE(?, start_time),
          end_time = COALESCE(?, end_time)
      WHERE id = ?
    `, [status, updateData.start_time || null, updateData.end_time || null, id]);

    return this.getLiveRoomById(id);
  },

  async updateLiveRoomProducts(id, productIds) {
    await run('DELETE FROM live_products WHERE live_id = ?', [id]);

    if (productIds && productIds.length > 0) {
      productIds.forEach(async (productId, index) => {
        await run(`
          INSERT INTO live_products (live_id, product_id, sort_order)
          VALUES (?, ?, ?)
        `, [id, productId, index + 1]);
      });
    }

    return this.getLiveRoomById(id);
  },

  async incrementViewerCount(id) {
    await run('UPDATE live_rooms SET viewer_count = viewer_count + 1 WHERE id = ?', [id]);
    return true;
  },

  async incrementLikeCount(id) {
    await run('UPDATE live_rooms SET like_count = like_count + 1 WHERE id = ?', [id]);
    return true;
  },

  async getDanmakus(liveId, limit = 100) {
    const danmakus = await query(`
      SELECT * FROM danmakus 
      WHERE live_id = ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `, [liveId, limit]);

    return danmakus.reverse();
  },

  async addDanmaku(liveId, userId, username, content, type = 'normal') {
    const id = generateUUID();
    
    await run(`
      INSERT INTO danmakus (id, live_id, user_id, username, content, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [id, liveId, userId, username, content, type]);

    return {
      id,
      liveId,
      userId,
      username,
      content,
      type,
      timestamp: new Date().toISOString()
    };
  },

  async getFeaturedLives(limit = 3) {
    const rooms = await query(`
      SELECT lr.*, u.username as anchor_name, u.avatar as anchor_avatar
      FROM live_rooms lr
      JOIN users u ON lr.anchor_id = u.id
      WHERE lr.status = 'living'
      ORDER BY lr.viewer_count DESC, lr.start_time DESC
      LIMIT ?
    `, [limit]);
    
    return rooms.map(toCamelCase);
  }
};
