import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT || 3000,
  dbPath: process.env.DB_PATH || path.join(__dirname, '../../../data/live_commerce.db'),
  jwtSecret: process.env.JWT_SECRET || 'live-commerce-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  uploadPath: process.env.UPLOAD_PATH || path.join(__dirname, '../../uploads'),
  currencyApi: process.env.CURRENCY_API || 'https://api.exchangerate-api.com/v4/latest/CNY',
  saltRounds: 10,
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 1000
  }
};
