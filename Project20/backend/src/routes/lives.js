import express from 'express';
import { liveService } from '../services/liveService.js';
import { authenticate, requireRole, optionalAuth } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { status, page = 1, pageSize = 20 } = req.query;
    const result = await liveService.getLiveRooms({
      status,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
    res.json({ code: 200, message: '获取成功', data: result });
  } catch (error) {
    logger.error('Get live rooms error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 3;
    const lives = await liveService.getFeaturedLives(limit);
    res.json({ code: 200, message: '获取成功', data: lives });
  } catch (error) {
    logger.error('Get featured lives error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const room = await liveService.getLiveRoomById(parseInt(req.params.id));
    res.json({ code: 200, message: '获取成功', data: room });
  } catch (error) {
    logger.error('Get live room error:', error);
    res.status(404).json({ code: 404, message: error.message, data: null });
  }
});

router.post('/', authenticate, requireRole('anchor', 'admin'), async (req, res) => {
  try {
    const room = await liveService.createLiveRoom(req.user.id, req.body);
    res.json({ code: 200, message: '创建成功', data: room });
  } catch (error) {
    logger.error('Create live room error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/:id/status', authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    const room = await liveService.updateLiveRoomStatus(
      parseInt(req.params.id),
      status,
      req.user.id
    );
    res.json({ code: 200, message: '更新成功', data: room });
  } catch (error) {
    logger.error('Update live room status error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/:id/products', authenticate, requireRole('anchor', 'admin'), async (req, res) => {
  try {
    const { productIds } = req.body;
    const room = await liveService.updateLiveRoomProducts(
      parseInt(req.params.id),
      productIds
    );
    res.json({ code: 200, message: '更新成功', data: room });
  } catch (error) {
    logger.error('Update live room products error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/:id/view', async (req, res) => {
  try {
    await liveService.incrementViewerCount(parseInt(req.params.id));
    res.json({ code: 200, message: '成功', data: null });
  } catch (error) {
    logger.error('Increment viewer error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.post('/:id/like', async (req, res) => {
  try {
    await liveService.incrementLikeCount(parseInt(req.params.id));
    res.json({ code: 200, message: '成功', data: null });
  } catch (error) {
    logger.error('Increment like error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/:id/danmakus', async (req, res) => {
  try {
    const { limit = 100 } = req.query;
    const danmakus = await liveService.getDanmakus(
      parseInt(req.params.id),
      parseInt(limit)
    );
    res.json({ code: 200, message: '获取成功', data: danmakus });
  } catch (error) {
    logger.error('Get danmakus error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

export default router;
