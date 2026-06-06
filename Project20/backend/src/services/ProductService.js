import { getOne, run, query } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { parseJSON, toCamelCase } from '../utils/helpers.js';

export const productService = {
  async getCategories() {
    const categories = await query('SELECT * FROM categories ORDER BY sort_order');
    return categories;
  },

  async getProducts({ categoryId, keyword, page = 1, pageSize = 20, status = 'on_sale' }) {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (categoryId) {
      sql += ' AND category_id = ?';
      params.push(categoryId);
    }

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (keyword) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
    const countResult = await getOne(countSql, params);
    const total = countResult.total;

    sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(pageSize, (page - 1) * pageSize);

    const products = await query(sql, params);
    const productList = products.map(p => ({
      ...toCamelCase(p),
      images: parseJSON(p.images, [])
    }));

    return { list: productList, total, page, pageSize };
  },

  async getProductById(id) {
    const product = await getOne('SELECT * FROM products WHERE id = ?', [id]);
    
    if (!product) {
      throw new Error('商品不存在');
    }

    const specs = await query('SELECT * FROM product_specs WHERE product_id = ?', [id]);
    const comments = await query(`
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.product_id = ?
      ORDER BY c.created_at DESC
      LIMIT 20
    `, [id]);

    return {
      ...toCamelCase(product),
      images: parseJSON(product.images, []),
      specs: specs.map(toCamelCase),
      comments: comments.map(toCamelCase)
    };
  },

  async createProduct(product) {
    const result = await run(`
      INSERT INTO products (name, description, price, currency, stock, category_id, images, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      product.name,
      product.description || '',
      product.price,
      product.currency || 'CNY',
      product.stock || 0,
      product.categoryId || null,
      JSON.stringify(product.images || []),
      product.status || 'on_sale'
    ]);

    const productId = result.lastID;

    if (product.specs && product.specs.length > 0) {
      for (const spec of product.specs) {
        await run(`
          INSERT INTO product_specs (product_id, name, value, price_adjust)
          VALUES (?, ?, ?, ?)
        `, [productId, spec.name, spec.value, spec.priceAdjust || 0]);
      }
    }

    return this.getProductById(productId);
  },

  async updateProduct(id, product) {
    const result = await run(`
      UPDATE products 
      SET name = COALESCE(?, name),
          description = COALESCE(?, description),
          price = COALESCE(?, price),
          currency = COALESCE(?, currency),
          stock = COALESCE(?, stock),
          category_id = COALESCE(?, category_id),
          images = COALESCE(?, images),
          status = COALESCE(?, status)
      WHERE id = ?
    `, [
      product.name,
      product.description,
      product.price,
      product.currency,
      product.stock,
      product.categoryId,
      product.images ? JSON.stringify(product.images) : null,
      product.status,
      id
    ]);

    if (result.changes === 0) {
      throw new Error('商品不存在');
    }

    if (product.specs) {
      await run('DELETE FROM product_specs WHERE product_id = ?', [id]);
      
      for (const spec of product.specs) {
        await run(`
          INSERT INTO product_specs (product_id, name, value, price_adjust)
          VALUES (?, ?, ?, ?)
        `, [id, spec.name, spec.value, spec.priceAdjust || 0]);
      }
    }

    return this.getProductById(id);
  },

  async deleteProduct(id) {
    const result = await run('UPDATE products SET status = ? WHERE id = ?', ['off_sale', id]);
    
    if (result.changes === 0) {
      throw new Error('商品不存在');
    }

    return true;
  },

  async addComment(userId, { productId, rating, content }) {
    const result = await run(`
      INSERT INTO comments (user_id, product_id, rating, content)
      VALUES (?, ?, ?, ?)
    `, [userId, productId, rating, content || '']);

    return await getOne('SELECT * FROM comments WHERE id = ?', [result.lastID]);
  },

  async getFeaturedProducts(limit = 6) {
    const products = await query(`
      SELECT * FROM products 
      WHERE status = 'on_sale' 
      ORDER BY sales DESC, id DESC 
      LIMIT ?
    `, [limit]);
    
    return products.map(p => ({
      ...toCamelCase(p),
      images: parseJSON(p.images, [])
    }));
  }
};
