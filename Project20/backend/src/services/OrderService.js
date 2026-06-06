import { getOne, run, query, runTransaction } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { generateOrderId, calculateShippingFee, calculateTaxFee, parseJSON, stringifyJSON } from '../utils/helpers.js';

export const orderService = {
  async getOrders(userId, { status, page = 1, pageSize = 20 } = {}) {
    let sql = 'SELECT * FROM orders WHERE user_id = ?';
    const params = [userId];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const countResult = await getOne(countSql, params);
    const total = countResult.total;

    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(pageSize, (page - 1) * pageSize);

    const orders = await query(sql, params);
    const orderList = orders.map(order => ({
      ...order,
      shippingAddress: parseJSON(order.shipping_address, {})
    }));

    for (const order of orderList) {
      order.items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    }

    return { list: orderList, total, page, pageSize };
  },

  async getAllOrders({ status, page = 1, pageSize = 20 } = {}) {
    let sql = `
      SELECT o.*, u.username, u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND o.status = ?';
      params.push(status);
    }

    const countSql = sql.replace('SELECT o.*, u.username, u.email', 'SELECT COUNT(*) as total');
    const countResult = await getOne(countSql, params);
    const total = countResult.total;

    sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(pageSize, (page - 1) * pageSize);

    const orders = await query(sql, params);
    const orderList = orders.map(order => ({
      ...order,
      shippingAddress: parseJSON(order.shipping_address, {})
    }));

    for (const order of orderList) {
      order.items = await query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    }

    return { list: orderList, total, page, pageSize };
  },

  async getOrderById(orderId, userId) {
    let sql = 'SELECT * FROM orders WHERE id = ?';
    const params = [orderId];

    if (userId) {
      sql += ' AND user_id = ?';
      params.push(userId);
    }

    const order = await getOne(sql, params);
    
    if (!order) {
      throw new Error('订单不存在');
    }

    order.shippingAddress = parseJSON(order.shipping_address, {});
    order.items = await query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    
    const payment = await getOne('SELECT * FROM payments WHERE order_id = ?', [orderId]);
    const logistics = await getOne('SELECT * FROM logistics WHERE order_id = ?', [orderId]);

    return { ...order, payment, logistics };
  },

  async createOrder(userId, { items, addressId, paymentMethod }) {
    return await runTransaction(async () => {
      const address = await getOne('SELECT * FROM addresses WHERE id = ? AND user_id = ?', [addressId, userId]);
      if (!address) {
        throw new Error('收货地址不存在');
      }

      let totalAmount = 0;
      const orderItems = [];

      for (const item of items) {
        const product = await getOne('SELECT * FROM products WHERE id = ?', [item.productId]);
        if (!product) {
          throw new Error(`商品 ${item.productId} 不存在`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`商品 ${product.name} 库存不足`);
        }

        let price = product.price;
        if (item.spec) {
          const spec = await getOne('SELECT price_adjust FROM product_specs WHERE product_id = ? AND value = ?', [item.productId, item.spec]);
          if (spec) {
            price += spec.price_adjust;
          }
        }

        totalAmount += price * item.quantity;
        orderItems.push({ ...item, price, productName: product.name });

        await run('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.productId]);
      }

      const shippingFee = calculateShippingFee(address.country, orderItems.length);
      const taxFee = calculateTaxFee(totalAmount, address.country);
      const orderId = generateOrderId();

      await run(`
        INSERT INTO orders (id, user_id, total_amount, currency, shipping_fee, tax_fee, status, shipping_address, payment_method)
        VALUES (?, ?, ?, 'CNY', ?, ?, 'pending', ?, ?)
      `, [
        orderId,
        userId,
        totalAmount,
        shippingFee,
        taxFee,
        stringifyJSON({
          name: address.name,
          phone: address.phone,
          country: address.country,
          province: address.province,
          city: address.city,
          address: address.address,
          postalCode: address.postal_code
        }),
        paymentMethod
      ]);

      for (const item of orderItems) {
        await run(`
          INSERT INTO order_items (order_id, product_id, product_name, spec, quantity, unit_price)
          VALUES (?, ?, ?, ?, ?, ?)
        `, [orderId, item.productId, item.productName, item.spec || '', item.quantity, item.price]);
      }

      await run(`
        INSERT INTO payments (order_id, amount, currency, status)
        VALUES (?, ?, 'CNY', 'pending')
      `, [orderId, totalAmount + shippingFee + taxFee]);

      await run('DELETE FROM cart_items WHERE user_id = ?', [userId]);

      return this.getOrderById(orderId, userId);
    });
  },

  async updateOrderStatus(orderId, status) {
    const result = await run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
    
    if (result.changes === 0) {
      throw new Error('订单不存在');
    }

    return true;
  },

  async cancelOrder(orderId, userId) {
    return await runTransaction(async () => {
      const order = await getOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
      if (!order) {
        throw new Error('订单不存在');
      }

      if (order.status !== 'pending') {
        throw new Error('只能取消待支付订单');
      }

      const items = await query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
      for (const item of items) {
        await run('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id]);
      }

      await run('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', orderId]);

      return true;
    });
  },

  async confirmOrder(orderId, userId) {
    const order = await getOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.status !== 'delivered') {
      throw new Error('只能确认已送达的订单');
    }

    await run('UPDATE orders SET status = ? WHERE id = ?', ['completed', orderId]);

    return true;
  }
};
