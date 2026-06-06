import express from 'express';
import { userService } from '../services/userService.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.get('/addresses', authenticate, async (req, res) => {
  try {
    const addresses = await userService.getAddresses(req.user.id);
    res.json({ code: 200, message: '获取成功', data: addresses });
  } catch (error) {
    logger.error('Get addresses error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.post('/addresses', authenticate, async (req, res) => {
  try {
    const address = await userService.addAddress(req.user.id, req.body);
    res.json({ code: 200, message: '添加成功', data: address });
  } catch (error) {
    logger.error('Add address error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/addresses/:id', authenticate, async (req, res) => {
  try {
    const address = await userService.updateAddress(
      req.user.id,
      parseInt(req.params.id),
      req.body
    );
    res.json({ code: 200, message: '更新成功', data: address });
  } catch (error) {
    logger.error('Update address error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.delete('/addresses/:id', authenticate, async (req, res) => {
  try {
    await userService.deleteAddress(req.user.id, parseInt(req.params.id));
    res.json({ code: 200, message: '删除成功', data: null });
  } catch (error) {
    logger.error('Delete address error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.get('/cart', authenticate, async (req, res) => {
  try {
    const cart = await userService.getCart(req.user.id);
    res.json({ code: 200, message: '获取成功', data: cart });
  } catch (error) {
    logger.error('Get cart error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.post('/cart', authenticate, async (req, res) => {
  try {
    const cart = await userService.addToCart(req.user.id, req.body);
    res.json({ code: 200, message: '添加成功', data: cart });
  } catch (error) {
    logger.error('Add to cart error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/cart/:id', authenticate, async (req, res) => {
  try {
    const { quantity } = req.body;
    const parsedQuantity = parseInt(quantity);
    if (isNaN(parsedQuantity) || parsedQuantity < 1) {
      throw new Error('无效的数量');
    }
    const cart = await userService.updateCartItem(
      req.user.id,
      parseInt(req.params.id),
      parsedQuantity
    );
    res.json({ code: 200, message: '更新成功', data: cart });
  } catch (error) {
    logger.error('Update cart error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.delete('/cart/:id', authenticate, async (req, res) => {
  try {
    await userService.removeFromCart(req.user.id, parseInt(req.params.id));
    res.json({ code: 200, message: '删除成功', data: null });
  } catch (error) {
    logger.error('Remove from cart error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.delete('/cart', authenticate, async (req, res) => {
  try {
    await userService.clearCart(req.user.id);
    res.json({ code: 200, message: '清空成功', data: null });
  } catch (error) {
    logger.error('Clear cart error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/list', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const { getDb } = await import('../database/connection.js');
    const db = getDb();
    const { page = 1, pageSize = 20, role } = req.query;
    
    let sql = 'SELECT id, username, email, phone, role, avatar, country, created_at FROM users WHERE 1=1';
    const params = [];
    
    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }
    
    const countSql = sql.replace('SELECT id, username, email, phone, role, avatar, country, created_at', 'SELECT COUNT(*) as total');
    const total = db.prepare(countSql).get(...params).total;
    
    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    const users = db.prepare(sql).all(...params);
    
    res.json({ code: 200, message: '获取成功', data: { list: users, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

export default router;
