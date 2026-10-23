require('dotenv').config();
const app = require('./src/app');
const { testDatabaseConnection } = require('./src/config/database');
const { initMinioBucket } = require('./src/config/minio');

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log('🌾 Initializing HarvestIn Backend Service...');

  // Attempt database connection & PostGIS check
  await testDatabaseConnection();

  // Attempt MinIO bucket initialization
  await initMinioBucket();

  const server = app.listen(PORT, () => {
    console.log(`🚀 HarvestIn API Server running on port ${PORT} [Mode: ${process.env.NODE_ENV || 'development'}]`);
    console.log(`🔗 Healthcheck available at: http://localhost:${PORT}/health`);
  });

  // Graceful shutdown
  const gracefulShutdown = (signal) => {
    console.log(`[SHUTDOWN] Received ${signal}. Closing server gracefully...`);
    server.close(() => {
      console.log('[SHUTDOWN] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

startServer();
