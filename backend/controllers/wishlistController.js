import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// @desc    Get user's wishlist
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  res.json({
    success: true,
    data: wishlist
  });
});

// @desc    Add item to wishlist
// @route   POST /api/wishlist/items
// @access  Private
export const addToWishlist = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { productId, notes = '' } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  if (product.status !== 'active') {
    throw new AppError('Product is not available', 400);
  }

  // Get or create wishlist
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  // Add item to wishlist
  await wishlist.addItem(productId, notes);

  res.status(201).json({
    success: true,
    message: 'Item added to wishlist successfully',
    data: wishlist
  });
});

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/items/:productId
// @access  Private
export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  // Get wishlist
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  // Remove item from wishlist
  await wishlist.removeItem(productId);

  res.json({
    success: true,
    message: 'Item removed from wishlist successfully',
    data: wishlist
  });
});

// @desc    Update wishlist item notes
// @route   PUT /api/wishlist/items/:productId
// @access  Private
export const updateWishlistItem = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { productId } = req.params;
  const { notes } = req.body;

  // Get wishlist
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  // Update item notes
  await wishlist.updateItemNotes(productId, notes);

  res.json({
    success: true,
    message: 'Wishlist item updated successfully',
    data: wishlist
  });
});

// @desc    Clear wishlist
// @route   DELETE /api/wishlist
// @access  Private
export const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  await wishlist.clearWishlist();

  res.json({
    success: true,
    message: 'Wishlist cleared successfully',
    data: wishlist
  });
});

// @desc    Move item from cart to wishlist
// @route   POST /api/wishlist/from-cart/:productId
// @access  Private
export const moveFromCartToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { notes = '' } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // Get cart
  const Cart = (await import('../models/Cart.js')).default;
  const cart = await Cart.findOrCreateCart(req.user._id);

  // Check if item is in cart
  if (!cart.isInCart(productId)) {
    throw new AppError('Product is not in your cart', 400);
  }

  // Get wishlist
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  // Add to wishlist
  await wishlist.addItem(productId, notes);

  // Remove from cart
  await cart.removeItem(productId);

  res.json({
    success: true,
    message: 'Item moved from cart to wishlist successfully',
    data: {
      cart,
      wishlist
    }
  });
});

// @desc    Move item from wishlist to cart
// @route   POST /api/wishlist/to-cart/:productId
// @access  Private
export const moveToCart = asyncHandler(async (req, res) => {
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
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  // Check if item is in wishlist
  if (!wishlist.isInWishlist(productId)) {
    throw new AppError('Product is not in your wishlist', 400);
  }

  // Move to cart
  const cart = await wishlist.moveToCart(productId);

  res.json({
    success: true,
    message: 'Item moved to cart successfully',
    data: {
      cart,
      wishlist
    }
  });
});

// @desc    Validate wishlist
// @route   GET /api/wishlist/validate
// @access  Private
export const validateWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  const validationErrors = await wishlist.validateWishlist();

  if (validationErrors.length > 0) {
    return res.json({
      success: false,
      message: 'Wishlist validation failed',
      errors: validationErrors
    });
  }

  res.json({
    success: true,
    message: 'Wishlist is valid',
    data: wishlist
  });
});

// @desc    Clean up invalid wishlist items
// @route   POST /api/wishlist/cleanup
// @access  Private
export const cleanupWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  await wishlist.cleanupInvalidItems();

  res.json({
    success: true,
    message: 'Wishlist cleaned up successfully',
    data: wishlist
  });
});

// @desc    Get wishlist with product details
// @route   GET /api/wishlist/details
// @access  Private
export const getWishlistWithDetails = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  await wishlist.getWishlistWithProducts();

  res.json({
    success: true,
    data: wishlist
  });
});

// @desc    Update wishlist settings
// @route   PUT /api/wishlist/settings
// @access  Private
export const updateWishlistSettings = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { name, isPublic } = req.body;

  const wishlist = await Wishlist.findOrCreateWishlist(req.user._id);

  if (name) wishlist.name = name;
  if (isPublic !== undefined) wishlist.isPublic = isPublic;

  await wishlist.save();

  res.json({
    success: true,
    message: 'Wishlist settings updated successfully',
    data: wishlist
  });
});

// @desc    Get public wishlists
// @route   GET /api/wishlist/public
// @access  Public
export const getPublicWishlists = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sortBy = 'lastUpdated', sortOrder = 'desc' } = req.query;

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sortBy,
    sortOrder
  };

  const wishlists = await Wishlist.getPublicWishlists(options);

  res.json({
    success: true,
    count: wishlists.length,
    data: wishlists
  });
});

// @desc    Get wishlist statistics
// @route   GET /api/wishlist/stats
// @access  Private (Admin)
export const getWishlistStats = asyncHandler(async (req, res) => {
  const stats = await Wishlist.getWishlistStats();

  res.json({
    success: true,
    data: stats
  });
});

// @desc    Get most wished products
// @route   GET /api/wishlist/most-wished
// @access  Public
export const getMostWishedProducts = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const products = await Wishlist.getMostWishedProducts(parseInt(limit));

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});
