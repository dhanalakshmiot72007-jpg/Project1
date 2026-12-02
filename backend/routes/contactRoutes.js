import express from 'express';
import {
  submitContact,
  getContactsAdmin,
  markContactRead,
  deleteContact
} from '../controllers/contactController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = express.Router();

// Public Customer Inquiries
router.post('/', submitContact);

// Protected Admin Inquiry Management
router.get('/', protectAdmin, getContactsAdmin);
router.patch('/:id/read', protectAdmin, validateObjectId('id', 'contact'), markContactRead);
router.delete('/:id', protectAdmin, validateObjectId('id', 'contact'), deleteContact);

export default router;

