import { getOne, run, runTransaction } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { generateLogisticsId } from '../utils/helpers.js';

const carriers = ['顺丰国际', 'EMS国际', 'DHL', 'FedEx', 'UPS'];

export const paymentService = {
  async createPayment(orderId, userId) {
    const order = await getOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.status !== 'pending') {
      throw new Error('订单状态不正确');
    }

    const payment = await getOne('SELECT * FROM payments WHERE order_id = ?', [orderId]);
    
    return {
      orderId,
      amount: payment.amount,
      currency: payment.currency,
      paymentMethod: order.payment_method,
      status: payment.status
    };
  },

  async processPayment(orderId, userId) {
    return await runTransaction(async () => {
      const order = await getOne('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, userId]);
      if (!order) {
        throw new Error('订单不存在');
      }

      if (order.status !== 'pending') {
        throw new Error('订单状态不正确');
      }

      const transactionId = `TRX-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      await run(`
        UPDATE payments 
        SET transaction_id = ?, status = 'paid', paid_at = CURRENT_TIMESTAMP
        WHERE order_id = ?
      `, [transactionId, orderId]);

      await run('UPDATE orders SET status = ? WHERE id = ?', ['paid', orderId]);

      const carrier = carriers[Math.floor(Math.random() * carriers.length)];
      const trackingNo = carrier === '顺丰国际' 
        ? `SF${Date.now()}${Math.floor(Math.random() * 10000)}CN`
        : `EE${Date.now()}${Math.floor(Math.random() * 10000)}CN`;
      
      const logisticsId = generateLogisticsId(carrier === '顺丰国际' ? 'SF' : 'EMS');
      
      await run(`
        INSERT INTO logistics (id, order_id, carrier, tracking_no, status, shipped_at)
        VALUES (?, ?, ?, ?, 'pending', NULL)
      `, [logisticsId, orderId, carrier, trackingNo]);

      return {
        success: true,
        orderId,
        transactionId,
        status: 'paid'
      };
    });
  },

  async handleCallback(orderId, { transactionId, status, amount }) {
    return await runTransaction(async () => {
      const order = await getOne('SELECT * FROM orders WHERE id = ?', [orderId]);
      if (!order) {
        throw new Error('订单不存在');
      }

      if (status === 'success') {
        await run(`
          UPDATE payments 
          SET transaction_id = ?, status = 'paid', paid_at = CURRENT_TIMESTAMP
          WHERE order_id = ?
        `, [transactionId, orderId]);

        await run('UPDATE orders SET status = ? WHERE id = ?', ['paid', orderId]);
      }

      logger.info(`Payment callback received for order ${orderId}: ${status}`);
      
      return { success: true };
    });
  },

  async getPaymentStatus(orderId, userId) {
    let sql = 'SELECT p.* FROM payments p JOIN orders o ON p.order_id = o.id WHERE p.order_id = ?';
    const params = [orderId];

    if (userId) {
      sql += ' AND o.user_id = ?';
      params.push(userId);
    }

    const payment = await getOne(sql, params);
    
    if (!payment) {
      throw new Error('支付记录不存在');
    }

    return payment;
  },

  async getExchangeRates() {
    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/CNY');
      const data = await response.json();
      
      return {
        base: 'CNY',
        rates: {
          USD: data.rates.USD || 0.138,
          EUR: data.rates.EUR || 0.128,
          JPY: data.rates.JPY || 21.5,
          GBP: data.rates.GBP || 0.109,
          KRW: data.rates.KRW || 195,
          CNY: 1
        },
        updatedAt: new Date().toISOString()
      };
    } catch (error) {
      logger.warn('Failed to fetch exchange rates, using fallback:', error.message);
      
      return {
        base: 'CNY',
        rates: {
          USD: 0.138,
          EUR: 0.128,
          JPY: 21.5,
          GBP: 0.109,
          KRW: 195,
          CNY: 1
        },
        updatedAt: new Date().toISOString()
      };
    }
  }
};
