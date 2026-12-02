import jwt from 'jsonwebtoken';
import Customer from '../models/Customer.js';
import { getJwtSecret, getJwtExpiresIn } from '../config/jwt.js';

/**
 * Generate signed JWT Token for Customer
 */
const generateCustomerToken = (customer) => {
  return jwt.sign(
    {
      id: customer._id,
      email: customer.email,
      role: 'customer'
    },
    getJwtSecret(),
    {
      expiresIn: getJwtExpiresIn()
    }
  );
};

/**
 * Format safe customer payload (never exposes password hash)
 */
const formatCustomerResponse = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone || '',
  address: {
    street: customer.address?.street || '',
    city: customer.address?.city || '',
    state: customer.address?.state || '',
    postalCode: customer.address?.postalCode || '',
    country: customer.address?.country || ''
  },
  role: customer.role,
  lastLogin: customer.lastLogin,
  createdAt: customer.createdAt,
  updatedAt: customer.updatedAt
});

/**
 * @desc    Register a new customer account
 * @route   POST /api/customers/register
 * @access  Public
 */
export const registerCustomer = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email address, and password.'
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.toLowerCase().trim();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters long.'
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.'
      });
    }

    const existingCustomer = await Customer.findOne({ email: normalizedEmail });
    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const customer = new Customer({
      name: trimmedName,
      email: normalizedEmail,
      password,
      phone: typeof phone === 'string' ? phone.trim() : '',
      lastLogin: new Date()
    });

    await customer.save();

    const token = generateCustomerToken(customer);

    res.status(201).json({
      success: true,
      message: 'Customer registration successful.',
      token,
      customer: formatCustomerResponse(customer)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate Customer and obtain JWT Token
 * @route   POST /api/customers/login
 * @access  Public
 */
export const loginCustomer = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const customer = await Customer.findOne({
      email: email.toLowerCase().trim()
    }).select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await customer.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    customer.lastLogin = new Date();
    await customer.save({ validateBeforeSave: false });

    const token = generateCustomerToken(customer);

    res.status(200).json({
      success: true,
      message: 'Customer authentication successful.',
      token,
      customer: formatCustomerResponse(customer)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Current Logged-in Customer Profile
 * @route   GET /api/customers/profile
 * @access  Protected (Customer only)
 */
export const getCustomerProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      customer: formatCustomerResponse(req.customer)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update Current Logged-in Customer Profile
 * @route   PUT /api/customers/profile
 * @access  Protected (Customer only)
 */
export const updateCustomerProfile = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const customer = await Customer.findById(req.customer._id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer account not found.'
      });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters long.'
        });
      }
      customer.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid phone number format.'
        });
      }
      customer.phone = phone.trim();
    }

    if (address && typeof address === 'object') {
      const allowedAddressFields = ['street', 'city', 'state', 'postalCode', 'country'];
      for (const field of allowedAddressFields) {
        if (typeof address[field] === 'string') {
          customer.address[field] = address[field].trim();
        }
      }
    }

    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Customer profile updated successfully.',
      customer: formatCustomerResponse(customer)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Secure Customer Logout
 * @route   POST /api/customers/logout
 * @access  Protected (Customer only)
 */
export const logoutCustomer = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Customer session terminated successfully.'
    });
  } catch (error) {
    next(error);
  }
};
