import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'dev_school_bus_secret_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

/**
 * GET /api/auth/status
 * Checks whether an owner/admin account has already been initialized.
 */
export const getAuthStatus = async (req, res, next) => {
  try {
    const count = await User.countDocuments();
    return sendSuccess(res, 200, 'Auth status retrieved', {
      initialized: count > 0,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/register
 * Initializes the single-school owner admin account (allowed only when 0 users exist).
 */
export const registerOwner = async (req, res, next) => {
  try {
    const existingCount = await User.countDocuments();
    if (existingCount > 0) {
      return sendError(
        res,
        403,
        'Owner administrator account already exists. Please log in instead.'
      );
    }

    const { name, email, password, schoolName } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return sendError(
        res,
        400,
        'Name, valid email, and password (at least 6 characters) are required.'
      );
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existingUser) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      passwordHash,
      schoolName: schoolName || 'School Transportation Fleet',
    });

    const token = signToken(user._id);
    return sendSuccess(res, 201, 'Administrator account created successfully', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        schoolName: user.schoolName,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/auth/login
 */
export const loginOwner = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return sendError(res, 400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return sendError(
        res,
        404,
        'Account not found. Your database does not exist yet — please create a new account.'
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const token = signToken(user._id);
    return sendSuccess(res, 200, 'Logged in successfully', {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        schoolName: user.schoolName,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/auth/me
 */
export const getMe = async (req, res) => {
  return sendSuccess(res, 200, 'Profile fetched', { user: req.user });
};

/**
 * PUT /api/auth/account
 * Allows the logged-in owner to update email and/or password.
 */
export const updateAccount = async (req, res, next) => {
  try {
    const { currentPassword, newEmail, newPassword, newSchoolName } = req.body;
    if (!currentPassword) {
      return sendError(res, 400, 'Current password is required.');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return sendError(res, 404, 'Account not found.');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return sendError(res, 401, 'Current password is incorrect.');
    }

    if (newEmail && String(newEmail).trim()) {
      const normalized = String(newEmail).toLowerCase().trim();
      if (!/\S+@\S+\.\S+/.test(normalized)) {
        return sendError(res, 400, 'Please enter a valid email address.');
      }
      user.email = normalized;
    }

    if (newPassword) {
      if (String(newPassword).length < 6) {
        return sendError(res, 400, 'New password must be at least 6 characters.');
      }
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    if (newSchoolName && String(newSchoolName).trim()) {
      user.schoolName = String(newSchoolName).trim();
    }

    await user.save();

    return sendSuccess(res, 200, 'Account updated successfully', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        schoolName: user.schoolName,
      },
    });
  } catch (err) {
    return next(err);
  }
};
