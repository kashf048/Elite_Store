import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOrCreateCart(req.user._id);

  res.json({
    success: true,
    data: cart
  });
});

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
export const addToCart = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { productId, quantity = 1, selectedSize = null, selectedColor = null } = req.body;

  // Check if product exists and is active
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.status !== 'active') {
    throw new AppError('Product is not available', 400);
  }

  if (product.stock < quantity) {
    throw new AppError(`Only ${product.stock} items available in stock`, 400);
  }

  // Get or create cart
  const cart = await Cart.findOrCreateCart(req.user._id);

  // Add item to cart
  await cart.addItem(productId, quantity, selectedSize, selectedColor, product.currentPrice);

  res.status(201).json({
    success: true,
    message: 'Item added to cart successfully',
    data: cart
  });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:productId
// @access  Private
export const updateCartItem = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { productId } = req.params;
  const { quantity, selectedSize = null, selectedColor = null } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.status !== 'active') {
    throw new AppError('Product is not available', 400);
  }

  if (product.stock < quantity) {
    throw new AppError(`Only ${product.stock} items available in stock`, 400);
  }

  // Get cart
  const cart = await Cart.findOrCreateCart(req.user._id);

  // Update item quantity
  await cart.updateItemQuantity(productId, quantity, selectedSize, selectedColor);

  res.json({
    success: true,
    message: 'Cart item updated successfully',
    data: cart
  });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:productId
// @access  Private
export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { selectedSize = null, selectedColor = null } = req.query;

  // Get cart
  const cart = await Cart.findOrCreateCart(req.user._id);

  // Remove item from cart
  await cart.removeItem(productId, selectedSize, selectedColor);

  res.json({
    success: true,
    message: 'Item removed from cart successfully',
    data: cart
  });
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOrCreateCart(req.user._id);

  await cart.clearCart();

  res.json({
    success: true,
    message: 'Cart cleared successfully',
    data: cart
  });
});

// @desc    Apply coupon to cart
// @route   POST /api/cart/coupon
// @access  Private
export const applyCoupon = asyncHandler(async (req, res) => {
  const { couponCode, discount, discountType = 'percentage' } = req.body;

  if (!couponCode || !discount) {
    throw new AppError('Coupon code and discount are required', 400);
  }

  if (discountType !== 'percentage' && discountType !== 'fixed') {
    throw new AppError('Discount type must be percentage or fixed', 400);
  }

  if (discountType === 'percentage' && (discount < 0 || discount > 100)) {
    throw new AppError('Percentage discount must be between 0 and 100', 400);
  }

  if (discountType === 'fixed' && discount < 0) {
    throw new AppError('Fixed discount must be positive', 400);
  }

  const cart = await Cart.findOrCreateCart(req.user._id);

  if (cart.items.length === 0) {
    throw new AppError('Cart is empty', 400);
  }

  // Apply coupon
  await cart.applyCoupon(couponCode, discount, discountType);

  res.json({
    success: true,
    message: 'Coupon applied successfully',
    data: cart
  });
});

// @desc    Remove coupon from cart
// @route   DELETE /api/cart/coupon
// @access  Private
export const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await Cart.findOrCreateCart(req.user._id);

  await cart.removeCoupon();

  res.json({
    success: true,
    message: 'Coupon removed successfully',
    data: cart
  });
});

// @desc    Validate cart
// @route   GET /api/cart/validate
// @access  Private
export const validateCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOrCreateCart(req.user._id);

  const validationErrors = await cart.validateCart();

  if (validationErrors.length > 0) {
    return res.json({
      success: false,
      message: 'Cart validation failed',
      errors: validationErrors
    });
  }

  res.json({
    success: true,
    message: 'Cart is valid',
    data: cart
  });
});

// @desc    Sync cart with product data
// @route   POST /api/cart/sync
// @access  Private
export const syncCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOrCreateCart(req.user._id);

  await cart.syncWithProducts();

  res.json({
    success: true,
    message: 'Cart synced with product data',
    data: cart
  });
});

// @desc    Get cart summary
// @route   GET /api/cart/summary
// @access  Private
export const getCartSummary = asyncHandler(async (req, res) => {
  const summary = await Cart.getCartSummary(req.user._id);

  res.json({
    success: true,
    data: summary
  });
});

// @desc    Move item from wishlist to cart
// @route   POST /api/cart/from-wishlist/:productId
// @access  Private
export const moveFromWishlistToCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity = 1, selectedSize = null, selectedColor = null } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.status !== 'active') {
    throw new AppError('Product is not available', 400);
  }

  if (product.stock < quantity) {
    throw new AppError(`Only ${product.stock} items available in stock`, 400);
  }

  // Get wishlist
  const Wishlist = (await import('../models/Wishlist.js')).default;
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  // Check if item is in wishlist
  if (!wishlist.isInWishlist(productId)) {
    throw new AppError('Product is not in your wishlist', 400);
  }

  // Get cart
  const cart = await Cart.findOrCreateCart(req.user._id);

  // Add to cart
  await cart.addItem(productId, quantity, selectedSize, selectedColor, product.currentPrice);

  // Remove from wishlist
  await wishlist.removeItem(productId);

  res.json({
    success: true,
    message: 'Item moved from wishlist to cart successfully',
    data: {
      cart,
      wishlist
    }
  });
});
