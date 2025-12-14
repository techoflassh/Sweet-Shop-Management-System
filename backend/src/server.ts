import 'dotenv/config';
import createApp from './app.js';
import { connectDB } from './config/index.js';

// ============================================
// SERVER ENTRY POINT
// ============================================

const PORT = process.env['PORT'] ?? 5000;

const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Create Express app
    const app = createApp();

    // Start server
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════╗
║     🍰 Sweet Shop API Server Started       ║
╠════════════════════════════════════════════╣
║  Environment: ${process.env['NODE_ENV'] ?? 'development'}
║  Port: ${PORT}
║  API: http://localhost:${PORT}/api
╚════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
