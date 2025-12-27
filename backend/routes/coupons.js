import express from 'express';
import {
  getCoupons,
  getCoupon,
  getCouponByCode,
  getValidCoupons,
  getCouponStats,
  createCoupon,
  updateCoupon,
  updateCouponStatus,
  incrementCouponUsage,
  deleteCoupon,
  bulkUpdateCoupons,
  bulkDeleteCoupons,
  validateCoupon,
  getCouponUsageHistory
} from '../controllers/couponController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const couponValidation = [
  body('code')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Coupon code must be between 3 and 20 characters')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Coupon code must contain only uppercase letters and numbers'),
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Coupon name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters'),
  body('type')
    .isIn(['percentage', 'fixed', 'free_shipping'])
    .withMessage('Type must be percentage, fixed, or free_shipping'),
  body('value')
    .isFloat({ min: 0 })
    .withMessage('Value must be a positive number'),
  body('minimumAmount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum amount must be a positive number'),
  body('maximumDiscount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum discount must be a positive number'),
  body('usageLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Usage limit must be at least 1'),
  body('userLimit')
    .optional()
    .isInt({ min: 1 })
    .withMessage('User limit must be at least 1'),
  body('validFrom')
    .isISO8601()
    .withMessage('Valid from date is required'),
  body('validUntil')
    .isISO8601()
    .withMessage('Valid until date is required'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('firstTimeOnly')
    .optional()
    .isBoolean()
    .withMessage('firstTimeOnly must be a boolean'),
  body('stackable')
    .optional()
    .isBoolean()
    .withMessage('stackable must be a boolean'),
  body('autoApply')
    .optional()
    .isBoolean()
    .withMessage('autoApply must be a boolean'),
  body('priority')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Priority must be a non-negative integer')
];

const statusUpdateValidation = [
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean')
];

const bulkUpdateValidation = [
  body('couponIds')
    .isArray({ min: 1 })
    .withMessage('Coupon IDs array is required'),
  body('updateData')
    .isObject()
    .withMessage('Update data is required')
];

const bulkDeleteValidation = [
  body('couponIds')
    .isArray({ min: 1 })
    .withMessage('Coupon IDs array is required')
];

const validateCouponValidation = [
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Coupon code is required'),
  body('subtotal')
    .isFloat({ min: 0 })
    .withMessage('Subtotal must be a positive number'),
  body('productIds')
    .optional()
    .isArray()
    .withMessage('Product IDs must be an array')
];

// Public routes
router.get('/valid', getValidCoupons);
router.get('/code/:code', getCouponByCode);
router.post('/validate', validateCouponValidation, validateCoupon);

// Protected routes
router.use(protect);

// User routes
router.patch('/:id/increment-usage', incrementCouponUsage);

// Admin routes
router.use(authorize('admin', 'moderator'));

// CRUD routes
router.get('/', getCoupons);
router.get('/stats', getCouponStats);
router.get('/:id', getCoupon);
router.get('/:id/usage-history', getCouponUsageHistory);
router.post('/', couponValidation, createCoupon);
router.put('/:id', couponValidation, updateCoupon);
router.patch('/:id/status', statusUpdateValidation, updateCouponStatus);
router.delete('/:id', deleteCoupon);

// Bulk operations
router.patch('/bulk', bulkUpdateValidation, bulkUpdateCoupons);
router.delete('/bulk', bulkDeleteValidation, bulkDeleteCoupons);

export default router;

