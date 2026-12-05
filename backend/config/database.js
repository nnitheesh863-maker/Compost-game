import mongoose from 'mongoose';

const globalCache = globalThis.__compostMongoCache || {
  conn: null,
  promise: null
};
globalThis.__compostMongoCache = globalCache;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>')) {
    return { connected: false, reason: 'MONGODB_URI not configured' };
  }

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return { connected: true, conn: globalCache.conn };
  }

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB_NAME || 'compost_master',
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 5000
      })
      .then((m) => {
        globalCache.conn = m;
        return m;
      })
      .catch((err) => {
        globalCache.promise = null;
        throw err;
      });
  }

  try {
    await globalCache.promise;
    return { connected: true, conn: globalCache.conn };
  } catch (err) {
    return { connected: false, reason: err.message };
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
