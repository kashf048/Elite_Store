import express from 'express';
import {
  getAdminProducts,
  createProduct,
  getAdminProduct,
  updateProduct,
  deleteProduct,
  bulkUpdateProducts,
  bulkDeleteProducts,
  updateProductStock,
  getLowStockProducts,
  getProductAnalytics
} from '../controllers/adminProductController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// All routes are protected and require admin access
router.use(protect);
router.use(authorize('admin', 'moderator'));

// Validation rules
const productValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Product name must be between 2 and 100 characters'),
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
  body('lowStockThreshold')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Low stock threshold must be a non-negative integer'),
  body('weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a positive number'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'draft', 'discontinued'])
    .withMessage('Status must be one of: active, inactive, draft, discontinued'),
  body('featured')
    .optional()
    .isBoolean()
    .withMessage('Featured must be a boolean value'),
  body('isNew')
    .optional()
    .isBoolean()
    .withMessage('isNew must be a boolean value')
];

const stockUpdateValidation = [
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('operation')
    .optional()
    .isIn(['set', 'add', 'subtract'])
    .withMessage('Operation must be one of: set, add, subtract')
];

const bulkUpdateValidation = [
  body('productIds')
    .isArray({ min: 1 })
    .withMessage('Product IDs array is required'),
  body('productIds.*')
    .isMongoId()
    .withMessage('Each product ID must be valid'),
  body('updates')
    .isObject()
    .withMessage('Updates object is required')
];

const bulkDeleteValidation = [
  body('productIds')
    .isArray({ min: 1 })
    .withMessage('Product IDs array is required'),
  body('productIds.*')
    .isMongoId()
    .withMessage('Each product ID must be valid')
];

// Routes
router.get('/', getAdminProducts);
router.get('/analytics', getProductAnalytics);
router.get('/low-stock', getLowStockProducts);
router.get('/:id', getAdminProduct);
router.post('/', productValidation, createProduct);
router.put('/:id', productValidation, updateProduct);
router.put('/:id/stock', stockUpdateValidation, updateProductStock);
router.patch('/bulk', bulkUpdateValidation, bulkUpdateProducts);
router.delete('/:id', deleteProduct);
router.patch('/bulk-delete', bulkDeleteValidation, bulkDeleteProducts);


export default router;
