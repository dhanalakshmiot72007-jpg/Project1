import express from 'express';
import {
  placeOrder,
  getMyOrders,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  deleteOrderAdmin
} from '../controllers/orderController.js';
import {
  protectAdmin,
  protectCustomer,
  optionalCustomer
} from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = express.Router();

// Customer & Guest Order Placement (demo payment)
router.post('/', optionalCustomer, placeOrder);

// Protected Customer Order History
router.get('/my-orders', protectCustomer, getMyOrders);

// Protected Admin Order Management
router.get('/', protectAdmin, getAllOrdersAdmin);
router.patch('/:id/status', protectAdmin, validateObjectId('id', 'order'), updateOrderStatusAdmin);
router.delete('/:id', protectAdmin, validateObjectId('id', 'order'), deleteOrderAdmin);

export default router;
