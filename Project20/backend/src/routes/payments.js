import express from 'express';
import { paymentService } from '../services/paymentService.js';
import { authenticate } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.post('/create', authenticate, async (req, res) => {
  try {
    const { orderId } = req.body;
    const payment = await paymentService.createPayment(orderId, req.user.id);
    res.json({ code: 200, message: '创建成功', data: payment });
  } catch (error) {
    logger.error('Create payment error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/process', authenticate, async (req, res) => {
  try {
    const { orderId } = req.body;
    const result = await paymentService.processPayment(orderId, req.user.id);
    res.json({ code: 200, message: '支付成功', data: result });
  } catch (error) {
    logger.error('Process payment error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/callback', async (req, res) => {
  try {
    const { orderId, transactionId, status, amount } = req.body;
    await paymentService.handleCallback(orderId, { transactionId, status, amount });
    res.json({ code: 200, message: '回调成功', data: null });
  } catch (error) {
    logger.error('Payment callback error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/:orderId/status', authenticate, async (req, res) => {
  try {
    const status = await paymentService.getPaymentStatus(
      req.params.orderId,
      req.user.role === 'admin' ? null : req.user.id
    );
    res.json({ code: 200, message: '获取成功', data: status });
  } catch (error) {
    logger.error('Get payment status error:', error);
    res.status(404).json({ code: 404, message: error.message, data: null });
  }
});

router.get('/exchange/rates', async (req, res) => {
  try {
    const rates = await paymentService.getExchangeRates();
    res.json({ code: 200, message: '获取成功', data: rates });
  } catch (error) {
    logger.error('Get exchange rates error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

export default router;
