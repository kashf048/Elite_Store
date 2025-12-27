import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// ==================== READ OPERATIONS ====================

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    category,
    minPrice,
    maxPrice,
    rating,
    featured,
    onSale,
    new: isNew,
    search
  } = req.query;

  // Build query
  let query = { status: 'active' };

  if (category) {
    query.category = category;
  }

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = parseFloat(minPrice);
    if (maxPrice) query.price.$lte = parseFloat(maxPrice);
  }

  if (rating) {
    query['rating.average'] = { $gte: parseFloat(rating) };
  }

  if (featured === 'true') {
    query.featured = true;
  }

  if (onSale === 'true') {
    query.isOnSale = true;
  }

  if (isNew === 'true') {
    query.isNew = true;
  }

  if (search) {
    query.$text = { $search: search };
  }

  // Build sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const products = await Product.find(query)
    .populate('category', 'name slug')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Product.countDocuments(query);

  res.json({
    success: true,
    count: products.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: products
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('reviews.user', 'firstName lastName avatar');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.json({
    success: true,
    data: product
  });
});

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate('category', 'name slug')
    .populate('reviews.user', 'firstName lastName avatar');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.json({
    success: true,
    data: product
  });
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const products = await Product.findFeatured(parseInt(limit));

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get products on sale
// @route   GET /api/products/sale
// @access  Public
export const getProductsOnSale = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const products = await Product.findOnSale(parseInt(limit));

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get new products
// @route   GET /api/products/new
// @access  Public
export const getNewProducts = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const products = await Product.findNew(parseInt(limit));

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
export const searchProducts = asyncHandler(async (req, res) => {
  const {
    q: query,
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    category,
    minPrice,
    maxPrice,
    rating
  } = req.query;

  if (!query) {
    throw new AppError('Search query is required', 400);
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sortBy,
    sortOrder,
    category,
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    rating: rating ? parseFloat(rating) : undefined
  };

  const products = await Product.searchProducts(query, options);

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
export const getRelatedProducts = asyncHandler(async (req, res) => {
  const { limit = 4 } = req.query;

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    status: 'active'
  })
    .populate('category', 'name slug')
    .limit(parseInt(limit));

  res.json({
    success: true,
    count: relatedProducts.length,
    data: relatedProducts
  });
});

// @desc    Get product reviews
// @route   GET /api/products/:id/reviews
// @access  Public
export const getProductReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, rating } = req.query;

  const product = await Product.findById(req.params.id)
    .populate({
      path: 'reviews.user',
      select: 'firstName lastName avatar'
    });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  let reviews = product.reviews;

  // Filter by rating if provided
  if (rating) {
    reviews = reviews.filter(review => review.rating === parseInt(rating));
  }

  // Sort by date (newest first)
  reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const paginatedReviews = reviews.slice(skip, skip + parseInt(limit));

  res.json({
    success: true,
    count: paginatedReviews.length,
    total: reviews.length,
    page: parseInt(page),
    pages: Math.ceil(reviews.length / parseInt(limit)),
    data: paginatedReviews
  });
});

// @desc    Get product statistics
// @route   GET /api/products/stats
// @access  Private (Admin only)
export const getProductStats = asyncHandler(async (req, res) => {
  const stats = await Product.aggregate([
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        activeProducts: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        featuredProducts: {
          $sum: { $cond: ['$featured', 1, 0] }
        },
        productsOnSale: {
          $sum: { $cond: ['$isOnSale', 1, 0] }
        },
        averageRating: { $avg: '$rating.average' },
        totalReviews: { $sum: '$rating.count' }
      }
    }
  ]);

  const categoryStats = await Product.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    {
      $unwind: '$category'
    },
    {
      $project: {
        category: '$category.name',
        count: 1
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      overview: stats[0] || {
        totalProducts: 0,
        activeProducts: 0,
        featuredProducts: 0,
        productsOnSale: 0,
        averageRating: 0,
        totalReviews: 0
      },
      categoryBreakdown: categoryStats
    }
  });
});

