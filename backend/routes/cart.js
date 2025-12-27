import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon,
  validateCart,
  syncCart,
  getCartSummary,
  moveFromWishlistToCart
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const addToCartValidation = [
  body('productId')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 99 })
    .withMessage('Quantity must be between 1 and 99'),
  body('selectedSize')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected size cannot exceed 50 characters'),
  body('selectedColor')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected color cannot exceed 50 characters')
];

const updateCartItemValidation = [
  body('quantity')
    .isInt({ min: 1, max: 99 })
    .withMessage('Quantity must be between 1 and 99'),
  body('selectedSize')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected size cannot exceed 50 characters'),
  body('selectedColor')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected color cannot exceed 50 characters')
];

const couponValidation = [
  body('couponCode')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Coupon code must be between 3 and 20 characters'),
  body('discount')
    .isFloat({ min: 0 })
    .withMessage('Discount must be a positive number'),
  body('discountType')
    .optional()
    .isIn(['percentage', 'fixed'])
    .withMessage('Discount type must be percentage or fixed')
];

const moveFromWishlistValidation = [
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 99 })
    .withMessage('Quantity must be between 1 and 99'),
  body('selectedSize')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected size cannot exceed 50 characters'),
  body('selectedColor')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected color cannot exceed 50 characters')
];

// Routes
router.get('/', getCart);
router.get('/summary', getCartSummary);
router.get('/validate', validateCart);
router.post('/items', addToCartValidation, addToCart);
router.put('/items/:productId', updateCartItemValidation, updateCartItem);
router.delete('/items/:productId', removeFromCart);
router.delete('/', clearCart);
router.post('/coupon', couponValidation, applyCoupon);
router.delete('/coupon', removeCoupon);
router.post('/sync', syncCart);
router.post('/from-wishlist/:productId', moveFromWishlistValidation, moveFromWishlistToCart);

export default router;
