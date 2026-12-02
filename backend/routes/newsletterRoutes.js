import express from 'express';
import {
  subscribeNewsletter,
  getSubscribersAdmin,
  deleteSubscriber
} from '../controllers/newsletterController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public Newsletter Subscription
router.post('/', subscribeNewsletter);

// Protected Admin Newsletter Subscriber List
router.get('/', protectAdmin, getSubscribersAdmin);
router.delete('/:id', protectAdmin, deleteSubscriber);

export default router;

