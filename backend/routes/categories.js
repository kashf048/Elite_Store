import express from 'express';
import {
  getCategories,
  getCategoryTree,
  getCategory,
  getCategoryBySlug,
  getCategoryProducts,
  getCategoryStats,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  updateCategorySortOrder,
  deleteCategory,
  bulkUpdateCategories,
  bulkDeleteCategories,
  moveCategory,
  reorderCategories
} from '../controllers/categoryController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const categoryValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Category name must be between 1 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot be more than 200 characters'),
  body('parent')
    .optional()
    .isMongoId()
    .withMessage('Valid parent category ID is required'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer')
];

const statusUpdateValidation = [
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

const sortOrderValidation = [
  body('sortOrder')
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer')
];

const bulkUpdateValidation = [
  body('categoryIds')
    .isArray({ min: 1 })
    .withMessage('Category IDs array is required'),
  body('updateData')
    .isObject()
    .withMessage('Update data is required')
];

const bulkDeleteValidation = [
  body('categoryIds')
    .isArray({ min: 1 })
    .withMessage('Category IDs array is required')
];

const moveValidation = [
  body('newParentId')
    .optional()
    .isMongoId()
    .withMessage('Valid parent category ID is required')
];

const reorderValidation = [
  body('categoryOrders')
    .isArray({ min: 1 })
    .withMessage('Category orders array is required'),
  body('categoryOrders.*.id')
    .isMongoId()
    .withMessage('Valid category ID is required'),
  body('categoryOrders.*.sortOrder')
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer')
];

// Public routes
router.get('/', getCategories);
router.get('/tree', getCategoryTree);
router.get('/stats', getCategoryStats);
router.get('/:id', getCategory);
router.get('/slug/:slug', getCategoryBySlug);
router.get('/:id/products', getCategoryProducts);

// Admin routes
router.use(protect);
router.use(authorize('admin'));

// CRUD routes
router.post('/', categoryValidation, createCategory);
router.put('/:id', categoryValidation, updateCategory);
router.patch('/:id/status', statusUpdateValidation, updateCategoryStatus);
router.patch('/:id/sort-order', sortOrderValidation, updateCategorySortOrder);
router.delete('/:id', deleteCategory);

// Bulk operations
router.patch('/bulk', bulkUpdateValidation, bulkUpdateCategories);
router.delete('/bulk', bulkDeleteValidation, bulkDeleteCategories);

// Special operations
router.patch('/:id/move', moveValidation, moveCategory);
router.patch('/reorder', reorderValidation, reorderCategories);

export default router;