// ==================== CREATE OPERATIONS ====================

// @desc    Create new product
// @route   POST /api/products
// @access  Private (Admin only)
export const createProduct = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Verify category exists
  const category = await Category.findById(req.body.category);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const product = await Product.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// @desc    Add product review
// @route   POST /api/products/:id/reviews
// @access  Private
export const addProductReview = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { rating, title, comment } = req.body;

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // Check if user already reviewed this product
  const existingReview = product.reviews.find(
    review => review.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    throw new AppError('You have already reviewed this product', 400);
  }

  // Add review
  product.reviews.push({
    user: req.user._id,
    rating,
    title,
    comment
  });

  // Update rating
  await product.updateRating();

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    data: product
  });
});

// ==================== UPDATE OPERATIONS ====================

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Admin only)
export const updateProduct = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // Verify category exists if being updated
  if (req.body.category) {
    const category = await Category.findById(req.body.category);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  ).populate('category', 'name slug');

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct
  });
});

// @desc    Update product stock
// @route   PATCH /api/products/:id/stock
// @access  Private (Admin only)
export const updateProductStock = asyncHandler(async (req, res) => {
  const { quantity, operation = 'set' } = req.body;

  if (typeof quantity !== 'number' || quantity < 0) {
    throw new AppError('Invalid quantity', 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  let newStock;
  switch (operation) {
    case 'set':
      newStock = quantity;
      break;
    case 'add':
      newStock = product.stock + quantity;
      break;
    case 'subtract':
      newStock = product.stock - quantity;
      break;
    default:
      throw new AppError('Invalid operation. Use: set, add, or subtract', 400);
  }

  if (newStock < 0) {
    throw new AppError('Stock cannot be negative', 400);
  }

  product.stock = newStock;
  await product.save();

  res.json({
    success: true,
    message: 'Product stock updated successfully',
    data: product
  });
});

// @desc    Update product review
// @route   PUT /api/products/:id/reviews/:reviewId
// @access  Private
export const updateProductReview = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { rating, title, comment } = req.body;

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const review = product.reviews.id(req.params.reviewId);
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  // Check if user owns the review
  if (review.user.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to update this review', 403);
  }

  // Update review
  review.rating = rating;
  review.title = title;
  review.comment = comment;

  // Update rating
  await product.updateRating();

  res.json({
    success: true,
    message: 'Review updated successfully',
    data: product
  });
});

// ==================== DELETE OPERATIONS ====================

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin only)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  await Product.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Product deleted successfully'
  });
});

// @desc    Delete product review
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private
export const deleteProductReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const review = product.reviews.id(req.params.reviewId);
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  // Check if user owns the review or is admin
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to delete this review', 403);
  }

  // Remove review
  review.remove();

  // Update rating
  await product.updateRating();

  res.json({
    success: true,
    message: 'Review deleted successfully',
    data: product
  });
});

// ==================== BULK OPERATIONS ====================

// @desc    Bulk update products
// @route   PATCH /api/products/bulk
// @access  Private (Admin only)
export const bulkUpdateProducts = asyncHandler(async (req, res) => {
  const { productIds, updateData } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    throw new AppError('Product IDs array is required', 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw new AppError('Update data is required', 400);
  }

  const result = await Product.updateMany(
    { _id: { $in: productIds } },
    updateData,
    { runValidators: true }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} products updated successfully`,
    data: {
      matched: result.matchedCount,
      modified: result.modifiedCount
    }
  });
});

// @desc    Bulk delete products
// @route   DELETE /api/products/bulk
// @access  Private (Admin only)
export const bulkDeleteProducts = asyncHandler(async (req, res) => {
  const { productIds } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    throw new AppError('Product IDs array is required', 400);
  }

  const result = await Product.deleteMany({ _id: { $in: productIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} products deleted successfully`,
    data: {
      deleted: result.deletedCount
    }
  });
});