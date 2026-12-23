import mongoose from 'mongoose';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let lastConnectionError = null;

/**
 * Establish connection to MongoDB (Atlas or local instance).
 * Logs connection details and tracks errors cleanly for health checks.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    lastConnectionError = 'MONGO_URI is not defined in environment variables.';
    console.error(`[MongoDB] Configuration error: ${lastConnectionError}`);
    return false;
  }

  mongoose.connection.on('connected', () => {
    lastConnectionError = null;
    console.log(
      `[MongoDB] Connected to host: ${mongoose.connection.host} | database: ${mongoose.connection.name}`
    );
  });

  mongoose.connection.on('error', (err) => {
    lastConnectionError = err.message;
    console.error(`[MongoDB] Connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected');
  });

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    lastConnectionError = error.message;
    console.error(`[MongoDB] Initial connection failed: ${error.message}`);
    console.warn(
      '[MongoDB] Server will stay up so /api/health reports status. Verify MONGO_URI in backend/.env.'
    );
    return false;
  }
};

/**
 * Returns live MongoDB connection status metadata for diagnostics.
 */
export const getDBStatus = () => {
  const stateCode = mongoose.connection.readyState;
  return {
    status: READY_STATES[stateCode] || 'unknown',
    readyState: stateCode,
    host: mongoose.connection.host || null,
    name: mongoose.connection.name || null,
    error: stateCode === 1 ? null : lastConnectionError,
  };
};
