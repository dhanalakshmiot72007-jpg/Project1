import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { getJwtSecret, getJwtExpiresIn } from '../config/jwt.js';

/**
 * Generate signed JWT Token for Admin
 */
const generateToken = (admin) => {
  return jwt.sign(
    {
      id: admin._id,
      email: admin.email,
      role: admin.role
    },
    getJwtSecret(),
    {
      expiresIn: getJwtExpiresIn()
    }
  );
};

/**
 * @desc    Authenticate Administrator and obtain JWT Token
 * @route   POST /api/admin/login
 * @access  Public (Admin only - verified against stored bcrypt hashes)
 */
export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    // Explicitly select password field since it has select: false by default
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Access restricted to authorized administrators.'
      });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Access restricted to authorized administrators.'
      });
    }

    // Update last login timestamp
    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    // Generate JWT
    const token = generateToken(admin);

    res.status(200).json({
      success: true,
      message: 'Admin authentication successful.',
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        lastLogin: admin.lastLogin
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Current Logged-in Administrator Profile
 * @route   GET /api/admin/me
 * @access  Protected (Admin only)
 */
export const getAdminProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      admin: {
        id: req.admin._id,
        email: req.admin.email,
        name: req.admin.name,
        role: req.admin.role,
        lastLogin: req.admin.lastLogin,
        createdAt: req.admin.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Secure Admin Logout
 * @route   POST /api/admin/logout
 * @access  Protected (Admin only)
 */
export const adminLogout = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Admin session terminated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

