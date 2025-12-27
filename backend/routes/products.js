import express from 'express';
import {
  getProducts,
  getProduct,
  getProductBySlug,
  getFeaturedProducts,
  getProductsOnSale,
  getNewProducts,
  searchProducts,
  getRelatedProducts,
  addProductReview,
  updateProductReview,
  deleteProductReview,
  getProductReviews,
  getProductStats,
  createProduct,
  updateProduct,
  updateProductStock,
  deleteProduct,
  bulkUpdateProducts,
  bulkDeleteProducts
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body, param } from 'express-validator';

const router = express.Router();

// Validation rules
const productValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Product name must be between 1 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('salePrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Sale price must be a positive number'),
  body('category')
    .isMongoId()
    .withMessage('Valid category ID is required'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'draft', 'discontinued'])
    .withMessage('Invalid status')
];

const reviewValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('comment')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Comment must be between 10 and 500 characters')
];

const stockUpdateValidation = [
  body('quantity')
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative integer'),
  body('operation')
    .optional()
    .isIn(['set', 'add', 'subtract'])
    .withMessage('Operation must be set, add, or subtract')
];

const bulkUpdateValidation = [
  body('productIds')
    .isArray({ min: 1 })
    .withMessage('Product IDs array is required'),
  body('updateData')
    .isObject()
    .withMessage('Update data is required')
];

const bulkDeleteValidation = [
  body('productIds')
    .isArray({ min: 1 })
    .withMessage('Product IDs array is required')
];

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/sale', getProductsOnSale);
router.get('/new', getNewProducts);
router.get('/search', searchProducts);
router.get('/stats', protect, authorize('admin'), getProductStats);
router.get('/:id', getProduct);
router.get('/slug/:slug', getProductBySlug);
router.get('/:id/related', getRelatedProducts);
router.get('/:id/reviews', getProductReviews);

// Protected routes
router.use(protect);

// Review routes
router.post('/:id/reviews', reviewValidation, addProductReview);
router.put('/:id/reviews/:reviewId', reviewValidation, updateProductReview);
router.delete('/:id/reviews/:reviewId', deleteProductReview);

// Admin routes
router.use(authorize('admin'));

// CRUD routes
router.post('/', productValidation, createProduct);
router.put('/:id', productValidation, updateProduct);
router.patch('/:id/stock', stockUpdateValidation, updateProductStock);
router.delete('/:id', deleteProduct);

// Bulk operations
router.patch('/bulk', bulkUpdateValidation, bulkUpdateProducts);
router.patch('/bulk-delete', bulkDeleteValidation, bulkDeleteProducts);

export default router;