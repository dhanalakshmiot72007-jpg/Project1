import express from 'express';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

/**
 * @desc    Upload product image file
 * @route   POST /api/upload
 * @access  Protected (Admin only)
 */
router.post('/', protectAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No image file uploaded.'
    });
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  res.status(200).json({
    success: true,
    message: 'Image uploaded successfully.',
    imageUrl: fileUrl,
    filename: req.file.filename
  });
});

export default router;

