import mongoose from 'mongoose';

/**
 * Maps Mongoose readyState number to human-readable status
 */
const getDbStatus = (stateNumber) => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
    99: 'uninitialized'
  };
  return states[stateNumber] || 'unknown';
};

/**
 * @desc   API Health Check route
 * @route  GET /api/health
 * @access Public
 */
export const getHealthStatus = (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = getDbStatus(dbState);
  const isDbConnected = dbState === 1;

  res.status(200).json({
    success: true,
    message: 'JEA Haute Joaillerie API is operational',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus,
      connected: isDbConnected,
      host: mongoose.connection.host || null,
      name: mongoose.connection.name || null
    }
  });
};

