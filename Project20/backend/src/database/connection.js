import { createClient } from '@libsql/client';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let client = null;

export const getDb = () => {
  if (!client) {
    const dbDir = path.dirname(config.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    
    client = createClient({
      url: `file:${config.dbPath}`
    });

    logger.info('Database connected successfully');
  }
  return client;
};

export const closeDb = () => {
  if (client) {
    client.close();
    client = null;
    logger.info('Database connection closed');
  }
};

export const query = async (sql, params = []) => {
  const database = getDb();
  try {
    const result = await database.execute({ sql, args: params });
    return result.rows.map(row => {
      const obj = {};
      for (const key of Object.keys(row)) {
        obj[key] = row[key];
      }
      return obj;
    });
  } catch (err) {
    logger.error('Query error:', err.message, 'SQL:', sql);
    throw err;
  }
};

export const getOne = async (sql, params = []) => {
  const database = getDb();
  try {
    const result = await database.execute({ sql, args: params });
    if (result.rows.length === 0) {
      return undefined;
    }
    const row = result.rows[0];
    const obj = {};
    for (const key of Object.keys(row)) {
      obj[key] = row[key];
    }
    return obj;
  } catch (err) {
    logger.error('Get error:', err.message, 'SQL:', sql);
    throw err;
  }
};

export const run = async (sql, params = []) => {
  const database = getDb();
  try {
    const result = await database.execute({ sql, args: params });
    return { 
      lastID: result.lastInsertRowid ? Number(result.lastInsertRowid) : 0, 
      changes: result.rowsAffected 
    };
  } catch (err) {
    logger.error('Run error:', err.message, 'SQL:', sql);
    throw err;
  }
};

export const exec = async (sql) => {
  const database = getDb();
  try {
    const statements = sql.split(';').filter(s => s.trim());
    for (const stmt of statements) {
      if (stmt.trim()) {
        await database.execute(stmt.trim());
      }
    }
  } catch (err) {
    logger.error('Exec error:', err.message);
    throw err;
  }
};

export const runTransaction = async (callback) => {
  const database = getDb();
  try {
    await database.execute('BEGIN TRANSACTION');
    try {
      const result = await callback({ query, getOne, run });
      await database.execute('COMMIT');
      return result;
    } catch (err) {
      await database.execute('ROLLBACK');
      logger.error('Transaction error:', err.message);
      throw err;
    }
  } catch (err) {
    logger.error('Transaction begin error:', err.message);
    throw err;
  }
};
