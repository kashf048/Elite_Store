import Coupon from '../models/Coupon.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// ==================== READ OPERATIONS ====================

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private (Admin only)
export const getCoupons = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    type,
    isActive,
    valid,
    search
  } = req.query;

  // Build query
  let query = {};

  if (type) {
    query.type = type;
  }

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (valid === 'true') {
    const now = new Date();
    query.validFrom = { $lte: now };
    query.validUntil = { $gte: now };
    query.$or = [
      { usageLimit: null },
      { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
    ];
  }

  if (search) {
    query.$or = [
      { code: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  // Build sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const coupons = await Coupon.find(query)
    .populate('applicableProducts', 'name')
    .populate('applicableCategories', 'name')
    .populate('excludedProducts', 'name')
    .populate('excludedCategories', 'name')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Coupon.countDocuments(query);

  res.json({
    success: true,
    count: coupons.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: coupons
  });
});

// @desc    Get single coupon
// @route   GET /api/coupons/:id
// @access  Private (Admin only)
export const getCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id)
    .populate('applicableProducts', 'name price')
    .populate('applicableCategories', 'name')
    .populate('excludedProducts', 'name price')
    .populate('excludedCategories', 'name');

  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  res.json({
    success: true,
    data: coupon
  });
});

// @desc    Get coupon by code
// @route   GET /api/coupons/code/:code
// @access  Public
export const getCouponByCode = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByCode(req.params.code)
    .populate('applicableProducts', 'name price')
    .populate('applicableCategories', 'name');

  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  if (!coupon.isValid) {
    throw new AppError('Coupon is not valid', 400);
  }

  res.json({
    success: true,
    data: coupon
  });
});

// @desc    Get valid coupons
// @route   GET /api/coupons/valid
// @access  Public
export const getValidCoupons = asyncHandler(async (req, res) => {
  const { type, minimumAmount } = req.query;

  let query = {};
  if (type) {
    query.type = type;
  }

  if (minimumAmount) {
    query.minimumAmount = { $lte: parseFloat(minimumAmount) };
  }

  const coupons = await Coupon.findValidCoupons()
    .find(query)
    .populate('applicableProducts', 'name price')
    .populate('applicableCategories', 'name');

  res.json({
    success: true,
    count: coupons.length,
    data: coupons
  });
});

// @desc    Get coupon statistics
// @route   GET /api/coupons/stats
// @access  Private (Admin only)
export const getCouponStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const stats = await Coupon.getCouponStats(startDate, endDate);

  const usageStats = await Coupon.aggregate([
    {
      $group: {
        _id: null,
        totalUsage: { $sum: '$usedCount' },
        averageUsage: { $avg: '$usedCount' },
        mostUsedCoupon: { $max: '$usedCount' }
      }
    }
  ]);

  const monthlyStats = await Coupon.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 },
        totalUsage: { $sum: '$usedCount' }
      }
    },
    {
      $sort: { '_id.year': -1, '_id.month': -1 }
    },
    {
      $limit: 12
    }
  ]);

  res.json({
    success: true,
    data: {
      overview: stats,
      usage: usageStats[0] || {
        totalUsage: 0,
        averageUsage: 0,
        mostUsedCoupon: 0
      },
      monthlyStats
    }
  });
});

// ==================== CREATE OPERATIONS ====================

// @desc    Create new coupon
// @route   POST /api/coupons
// @access  Private (Admin only)
export const createCoupon = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Check if coupon code already exists
  const existingCoupon = await Coupon.findOne({ code: req.body.code.toUpperCase() });
  if (existingCoupon) {
    throw new AppError('Coupon code already exists', 400);
  }

  // Verify products exist if specified
  if (req.body.applicableProducts && req.body.applicableProducts.length > 0) {
    const products = await Product.find({ _id: { $in: req.body.applicableProducts } });
    if (products.length !== req.body.applicableProducts.length) {
      throw new AppError('One or more applicable products not found', 404);
    }
  }

  if (req.body.excludedProducts && req.body.excludedProducts.length > 0) {
    const products = await Product.find({ _id: { $in: req.body.excludedProducts } });
    if (products.length !== req.body.excludedProducts.length) {
      throw new AppError('One or more excluded products not found', 404);
    }
  }

  // Verify categories exist if specified
  if (req.body.applicableCategories && req.body.applicableCategories.length > 0) {
    const categories = await Category.find({ _id: { $in: req.body.applicableCategories } });
    if (categories.length !== req.body.applicableCategories.length) {
      throw new AppError('One or more applicable categories not found', 404);
    }
  }

  if (req.body.excludedCategories && req.body.excludedCategories.length > 0) {
    const categories = await Category.find({ _id: { $in: req.body.excludedCategories } });
    if (categories.length !== req.body.excludedCategories.length) {
      throw new AppError('One or more excluded categories not found', 404);
    }
  }

  const coupon = await Coupon.create(req.body);

  const populatedCoupon = await Coupon.findById(coupon._id)
    .populate('applicableProducts', 'name')
    .populate('applicableCategories', 'name')
    .populate('excludedProducts', 'name')
    .populate('excludedCategories', 'name');

  res.status(201).json({
    success: true,
    message: 'Coupon created successfully',
    data: populatedCoupon
  });
});

// ==================== UPDATE OPERATIONS ====================

