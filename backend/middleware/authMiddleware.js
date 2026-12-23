import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { tenantContext } from '../utils/tenantContext.js';

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized. Missing authentication token.'));
  }

  const token = authHeader.split(' ')[1];
  try {
    const secret = process.env.JWT_SECRET || 'dev_school_bus_secret_change_in_production';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      res.status(401);
      return next(new Error('Account no longer exists.'));
    }
    req.user = user;
    return tenantContext.run({ userId: user._id }, () => next());
  } catch {
    res.status(401);
    return next(new Error('Invalid or expired session token. Please log in again.'));
  }
};
