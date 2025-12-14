import express, { type Express } from 'express';
import cors from 'cors';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/index.js';

// ============================================
// EXPRESS APP SETUP
// ============================================

const createApp = (): Express => {
  const app = express();

  // ============================================
  // MIDDLEWARE
  // ============================================

  // CORS configuration
  const corsOptions = {
    origin: process.env['CORS_ORIGIN'] ?? 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };
  app.use(cors(corsOptions));

  // Body parsing
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // ============================================
  // SECURITY HEADERS (Basic without helmet)
  // ============================================

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  // ============================================
  // ROUTES
  // ============================================

  // API routes
  app.use('/api', routes);

  // Root endpoint
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'Sweet Shop API',
      version: '1.0.0',
      docs: '/api/health',
    });
  });

  // ============================================
  // ERROR HANDLING
  // ============================================

  // 404 handler for undefined routes
  app.use(notFoundHandler);

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
};

export default createApp;
