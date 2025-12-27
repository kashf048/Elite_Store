import express from 'express';
import {
  getAdminOrders,
  getAdminOrder,
  updateAdminOrder,
  processRefund,
  bulkUpdateOrders,
  getOrderAnalytics,
  getAdminOrderStats,
  exportOrders
} from '../controllers/adminOrderController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// All routes are protected and require admin access
router.use(protect);
router.use(authorize('admin', 'moderator'));

// Validation rules
const updateOrderValidation = [
  body('status')
    .optional()
    .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
    .withMessage('Invalid status'),
  body('tracking.number')
    .optional()
    .trim()
    .isLength({ min: 5, max: 50 })
    .withMessage('Tracking number must be between 5 and 50 characters'),
  body('tracking.carrier')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Carrier must be between 2 and 50 characters'),
  body('tracking.url')
    .optional()
    .isURL()
    .withMessage('Tracking URL must be a valid URL'),
  body('estimatedDelivery')
    .optional()
    .isISO8601()
    .withMessage('Estimated delivery must be a valid date'),
  body('notes.customer')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Customer note cannot exceed 500 characters'),
  body('notes.admin')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Admin note cannot exceed 500 characters'),
  body('pricing.subtotal')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Subtotal must be a positive number'),
  body('pricing.tax')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Tax must be a positive number'),
  body('pricing.shipping')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Shipping must be a positive number'),
  body('pricing.discount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount must be a positive number')
];

const refundValidation = [
  body('amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Refund amount must be a positive number'),
  body('reason')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Refund reason must be between 10 and 500 characters')
];

const bulkUpdateValidation = [
  body('orderIds')
    .isArray({ min: 1 })
    .withMessage('Order IDs array is required'),
  body('orderIds.*')
    .isMongoId()
    .withMessage('Each order ID must be valid'),
  body('updates')
    .isObject()
    .withMessage('Updates object is required')
];

// Routes
router.get('/', getAdminOrders);
router.get('/analytics', getOrderAnalytics);
router.get('/stats', getAdminOrderStats);
router.get('/export', exportOrders);
router.get('/:id', getAdminOrder);
router.put('/:id', updateOrderValidation, updateAdminOrder);
router.put('/:id/refund', refundValidation, processRefund);
router.put('/bulk', bulkUpdateValidation, bulkUpdateOrders);

export default router;
