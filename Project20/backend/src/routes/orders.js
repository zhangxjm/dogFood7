import express from 'express';
import { orderService } from '../services/orderService.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { status, page = 1, pageSize = 20 } = req.query;
    const result = await orderService.getOrders(req.user.id, {
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.json({ code: 200, message: '获取成功', data: result });
  } catch (error) {
    logger.error('Get orders error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/all', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { status, page = 1, pageSize = 20 } = req.query;
    const result = await orderService.getAllOrders({
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.json({ code: 200, message: '获取成功', data: result });
  } catch (error) {
    logger.error('Get all orders error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await orderService.getOrderById(
      req.params.id,
      req.user.role === 'admin' ? null : req.user.id
    );
    res.json({ code: 200, message: '获取成功', data: order });
  } catch (error) {
    logger.error('Get order error:', error);
    res.status(404).json({ code: 404, message: error.message, data: null });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const order = await orderService.createOrder(req.user.id, req.body);
    res.json({ code: 200, message: '创建成功', data: order });
  } catch (error) {
    logger.error('Create order error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/:id/status', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await orderService.updateOrderStatus(req.params.id, req.body.status);
    res.json({ code: 200, message: '更新成功', data: null });
  } catch (error) {
    logger.error('Update order status error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/:id/cancel', authenticate, async (req, res) => {
  try {
    await orderService.cancelOrder(req.params.id, req.user.id);
    res.json({ code: 200, message: '取消成功', data: null });
  } catch (error) {
    logger.error('Cancel order error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/:id/confirm', authenticate, async (req, res) => {
  try {
    await orderService.confirmOrder(req.params.id, req.user.id);
    res.json({ code: 200, message: '确认成功', data: null });
  } catch (error) {
    logger.error('Confirm order error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.get('/:id/logistics', authenticate, async (req, res) => {
  try {
    const { logisticsService } = await import('../services/logisticsService.js');
    const logistics = await logisticsService.getLogisticsByOrderId(
      req.params.id,
      req.user.role === 'admin' ? null : req.user.id
    );
    res.json({ code: 200, message: '获取成功', data: logistics });
  } catch (error) {
    logger.error('Get order logistics error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

export default router;
