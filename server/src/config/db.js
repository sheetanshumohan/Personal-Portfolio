import mongoose from 'mongoose';
import { config } from './env.js';

let isMemoryMode = false;

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 1500,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    isMemoryMode = false;
    return conn;
  } catch (error) {
    console.warn(`[Database Notice] Could not reach primary MongoDB (${config.mongoUri}): ${error.message}`);

    if (config.nodeEnv === 'development') {
      console.log('[Database Dev Mode] Operating in zero-setup in-memory dev mode. Mongoose models will persist to memory during runtime.');
      isMemoryMode = true;
      return null;
    }

    if (config.nodeEnv === 'production') {
      console.error('[Database Fatal] Exiting production process due to MongoDB disconnection.');
      process.exit(1);
    }
    return null;
  }
};

export const getDbStatus = () => {
  if (isMemoryMode) return 'memory-dev (active)';
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[state] || 'unknown';
};

export const isDbInMemoryMode = () => isMemoryMode;
