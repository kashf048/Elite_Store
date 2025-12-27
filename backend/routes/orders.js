import express from 'express';
import {
  getOrders,
  getOrder,
  getOrderByNumber,
  getMyOrders,
  getOrderStats,
  createOrder,
  updateOrder,
  updateOrderStatus,
  cancelOrder,
  addOrderNote,
  deleteOrder,
  processRefund,
  duplicateOrder
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const orderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.product')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('items.*.name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required'),
  body('items.*.price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('shippingAddress.firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required'),
  body('shippingAddress.lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required'),
  body('shippingAddress.street')
    .trim()
    .notEmpty()
    .withMessage('Street address is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  body('shippingAddress.zipCode')
    .trim()
    .notEmpty()
    .withMessage('ZIP code is required'),
  body('shippingAddress.country')
    .trim()
    .notEmpty()
    .withMessage('Country is required'),
  body('paymentMethod.type')
    .isIn(['credit_card', 'debit_card', 'paypal', 'bank_transfer', 'cash_on_delivery'])
    .withMessage('Invalid payment method type'),
  body('pricing.subtotal')
    .isFloat({ min: 0 })
    .withMessage('Subtotal must be a positive number'),
  body('pricing.total')
    .isFloat({ min: 0 })
    .withMessage('Total must be a positive number')
];

const statusUpdateValidation = [
  body('status')
    .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
    .withMessage('Invalid status'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Note cannot be more than 500 characters'),
  body('trackingNumber')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Tracking number must be between 1 and 50 characters'),
  body('carrier')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Carrier must be between 1 and 50 characters')
];

const cancelOrderValidation = [
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot be more than 500 characters')
];

const orderNoteValidation = [
  body('note')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Note must be between 1 and 500 characters'),
  body('type')
    .optional()
    .isIn(['customer', 'admin'])
    .withMessage('Note type must be customer or admin')
];

const refundValidation = [
  body('amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Refund amount must be a positive number'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot be more than 500 characters'),
  body('refundType')
    .optional()
    .isIn(['full', 'partial'])
    .withMessage('Refund type must be full or partial')
];

// Protected routes
router.use(protect);

// User order routes
router.get('/my-orders', getMyOrders);
router.get('/number/:orderNumber', getOrderByNumber);
router.get('/:id', getOrder);
router.post('/', orderValidation, createOrder);
router.patch('/:id/cancel', cancelOrderValidation, cancelOrder);
router.patch('/:id/notes', orderNoteValidation, addOrderNote);

// Admin routes
router.use(authorize('admin'));

// Admin order routes
router.get('/', getOrders);
router.get('/stats', getOrderStats);
router.put('/:id', orderValidation, updateOrder);
router.patch('/:id/status', statusUpdateValidation, updateOrderStatus);
router.delete('/:id', deleteOrder);
router.patch('/:id/refund', refundValidation, processRefund);
router.post('/:id/duplicate', duplicateOrder);

export default router;