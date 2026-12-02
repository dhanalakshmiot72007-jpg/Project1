import express from 'express';
import { adminLogin, getAdminProfile, adminLogout } from '../controllers/authController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Administrator Authentication (bcrypt + JWT)
router.post('/login', adminLogin);

// Protected Admin Routes
router.get('/me', protectAdmin, getAdminProfile);
router.post('/logout', protectAdmin, adminLogout);

export default router;

