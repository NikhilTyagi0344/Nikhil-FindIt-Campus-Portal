import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { fileURLToPath } from 'url';

import { apiRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { UPLOADS_ROOT } from './middleware/uploadMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import claimRoutes from './routes/claimRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Builds and configures the Express application without binding a TCP port.
 * Separating app creation from server.listen allows Supertest integration suites
 * to import the configured pipeline directly without port collisions.
 */
export function createApp() {
  const app = express();
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

  // Helmet hardens HTTP headers while permitting local cross-origin image previews.
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: [allowedOrigin, 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  // Serve locally persisted item photos, claim proofs, and demo imagery.
  app.use('/uploads', express.static(UPLOADS_ROOT));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'FindIt Campus Lost & Found API',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/items', itemRoutes);
  app.use('/api/claims', claimRoutes);
  app.use('/api/bookmarks', bookmarkRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/feedback', feedbackRoutes);

  // Serve static metadata notice if root URL is accessed directly on backend port.
  app.get('/', (_req, res) => {
    res.status(200).json({
      name: 'FindIt Campus Lost & Found Portal API',
      tagline: "Lost Something? Let's Find It Together.",
      health: '/api/health',
      frontend: allowedOrigin,
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp();
