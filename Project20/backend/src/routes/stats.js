import express from 'express';
import { statsService } from '../services/statsService.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.get('/dashboard', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const stats = await statsService.getDashboardStats();
    res.json({ code: 200, message: '获取成功', data: stats });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/live/:id', authenticate, async (req, res) => {
  try {
    const stats = await statsService.getLiveStats(parseInt(req.params.id));
    res.json({ code: 200, message: '获取成功', data: stats });
  } catch (error) {
    logger.error('Get live stats error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/realtime', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const stats = await statsService.getRealTimeStats();
    res.json({ code: 200, message: '获取成功', data: stats });
  } catch (error) {
    logger.error('Get realtime stats error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

export default router;
