import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public Product Catalog Browsing
router.get('/', getProducts);
router.get('/:id', getProductById);

// Protected Admin Product Management
router.post('/', protectAdmin, upload.single('imageFile'), createProduct);
router.put('/:id', protectAdmin, upload.single('imageFile'), updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

export default router;

