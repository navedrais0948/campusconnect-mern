import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async () => {
  if (!env.mongoUri) {
    console.warn(
      '[Database] Skipping connection because MONGODB_URI is empty. Set it in backend/.env and restart.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[Database] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    console.error(`[Database] MongoDB connection failed: ${error.message}`);
    console.error(
      '[Database] Check your MONGODB_URI, Atlas IP allowlist, and database user credentials.'
    );
    return false;
  }
};

export const getDbStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
};

export const disconnectDB = async () => {
  if (mongoose.connection.readyState === 0) return;
  try {
    await mongoose.connection.close();
    console.log('[Database] MongoDB connection closed cleanly.');
  } catch (error) {
    console.error(`[Database] Error closing MongoDB connection: ${error.message}`);
  }
};
