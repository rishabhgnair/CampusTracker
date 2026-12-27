import mongoose from 'mongoose';
import env from './env.js';

let isConnected = false;

mongoose.set('strictQuery', true);

mongoose.connection.on('connected', () => {
  isConnected = true;
  if (!env.isTest) {
    console.log(`[db] Connected to MongoDB (${mongoose.connection.name})`);
  }
});

mongoose.connection.on('error', (err) => {
  console.error('[db] MongoDB connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  if (!env.isTest) {
    console.warn('[db] MongoDB disconnected');
  }
});

export async function connectDB(uri = env.mongoUri) {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
  });

  return mongoose.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  isConnected = false;
}

export function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    state: states[mongoose.connection.readyState] || 'unknown',
    readyState: mongoose.connection.readyState,
    name: mongoose.connection.name || null,
  };
}
