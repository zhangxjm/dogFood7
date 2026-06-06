import express from 'express';
import { logisticsService } from '../services/logisticsService.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.get('/', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { status, page = 1, pageSize = 20 } = req.query;
    const result = await logisticsService.getLogisticsList({
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.json({ code: 200, message: '获取成功', data: result });
  } catch (error) {
    logger.error('Get logistics list error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const logistics = await logisticsService.getLogisticsById(req.params.id);
    res.json({ code: 200, message: '获取成功', data: logistics });
  } catch (error) {
    logger.error('Get logistics error:', error);
    res.status(404).json({ code: 404, message: error.message, data: null });
  }
});

router.post('/ship/:orderId', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const logistics = await logisticsService.shipOrder(req.params.orderId);
    res.json({ code: 200, message: '发货成功', data: logistics });
  } catch (error) {
    logger.error('Ship order error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/:id/track', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const logistics = await logisticsService.addTrack(req.params.id, req.body);
    res.json({ code: 200, message: '添加成功', data: logistics });
  } catch (error) {
    logger.error('Add track error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/:id/simulate', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const logistics = await logisticsService.simulateLogisticsUpdate(req.params.id);
    res.json({ code: 200, message: '模拟更新成功', data: logistics });
  } catch (error) {
    logger.error('Simulate logistics error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

export default router;
