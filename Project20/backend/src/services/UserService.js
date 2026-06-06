import { getOne, run, query } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { parseJSON, toCamelCase } from '../utils/helpers.js';

export const userService = {
  async getAddresses(userId) {
    const addresses = await query('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC', [userId]);
    return addresses.map(addr => toCamelCase(addr));
  },

  async addAddress(userId, address) {
    if (address.isDefault) {
      await run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
    }

    const result = await run(`
      INSERT INTO addresses (user_id, name, phone, country, province, city, address, postal_code, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      address.name,
      address.phone,
      address.country,
      address.province || '',
      address.city || '',
      address.address,
      address.postalCode || '',
      address.isDefault ? 1 : 0
    ]);

    return await getOne('SELECT * FROM addresses WHERE id = ?', [result.lastID]);
  },

  async updateAddress(userId, addressId, address) {
    const existing = await getOne('SELECT id FROM addresses WHERE id = ? AND user_id = ?', [addressId, userId]);
    if (!existing) {
      throw new Error('地址不存在');
    }

    if (address.isDefault) {
      await run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
    }

    await run(`
      UPDATE addresses 
      SET name = COALESCE(?, name),
          phone = COALESCE(?, phone),
          country = COALESCE(?, country),
          province = COALESCE(?, province),
          city = COALESCE(?, city),
          address = COALESCE(?, address),
          postal_code = COALESCE(?, postal_code),
          is_default = COALESCE(?, is_default)
      WHERE id = ? AND user_id = ?
    `, [
      address.name,
      address.phone,
      address.country,
      address.province,
      address.city,
      address.address,
      address.postalCode,
      address.isDefault ? 1 : null,
      addressId,
      userId
    ]);

    return await getOne('SELECT * FROM addresses WHERE id = ?', [addressId]);
  },

  async deleteAddress(userId, addressId) {
    const result = await run('DELETE FROM addresses WHERE id = ? AND user_id = ?', [addressId, userId]);
    
    if (result.changes === 0) {
      throw new Error('地址不存在');
    }

    return true;
  },

  async getCart(userId) {
    const items = await query(`
      SELECT ci.id, ci.product_id, ci.spec, ci.quantity,
             p.name, p.price, p.images, p.stock, p.status
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
      ORDER BY ci.id DESC
    `, [userId]);

    const now = new Date().toISOString();
    return items.map(item => {
      const camelItem = toCamelCase({
      ...item,
      userId,
      productName: item.name,
      productImage: parseJSON(item.images || '[]')[0] || '',
      originalPrice: item.price,
      selected: true,
      images: parseJSON(item.images || '[]'),
      createdAt: now,
      updatedAt: now
    });
    return camelItem;
    });
  },

  async addToCart(userId, { productId, spec, quantity }) {
    const product = await getOne('SELECT id, stock FROM products WHERE id = ?', [productId]);
    if (!product) {
      throw new Error('商品不存在');
    }

    const existing = await getOne('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND spec = ?', [userId, productId, spec || '']);
    
    if (existing) {
      await run('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [quantity, existing.id]);
    } else {
      await run(`
        INSERT INTO cart_items (user_id, product_id, spec, quantity)
        VALUES (?, ?, ?, ?)
      `, [userId, productId, spec || '', quantity]);
    }

    return this.getCart(userId);
  },

  async updateCartItem(userId, itemId, quantity) {
    const result = await run('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, itemId, userId]);
    
    if (result.changes === 0) {
      throw new Error('购物车项不存在');
    }

    return this.getCart(userId);
  },

  async removeFromCart(userId, itemId) {
    const result = await run('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [itemId, userId]);
    
    if (result.changes === 0) {
      throw new Error('购物车项不存在');
    }

    return true;
  },

  async clearCart(userId) {
    await run('DELETE FROM cart_items WHERE user_id = ?', [userId]);
    return true;
  }
};
