import express from 'express';
import {
  getPublicReviews,
  getAllReviewsAdmin,
  createReview,
  approveReview,
  deleteReview
} from '../controllers/reviewController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = express.Router();

// Public Reviews & Review Submission
router.get('/', getPublicReviews);
router.post('/', createReview);

// Protected Admin Review Management
router.get('/admin', protectAdmin, getAllReviewsAdmin);
router.patch('/:id/approve', protectAdmin, validateObjectId('id', 'review'), approveReview);
router.delete('/:id', protectAdmin, validateObjectId('id', 'review'), deleteReview);

export default router;

