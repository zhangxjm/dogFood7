import { getOne, run, query } from '../database/connection.js';
import { logger } from '../utils/logger.js';
import { generateToken, comparePassword, hashPassword, toCamelCase } from '../utils/helpers.js';

export const authService = {
  async login({ username, password }) {
    const user = await getOne('SELECT * FROM users WHERE username = ? OR email = ?', [username, username]);

    if (!user) {
      throw new Error('用户不存在');
    }

    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      throw new Error('密码错误');
    }

    const token = generateToken(user);

    const { password_hash, ...userInfo } = user;
    return { user: toCamelCase(userInfo), token };
  },

  async register({ username, email, password, phone, country }) {
    const existingUser = await getOne('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existingUser) {
      throw new Error('用户名或邮箱已存在');
    }

    const hashedPassword = await hashPassword(password);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

    const result = await run(`
      INSERT INTO users (username, email, password_hash, phone, country, avatar, role)
      VALUES (?, ?, ?, ?, ?, ?, 'user')
    `, [username, email, hashedPassword, phone || '', country || '中国', avatar]);

    const user = await getOne('SELECT * FROM users WHERE id = ?', [result.lastID]);
    const token = generateToken(user);

    const { password_hash, ...userInfo } = user;
    return { user: toCamelCase(userInfo), token };
  },

  async getProfile(userId) {
    const user = await getOne('SELECT id, username, email, phone, role, avatar, country, created_at FROM users WHERE id = ?', [userId]);
    
    if (!user) {
      throw new Error('用户不存在');
    }

    return toCamelCase(user);
  },

  async updateProfile(userId, data) {
    const { username, email, phone, country, avatar } = data;
    
    const result = await run(`
      UPDATE users 
      SET username = COALESCE(?, username),
          email = COALESCE(?, email),
          phone = COALESCE(?, phone),
          country = COALESCE(?, country),
          avatar = COALESCE(?, avatar)
      WHERE id = ?
    `, [username, email, phone, country, avatar, userId]);

    if (result.changes === 0) {
      throw new Error('更新失败');
    }

    return this.getProfile(userId);
  }
};
