import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/index.js';
import { logger } from './utils/logger.js';
import { initDatabase } from './database/init.js';
import { liveService } from './services/liveService.js';
import { generateUUID } from './utils/helpers.js';

import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import liveRoutes from './routes/lives.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import logisticsRoutes from './routes/logistics.js';
import userRoutes from './routes/users.js';
import statsRoutes from './routes/stats.js';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(helmet({
  crossOriginResourcePolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: '*',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: { code: 429, message: '请求过于频繁，请稍后再试', data: null }
});

app.use('/api/', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', productRoutes);
app.use('/api/lives', liveRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/logistics', logisticsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);

app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    code: 500,
    message: err.message || '服务器内部错误',
    data: null
  });
});

app.use((req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在',
    data: null
  });
});

const liveViewers = new Map();

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('join_live', async ({ liveId, userId, username }) => {
    try {
      await socket.join(`live_${liveId}`);
      
      if (!liveViewers.has(liveId)) {
        liveViewers.set(liveId, new Set());
      }
      liveViewers.get(liveId).add(socket.id);
      
      await liveService.incrementViewerCount(liveId);
      
      const danmakus = await liveService.getDanmakus(liveId, 50);
      socket.emit('danmaku_history', danmakus);
      
      io.to(`live_${liveId}`).emit('viewer_update', {
        liveId,
        count: liveViewers.get(liveId).size
      });

      if (username) {
        const joinMsg = await liveService.addDanmaku(
          liveId,
          userId || 0,
          username,
          `进入直播间`,
          'system'
        );
        io.to(`live_${liveId}`).emit('danmaku', joinMsg);
      }

      logger.info(`User ${username || 'guest'} joined live ${liveId}`);
    } catch (error) {
      logger.error('Join live error:', error);
    }
  });

  socket.on('leave_live', async ({ liveId, username }) => {
    try {
      socket.leave(`live_${liveId}`);
      
      if (liveViewers.has(liveId)) {
        liveViewers.get(liveId).delete(socket.id);
        
        io.to(`live_${liveId}`).emit('viewer_update', {
          liveId,
          count: liveViewers.get(liveId).size
        });
      }

      if (username) {
        const leaveMsg = await liveService.addDanmaku(
          liveId,
          0,
          '系统',
          `${username} 离开直播间`,
          'system'
        );
        io.to(`live_${liveId}`).emit('danmaku', leaveMsg);
      }

      logger.info(`User ${username || 'guest'} left live ${liveId}`);
    } catch (error) {
      logger.error('Leave live error:', error);
    }
  });

  socket.on('send_danmaku', async ({ liveId, userId, username, content, type = 'normal' }) => {
    try {
      const danmaku = await liveService.addDanmaku(
        liveId,
        userId,
        username,
        content,
        type
      );
      
      io.to(`live_${liveId}`).emit('danmaku', danmaku);
    } catch (error) {
      logger.error('Send danmaku error:', error);
    }
  });

  socket.on('like_live', async ({ liveId }) => {
    try {
      await liveService.incrementLikeCount(liveId);
      io.to(`live_${liveId}`).emit('like_update', { liveId });
    } catch (error) {
      logger.error('Like live error:', error);
    }
  });

  socket.on('product_popup', async ({ liveId, productId, productName }) => {
    try {
      const msg = await liveService.addDanmaku(
        liveId,
        0,
        '系统',
        `主播正在讲解：${productName}`,
        'system'
      );
      
      io.to(`live_${liveId}`).emit('danmaku', msg);
      io.to(`live_${liveId}`).emit('product_popup', { productId, productName });
    } catch (error) {
      logger.error('Product popup error:', error);
    }
  });

  socket.on('new_order', async ({ liveId, username, productName }) => {
    try {
      const msg = await liveService.addDanmaku(
        liveId,
        0,
        '系统',
        `${username} 购买了 ${productName}`,
        'system'
      );
      
      io.to(`live_${liveId}`).emit('danmaku', msg);
      io.to(`live_${liveId}`).emit('new_order', { username, productName });
    } catch (error) {
      logger.error('New order notification error:', error);
    }
  });

  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
    
    liveViewers.forEach((viewers, liveId) => {
      if (viewers.has(socket.id)) {
        viewers.delete(socket.id);
        io.to(`live_${liveId}`).emit('viewer_update', {
          liveId,
          count: viewers.size
        });
      }
    });
  });
});

const startServer = async () => {
  try {
    await initDatabase();
    logger.info('Database initialized successfully');

    server.listen(config.port, () => {
      logger.info(`Server is running on port ${config.port}`);
      logger.info(`API Base URL: http://localhost:${config.port}/api`);
      logger.info(`WebSocket Server: ws://localhost:${config.port}`);
      logger.info(`Health Check: http://localhost:${config.port}/api/health`);
    });

    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received, shutting down gracefully');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
