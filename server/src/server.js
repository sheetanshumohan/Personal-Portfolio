import app from './app.js';
import { connectDB } from './config/db.js';
import { initializeAdmin } from './config/initAdmin.js';
import { seedResumeData } from './seed/seedData.js';
import { config } from './config/env.js';

const startServer = async () => {
  // Start HTTP Server
  const server = app.listen(config.port, () => {
    console.log(`=================================================`);
    console.log(`🚀 Kush Agarwal Portfolio Backend running`);
    console.log(`📡 Port: ${config.port}`);
    console.log(`🌐 Environment: ${config.nodeEnv}`);
    console.log(`🩺 Health check: http://localhost:${config.port}/api/health`);
    console.log(`🔑 Auth endpoint: http://localhost:${config.port}/api/auth/login`);
    console.log(`📂 Content API: http://localhost:${config.port}/api/projects`);
    console.log(`=================================================`);
  });

  // Connect to Database & initialize Admin account + resume seed content
  try {
    await connectDB();
    await initializeAdmin();
    await seedResumeData();
  } catch (err) {
    console.error(`[Server Init Error]: ${err.message}`);
  }

  // Graceful shutdown
  const handleShutdown = (signal) => {
    console.log(`\n[Server] Received ${signal}. Gracefully closing server...`);
    server.close(() => {
      console.log('[Server] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
};

startServer();