// @desc    Update coupon
// @route   PUT /api/coupons/:id
// @access  Private (Admin only)
export const updateCoupon = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  // Check if coupon code is being changed and if it already exists
  if (req.body.code && req.body.code.toUpperCase() !== coupon.code) {
    const existingCoupon = await Coupon.findOne({ code: req.body.code.toUpperCase() });
    if (existingCoupon) {
      throw new AppError('Coupon code already exists', 400);
    }
  }

  // Verify products exist if specified
  if (req.body.applicableProducts && req.body.applicableProducts.length > 0) {
    const products = await Product.find({ _id: { $in: req.body.applicableProducts } });
    if (products.length !== req.body.applicableProducts.length) {
      throw new AppError('One or more applicable products not found', 404);
    }
  }

  if (req.body.excludedProducts && req.body.excludedProducts.length > 0) {
    const products = await Product.find({ _id: { $in: req.body.excludedProducts } });
    if (products.length !== req.body.excludedProducts.length) {
      throw new AppError('One or more excluded products not found', 404);
    }
  }

  // Verify categories exist if specified
  if (req.body.applicableCategories && req.body.applicableCategories.length > 0) {
    const categories = await Category.find({ _id: { $in: req.body.applicableCategories } });
    if (categories.length !== req.body.applicableCategories.length) {
      throw new AppError('One or more applicable categories not found', 404);
    }
  }

  if (req.body.excludedCategories && req.body.excludedCategories.length > 0) {
    const categories = await Category.find({ _id: { $in: req.body.excludedCategories } });
    if (categories.length !== req.body.excludedCategories.length) {
      throw new AppError('One or more excluded categories not found', 404);
    }
  }

  const updatedCoupon = await Coupon.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate('applicableProducts', 'name')
    .populate('applicableCategories', 'name')
    .populate('excludedProducts', 'name')
    .populate('excludedCategories', 'name');

  res.json({
    success: true,
    message: 'Coupon updated successfully',
    data: updatedCoupon
  });
});

// @desc    Update coupon status
// @route   PATCH /api/coupons/:id/status
// @access  Private (Admin only)
export const updateCouponStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean', 400);
  }

  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  coupon.isActive = isActive;
  await coupon.save();

  res.json({
    success: true,
    message: `Coupon ${isActive ? 'activated' : 'deactivated'} successfully`,
    data: coupon
  });
});

// @desc    Increment coupon usage
// @route   PATCH /api/coupons/:id/increment-usage
// @access  Private
export const incrementCouponUsage = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  if (!coupon.isValid) {
    throw new AppError('Coupon is not valid', 400);
  }

  await coupon.incrementUsage();

  res.json({
    success: true,
    message: 'Coupon usage incremented successfully',
    data: {
      _id: coupon._id,
      code: coupon.code,
      usedCount: coupon.usedCount,
      remainingUses: coupon.remainingUses
    }
  });
});

// ==================== DELETE OPERATIONS ====================

// @desc    Delete coupon
// @route   DELETE /api/coupons/:id
// @access  Private (Admin only)
export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  await Coupon.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Coupon deleted successfully'
  });
});

// ==================== BULK OPERATIONS ====================

// @desc    Bulk update coupons
// @route   PATCH /api/coupons/bulk
// @access  Private (Admin only)
export const bulkUpdateCoupons = asyncHandler(async (req, res) => {
  const { couponIds, updateData } = req.body;

  if (!couponIds || !Array.isArray(couponIds) || couponIds.length === 0) {
    throw new AppError('Coupon IDs array is required', 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw new AppError('Update data is required', 400);
  }

  const result = await Coupon.updateMany(
    { _id: { $in: couponIds } },
    updateData,
    { runValidators: true }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} coupons updated successfully`,
    data: {
      matched: result.matchedCount,
      modified: result.modifiedCount
    }
  });
});

// @desc    Bulk delete coupons
// @route   DELETE /api/coupons/bulk
// @access  Private (Admin only)
export const bulkDeleteCoupons = asyncHandler(async (req, res) => {
  const { couponIds } = req.body;

  if (!couponIds || !Array.isArray(couponIds) || couponIds.length === 0) {
    throw new AppError('Coupon IDs array is required', 400);
  }

  const result = await Coupon.deleteMany({ _id: { $in: couponIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} coupons deleted successfully`,
    data: {
      deleted: result.deletedCount
    }
  });
});

// ==================== SPECIAL OPERATIONS ====================

// @desc    Validate coupon
// @route   POST /api/coupons/validate
// @access  Public
export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal, productIds = [] } = req.body;

  if (!code) {
    throw new AppError('Coupon code is required', 400);
  }

  const coupon = await Coupon.findByCode(code);
  if (!coupon) {
    throw new AppError('Invalid coupon code', 404);
  }

  if (!coupon.isValid) {
    throw new AppError('Coupon is not valid', 400);
  }

  // Check if coupon applies to the products
  let applicable = true;
  if (productIds.length > 0) {
    applicable = productIds.every(productId => 
      coupon.isApplicableToProduct(productId)
    );
  }

  if (!applicable) {
    throw new AppError('Coupon does not apply to selected products', 400);
  }

  // Calculate discount
  const discount = coupon.calculateDiscount(subtotal, productIds);

  res.json({
    success: true,
    message: 'Coupon is valid',
    data: {
      coupon: {
        _id: coupon._id,
        code: coupon.code,
        name: coupon.name,
        type: coupon.type,
        value: coupon.value,
        description: coupon.description
      },
      discount,
      finalAmount: subtotal - discount
    }
  });
});

// @desc    Get coupon usage history
// @route   GET /api/coupons/:id/usage-history
// @access  Private (Admin only)
export const getCouponUsageHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    throw new AppError('Coupon not found', 404);
  }

  // This would typically come from an Order model that tracks coupon usage
  // For now, we'll return basic usage information
  res.json({
    success: true,
    data: {
      coupon: {
        _id: coupon._id,
        code: coupon.code,
        name: coupon.name,
        usedCount: coupon.usedCount,
        usageLimit: coupon.usageLimit,
        remainingUses: coupon.remainingUses
      },
      message: 'Usage history would be implemented with order tracking'
    }
  });
});

