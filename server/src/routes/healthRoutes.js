import { Router } from 'express';
import { ApiResponse } from '../utils/apiResponse.js';
import { getDbStatus } from '../config/db.js';
import { config } from '../config/env.js';

const router = Router();

router.get('/', (req, res) => {
  const healthData = {
    status: 'healthy',
    service: 'Kush Agarwal Portfolio API',
    version: '1.0.0',
    environment: config.nodeEnv,
    database: {
      status: getDbStatus(),
    },
    uptime: `${Math.floor(process.uptime())}s`,
    memoryUsage: {
      rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
    },
    timestamp: new Date().toISOString(),
  };

  return ApiResponse.success(res, healthData, 'API is operational and healthy');
});

export default router;
