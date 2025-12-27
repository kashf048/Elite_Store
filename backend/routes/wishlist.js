import express from 'express';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  updateWishlistItem,
  clearWishlist,
  moveFromCartToWishlist,
  moveToCart,
  validateWishlist,
  cleanupWishlist,
  getWishlistWithDetails,
  updateWishlistSettings,
  getPublicWishlists,
  getWishlistStats,
  getMostWishedProducts
} from '../controllers/wishlistController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body } from 'express-validator';

const router = express.Router();

// Validation rules
const addToWishlistValidation = [
  body('productId')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters')
];

const updateWishlistItemValidation = [
  body('notes')
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters')
];

const moveFromCartValidation = [
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters')
];

const moveToCartValidation = [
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

const wishlistSettingsValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Wishlist name must be between 1 and 100 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean value')
];

// Public routes
router.get('/public', getPublicWishlists);
router.get('/most-wished', getMostWishedProducts);

// Protected routes
router.use(protect);

router.get('/', getWishlist);
router.get('/details', getWishlistWithDetails);
router.get('/validate', validateWishlist);
router.get('/stats', authorize('admin'), getWishlistStats);
router.post('/items', addToWishlistValidation, addToWishlist);
router.put('/items/:productId', updateWishlistItemValidation, updateWishlistItem);
router.delete('/items/:productId', removeFromWishlist);
router.delete('/', clearWishlist);
router.post('/from-cart/:productId', moveFromCartValidation, moveFromCartToWishlist);
router.post('/to-cart/:productId', moveToCartValidation, moveToCart);
router.post('/cleanup', cleanupWishlist);
router.put('/settings', wishlistSettingsValidation, updateWishlistSettings);

export default router;
