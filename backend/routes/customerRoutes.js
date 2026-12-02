import express from 'express';
import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  logoutCustomer
} from '../controllers/customerAuthController.js';
import { protectCustomer } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public Customer Authentication Routes (bcrypt + JWT)
router.post('/register', registerCustomer);
router.post('/login', loginCustomer);

// Protected Customer Routes
router.get('/profile', protectCustomer, getCustomerProfile);
router.put('/profile', protectCustomer, updateCustomerProfile);
router.post('/logout', protectCustomer, logoutCustomer);

export default router;
