import express from 'express';
import Joi from 'joi';
import { productService } from '../services/productService.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

router.get('/categories', async (req, res) => {
  try {
    const categories = await productService.getCategories();
    res.json({ code: 200, message: '获取成功', data: categories });
  } catch (error) {
    logger.error('Get categories error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    const products = await productService.getFeaturedProducts(limit);
    res.json({ code: 200, message: '获取成功', data: products });
  } catch (error) {
    logger.error('Get featured products error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/', async (req, res) => {
  try {
    const { categoryId, keyword, page = 1, pageSize = 20, status } = req.query;
    const result = await productService.getProducts({
      categoryId: categoryId ? parseInt(categoryId) : null,
      keyword,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      status
    });
    res.json({ code: 200, message: '获取成功', data: result });
  } catch (error) {
    logger.error('Get products error:', error);
    res.status(500).json({ code: 500, message: error.message, data: null });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await productService.getProductById(parseInt(req.params.id));
    res.json({ code: 200, message: '获取成功', data: product });
  } catch (error) {
    logger.error('Get product error:', error);
    res.status(404).json({ code: 404, message: error.message, data: null });
  }
});

router.post('/', authenticate, requireRole('admin', 'anchor'), async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);
    res.json({ code: 200, message: '创建成功', data: product });
  } catch (error) {
    logger.error('Create product error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.put('/:id', authenticate, requireRole('admin', 'anchor'), async (req, res) => {
  try {
    const product = await productService.updateProduct(parseInt(req.params.id), req.body);
    res.json({ code: 200, message: '更新成功', data: product });
  } catch (error) {
    logger.error('Update product error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.delete('/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await productService.deleteProduct(parseInt(req.params.id));
    res.json({ code: 200, message: '删除成功', data: null });
  } catch (error) {
    logger.error('Delete product error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const comment = await productService.addComment(req.user.id, {
      productId: parseInt(req.params.id),
      rating: req.body.rating,
      content: req.body.content
    });
    res.json({ code: 200, message: '评论成功', data: comment });
  } catch (error) {
    logger.error('Add comment error:', error);
    res.status(400).json({ code: 400, message: error.message, data: null });
  }
});

export default router;
