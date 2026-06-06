import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import bcrypt from 'bcryptjs';

export const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
};

export const hashPassword = async (password) => {
  return bcrypt.hash(password, config.saltRounds);
};

export const comparePassword = async (password, hash) => {
  return bcrypt.compare(password, hash);
};

export const generateOrderId = () => {
  const now = new Date();
  const timestamp = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD${timestamp}${random}`;
};

export const generateLogisticsId = (carrier = 'SF') => {
  const now = new Date();
  const timestamp = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${carrier}-INT-${timestamp}${random}`;
};

export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const calculateShippingFee = (country, weight = 1) => {
  const baseFees = {
    '中国': 15,
    '美国': 99,
    '日本': 79,
    '韩国': 69,
    '新加坡': 89,
    '英国': 109,
    '德国': 109,
    '法国': 109,
    '澳大利亚': 119,
    '加拿大': 109
  };
  return (baseFees[country] || 99) * weight;
};

export const calculateTaxFee = (amount, country) => {
  const taxRates = {
    '中国': 0,
    '美国': 0.05,
    '日本': 0.08,
    '韩国': 0.1,
    '英国': 0.2,
    '德国': 0.19,
    '法国': 0.2,
    '澳大利亚': 0.1
  };
  return amount * (taxRates[country] || 0.05);
};

export const formatCurrency = (amount, currency = 'CNY') => {
  const symbols = {
    'CNY': '¥',
    'USD': '$',
    'JPY': '¥',
    'EUR': '€',
    'GBP': '£',
    'KRW': '₩'
  };
  return `${symbols[currency] || '¥'}${amount.toFixed(2)}`;
};

export const parseJSON = (str, defaultValue = null) => {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
};

export const toCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(toCamelCase);
  const result = {};
  for (const key of Object.keys(obj)) {
    const camelKey = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    result[camelKey] = obj[key];
  }
  return result;
};

export const stringifyJSON = (obj) => {
  return JSON.stringify(obj);
};
