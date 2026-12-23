import { getDBStatus } from '../config/db.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * @desc    Check API server & MongoDB connection health
 * @route   GET /api/health
 * @access  Public
 */
export const getHealth = (req, res) => {
  const dbStatus = getDBStatus();

  return sendSuccess(res, 200, 'School Bus & Van Management System API is running', {
    service: 'school-bus-management-api',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: dbStatus,
  });
};
