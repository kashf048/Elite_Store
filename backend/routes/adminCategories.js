import express from 'express';
import {
  getAdminCategories,
  createCategory,
  getAdminCategory,
  updateCategory,
  deleteCategory,
  bulkUpdateCategories,
  bulkDeleteCategories,
  getCategoryAnalytics
} from '../controllers/adminCategoryController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// All routes are protected and require admin access
router.use(protect);
router.use(authorize('admin', 'moderator'));

// Validation rules
const categoryValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category name must be between 2 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot exceed 200 characters'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 10 })
    .withMessage('Icon cannot exceed 10 characters'),
  body('image')
    .optional()
    .isURL()
    .withMessage('Image must be a valid URL'),
  body('parent')
    .optional()
    .isMongoId()
    .withMessage('Parent must be a valid category ID'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer')
];

const bulkUpdateValidation = [
  body('categoryIds')
    .isArray({ min: 1 })
    .withMessage('Category IDs array is required'),
  body('categoryIds.*')
    .isMongoId()
    .withMessage('Each category ID must be valid'),
  body('updates')
    .isObject()
    .withMessage('Updates object is required')
];

const bulkDeleteValidation = [
  body('categoryIds')
    .isArray({ min: 1 })
    .withMessage('Category IDs array is required'),
  body('categoryIds.*')
    .isMongoId()
    .withMessage('Each category ID must be valid')
];

// Routes
router.get('/', getAdminCategories);
router.get('/analytics', getCategoryAnalytics);
router.get('/:id', getAdminCategory);
router.post('/', categoryValidation, createCategory);
router.put('/:id', categoryValidation, updateCategory);
router.put('/bulk', bulkUpdateValidation, bulkUpdateCategories);
router.delete('/:id', deleteCategory);
router.delete('/bulk', bulkDeleteValidation, bulkDeleteCategories);

export default router;
