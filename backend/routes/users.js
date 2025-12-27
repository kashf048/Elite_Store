import express from 'express';
import {
  getUsers,
  getUser,
  getMyProfile,
  getUserStats,
  createUser,
  updateUser,
  updateMyProfile,
  updateUserStatus,
  updateUserRole,
  changePassword,
  deleteUser,
  deleteMyAccount,
  bulkUpdateUsers,
  bulkDeleteUsers,
  toggleUserBlock,
  verifyUserEmail,
  resetUserLoginAttempts
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const userValidation = [
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Valid email is required'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'moderator', 'admin'])
    .withMessage('Role must be customer, moderator, or admin'),
  body('status')
    .optional()
    .isIn(['active', 'blocked', 'pending'])
    .withMessage('Status must be active, blocked, or pending')
];

const profileUpdateValidation = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('Please provide a valid phone number'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other', 'Prefer not to say'])
    .withMessage('Invalid gender'),
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Street address cannot be more than 100 characters'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('City cannot be more than 50 characters'),
  body('address.state')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('State cannot be more than 50 characters'),
  body('address.zipCode')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('ZIP code cannot be more than 20 characters'),
  body('address.country')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Country cannot be more than 50 characters')
];

const statusUpdateValidation = [
  body('status')
    .isIn(['active', 'blocked', 'pending'])
    .withMessage('Status must be active, blocked, or pending')
];

const roleUpdateValidation = [
  body('role')
    .isIn(['customer', 'moderator', 'admin'])
    .withMessage('Role must be customer, moderator, or admin')
];

const passwordChangeValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
];

const bulkUpdateValidation = [
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required'),
  body('updateData')
    .isObject()
    .withMessage('Update data is required')
];

const bulkDeleteValidation = [
  body('userIds')
    .isArray({ min: 1 })
    .withMessage('User IDs array is required')
];

const deleteAccountValidation = [
  body('password')
    .notEmpty()
    .withMessage('Password is required to delete account')
];

// Public routes - none for users

// Protected routes
router.use(protect);

// User profile routes
router.get('/profile/me', getMyProfile);
router.put('/profile/me', profileUpdateValidation, updateMyProfile);
router.patch('/profile/password', passwordChangeValidation, changePassword);
router.delete('/profile/me', deleteAccountValidation, deleteMyAccount);

// Admin routes
router.use(authorize('admin'));

// CRUD routes
router.get('/', getUsers);
router.get('/stats', getUserStats);
router.get('/:id', getUser);
router.post('/', userValidation, createUser);
router.put('/:id', userValidation, updateUser);
router.patch('/:id/status', statusUpdateValidation, updateUserStatus);
router.patch('/:id/role', roleUpdateValidation, updateUserRole);
router.delete('/:id', deleteUser);

// Bulk operations
router.patch('/bulk', bulkUpdateValidation, bulkUpdateUsers);
router.patch('/bulk-delete', bulkDeleteValidation, bulkDeleteUsers);

// Special operations
router.patch('/:id/block', toggleUserBlock);
router.patch('/:id/verify-email', verifyUserEmail);
router.patch('/:id/reset-login-attempts', resetUserLoginAttempts);

export default router;

