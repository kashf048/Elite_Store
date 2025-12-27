import express from 'express';
import {
  getAdminUsers,
  getAdminUser,
  updateAdminUser,
  deleteAdminUser,
  bulkUpdateUsers,
  bulkDeleteUsers,
  getUserAnalytics,
  getUserStats,
  resetUserPassword,
  toggleUserBlock
} from '../controllers/adminUserController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// All routes are protected and require admin access
router.use(protect);
router.use(authorize("admin", "moderator"));

// Validation rules
const updateUserValidation = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('role')
    .optional()
    .isIn(['customer', 'moderator', 'admin'])
    .withMessage('Role must be customer, moderator, or admin'),
  body('status')
    .optional()
    .isIn(['active', 'blocked', 'pending'])
    .withMessage('Status must be active, blocked, or pending'),
  body('isEmailVerified')
    .optional()
    .isBoolean()
    .withMessage('isEmailVerified must be a boolean value')
];

const bulkUpdateValidation = [
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required'),
  body('userIds.*')
    .isMongoId()
    .withMessage('Each user ID must be valid'),
  body('updates')
    .isObject()
    .withMessage('Updates object is required')
];

const bulkDeleteValidation = [
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required'),
  body('userIds.*')
    .isMongoId()
    .withMessage('Each user ID must be valid')
];

const resetPasswordValidation = [
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number')
];

const toggleBlockValidation = [
  body('blocked')
    .isBoolean()
    .withMessage('Blocked must be a boolean value')
];

// Routes
router.get('/', getAdminUsers);
router.get('/analytics', getUserAnalytics);
router.get('/stats', getUserStats);
router.get('/:id', getAdminUser);
router.put('/:id', updateUserValidation, updateAdminUser);
router.put('/:id/reset-password', resetPasswordValidation, resetUserPassword);
router.put('/:id/block', toggleBlockValidation, toggleUserBlock);
router.patch('/bulk', bulkUpdateValidation, bulkUpdateUsers);
router.delete('/:id', deleteAdminUser);
router.patch('/bulk-delete', bulkDeleteValidation, bulkDeleteUsers);

export default router;
