import { getOne, query } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { parseJSON } from '../utils/helpers.js';

export const statsService = {
  async getDashboardStats() {
    const totalSalesResult = await getOne(`
      SELECT COALESCE(SUM(total_amount + shipping_fee + tax_fee), 0) as total
      FROM orders 
      WHERE status IN ('paid', 'shipped', 'delivered', 'completed')
    `);
    const totalSales = totalSalesResult.total;

    const todaySalesResult = await getOne(`
      SELECT COALESCE(SUM(total_amount + shipping_fee + tax_fee), 0) as total
      FROM orders 
      WHERE status IN ('paid', 'shipped', 'delivered', 'completed')
        AND DATE(created_at) = DATE('now')
    `);
    const todaySales = todaySalesResult.total;

    const orderCountResult = await getOne('SELECT COUNT(*) as total FROM orders');
    const orderCount = orderCountResult.total;

    const todayOrdersResult = await getOne(`
      SELECT COUNT(*) as total 
      FROM orders 
      WHERE DATE(created_at) = DATE('now')
    `);
    const todayOrders = todayOrdersResult.total;

    const userCountResult = await getOne("SELECT COUNT(*) as total FROM users WHERE role = 'user'");
    const userCount = userCountResult.total;

    const productCountResult = await getOne("SELECT COUNT(*) as total FROM products WHERE status = 'on_sale'");
    const productCount = productCountResult.total;

    const liveRoomsResult = await getOne("SELECT COUNT(*) as total FROM live_rooms WHERE status = 'living'");
    const liveRooms = liveRoomsResult.total;

    const totalViewersResult = await getOne('SELECT COALESCE(SUM(viewer_count), 0) as total FROM live_rooms WHERE status = "living"');
    const totalViewers = totalViewersResult.total;

    const salesByStatus = await query(`
      SELECT status, COUNT(*) as count, 
             COALESCE(SUM(total_amount + shipping_fee + tax_fee), 0) as amount
      FROM orders 
      GROUP BY status
    `);

    const salesByDay = await query(`
      SELECT DATE(created_at) as date, 
             COUNT(*) as orders,
             COALESCE(SUM(total_amount + shipping_fee + tax_fee), 0) as sales
      FROM orders 
      WHERE created_at >= DATE('now', '-30 days')
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    const topProductsResult = await query(`
      SELECT p.id, p.name, p.price, p.images,
             SUM(oi.quantity) as sold_quantity,
             SUM(oi.quantity * oi.unit_price) as total_sales
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      GROUP BY oi.product_id
      ORDER BY total_sales DESC
      LIMIT 10
    `);
    const topProducts = topProductsResult.map(p => ({
      ...p,
      images: parseJSON(p.images || '[]')
    }));

    const topCategories = await query(`
      SELECT c.id, c.name, c.icon,
             COUNT(DISTINCT oi.order_id) as orders,
             SUM(oi.quantity) as sold_quantity,
             COALESCE(SUM(oi.quantity * oi.unit_price), 0) as total_sales
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY total_sales DESC
    `);

    const salesByCountry = await query(`
      SELECT JSON_EXTRACT(shipping_address, '$.country') as country,
             COUNT(*) as orders,
             COALESCE(SUM(total_amount + shipping_fee + tax_fee), 0) as sales
      FROM orders
      WHERE status IN ('paid', 'shipped', 'delivered', 'completed')
      GROUP BY country
      ORDER BY sales DESC
      LIMIT 10
    `);

    return {
      overview: {
        totalSales,
        todaySales,
        orderCount,
        todayOrders,
        userCount,
        productCount,
        liveRooms,
        totalViewers
      },
      salesByStatus,
      salesByDay,
      topProducts,
      topCategories,
      salesByCountry
    };
  },

  async getLiveStats(liveId) {
    const liveRoom = await getOne('SELECT * FROM live_rooms WHERE id = ?', [liveId]);
    if (!liveRoom) {
      throw new Error('直播间不存在');
    }

    const danmakuCountResult = await getOne('SELECT COUNT(*) as total FROM danmakus WHERE live_id = ?', [liveId]);
    const danmakuCount = danmakuCountResult.total;
    
    const ordersResult = await getOne(`
      SELECT COUNT(DISTINCT o.id) as orders,
             COALESCE(SUM(o.total_amount + o.shipping_fee + o.tax_fee), 0) as sales
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      JOIN live_products lp ON oi.product_id = lp.product_id
      WHERE lp.live_id = ?
        AND o.status IN ('paid', 'shipped', 'delivered', 'completed')
    `, [liveId]);

    return {
      viewerCount: liveRoom.viewer_count,
      likeCount: liveRoom.like_count,
      danmakuCount,
      orders: ordersResult.orders,
      sales: ordersResult.sales,
      duration: liveRoom.start_time 
        ? Math.floor((Date.now() - new Date(liveRoom.start_time).getTime()) / 60000)
        : 0
    };
  },

  async getRealTimeStats() {
    const currentViewersResult = await getOne('SELECT COALESCE(SUM(viewer_count), 0) as total FROM live_rooms WHERE status = "living"');
    const currentViewers = currentViewersResult.total;

    const livingRoomsResult = await getOne('SELECT COUNT(*) as total FROM live_rooms WHERE status = "living"');
    const livingRooms = livingRoomsResult.total;
    
    const lastMinuteOrdersResult = await getOne(`
      SELECT COUNT(*) as total 
      FROM orders 
      WHERE created_at >= DATETIME('now', '-1 minute')
    `);
    const lastMinuteOrders = lastMinuteOrdersResult.total;

    const lastMinuteSalesResult = await getOne(`
      SELECT COALESCE(SUM(total_amount + shipping_fee + tax_fee), 0) as total
      FROM orders 
      WHERE created_at >= DATETIME('now', '-1 minute')
        AND status IN ('paid', 'shipped', 'delivered', 'completed')
    `);
    const lastMinuteSales = lastMinuteSalesResult.total;

    return {
      currentViewers,
      livingRooms,
      lastMinuteOrders,
      lastMinuteSales,
      timestamp: new Date().toISOString()
    };
  }
};
