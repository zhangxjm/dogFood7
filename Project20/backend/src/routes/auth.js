import express from 'express';
import Joi from 'joi';
import { authService } from '../services/authService.js';
import { authenticate } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().min(6).required()
});

const registerSchema = Joi.object({
  username: Joi.string().min(3).max(20).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().allow(''),
  country: Joi.string().allow('')
});

router.post('/login', async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ code: 400, message: error.details[0].message, data: null });
    }

    const result = await authService.login(value);
    res.json({ code: 200, message: '登录成功', data: result });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ code: 400, message: error.details[0].message, data: null });
    }

    const result = await authService.register(value);
    res.json({ code: 200, message: '注册成功', data: result });
  } catch (error) {
    logger.error('Register error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.get('/profile', authenticate, async (req, res) => {
  try {
    const profile = await authService.getProfile(req.user.id);
    res.json({ code: 200, message: '获取成功', data: profile });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const profile = await authService.updateProfile(req.user.id, req.body);
    res.json({ code: 200, message: '更新成功', data: profile });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

export default router;
