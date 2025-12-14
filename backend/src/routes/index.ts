import { Router } from 'express';
import authRoutes from './auth.routes.js';
import sweetRoutes from './sweet.routes.js';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/sweets', sweetRoutes);

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
