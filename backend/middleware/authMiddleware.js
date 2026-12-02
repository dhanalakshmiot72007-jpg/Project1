import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import Customer from '../models/Customer.js';
import { getJwtSecret } from '../config/jwt.js';
import { isValidObjectId } from './validateObjectId.js';

/**
 * Shared Bearer JWT extraction & verification helper.
 * Returns the decoded payload on success, or sends a 401 response and returns null.
 */
const verifyBearerToken = (req, res, next, expiredMessage) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Access denied. Authorization Bearer token required.'
    });
    return null;
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Access denied. No authorization token provided.'
    });
    return null;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());

    if (!decoded?.id || !isValidObjectId(String(decoded.id))) {
      res.status(401).json({
        success: false,
        message: 'Invalid authorization token. Access denied.'
      });
      return null;
    }

    return decoded;
  } catch (error) {
    if (error.code === 'MISSING_JWT_SECRET') {
      next(error);
      return null;
    }
    console.error('JWT Verification Error:', error.message);
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({
        success: false,
        message: expiredMessage
      });
      return null;
    }
    res.status(401).json({
      success: false,
      message: 'Invalid authorization token. Access denied.'
    });
    return null;
  }
};

/**
 * Protect Admin Routes:
 * Validates JWT in the Authorization header and verifies the user is an authorized administrator.
 */
export const protectAdmin = async (req, res, next) => {
  const decoded = verifyBearerToken(
    req,
    res,
    next,
    'Admin session expired. Please log in again.'
  );
  if (!decoded) return;

  try {
    const admin = await Admin.findById(decoded.id).select('-password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Administrator account not found or deactivated.'
      });
    }

    // Attach admin user to request object
    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Protect Customer Routes:
 * Validates JWT in the Authorization header and verifies the user is an authenticated customer.
 */
export const protectCustomer = async (req, res, next) => {
  const decoded = verifyBearerToken(
    req,
    res,
    next,
    'Customer session expired. Please log in again.'
  );
  if (!decoded) return;

  if (decoded.role !== 'customer') {
    return res.status(401).json({
      success: false,
      message: 'Invalid authorization token. Customer access required.'
    });
  }

  try {
    const customer = await Customer.findById(decoded.id).select('-password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Customer account not found.'
      });
    }

    req.customer = customer;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional Customer Middleware:
 * Attaches req.customer if a valid customer Bearer token is present,
 * otherwise sets req.customer = null and continues (for guest-capable routes).
 */
export const optionalCustomer = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.customer = null;
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    req.customer = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.id || decoded.role !== 'customer' || !isValidObjectId(String(decoded.id))) {
      req.customer = null;
      return next();
    }

    const customer = await Customer.findById(decoded.id).select('-password');
    req.customer = customer || null;
    return next();
  } catch (error) {
    if (error.code === 'MISSING_JWT_SECRET') {
      return next(error);
    }
    req.customer = null;
    return next();
  }
};

