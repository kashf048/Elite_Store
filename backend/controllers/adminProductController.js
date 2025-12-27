import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// @desc    Get all products (Admin)
// @route   GET /api/admin/products
// @access  Private (Admin)
export const getAdminProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    category,
    status,
    featured,
    search
  } = req.query;

  // Build query
  let query = {};

  if (category) {
    query.category = category;
  }

  if (status) {
    query.status = status;
  }

  if (featured !== undefined) {
    query.featured = featured === 'true';
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } }
    ];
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

// @desc    Create new product
// @route   POST /api/admin/products
// @access  Private (Admin)
export const createProduct = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const {
    name,
    description,
    price,
    salePrice,
    category,
    subcategory,
    brand,
    sku,
    stock,
    lowStockThreshold,
    weight,
    dimensions,
    colors,
    sizes,
    features,
    specifications,
    tags,
    status,
    featured,
    isNew,
    seo
  } = req.body;

  // Check if category exists
  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new AppError('Category not found', 404);
  }

  // Check if SKU already exists
  if (sku) {
    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      throw new AppError('Product with this SKU already exists', 400);
    }
  }

  // Create product
  const product = await Product.create({
    name,
    description,
    price,
    salePrice,
    category,
    subcategory,
    brand,
    sku,
    stock,
    lowStockThreshold,
    weight,
    dimensions,
    colors,
    sizes,
    features,
    specifications,
    tags,
    status: status || 'active',
    featured: featured || false,
    isNew: isNew || true,
    seo
  });

  // Update category product count
  await Category.findByIdAndUpdate(category, {
    $inc: { productCount: 1 }
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: product
  });
});

// @desc    Get single product (Admin)
// @route   GET /api/admin/products/:id
// @access  Private (Admin)
export const getAdminProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('reviews.user', 'firstName lastName email');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  res.json({
    success: true,
    data: product
  });
});

// @desc    Update product
// @route   PUT /api/admin/products/:id
// @access  Private (Admin)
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

  const {
    name,
    description,
    price,
    salePrice,
    category,
    subcategory,
    brand,
    sku,
    stock,
    lowStockThreshold,
    weight,
    dimensions,
    colors,
    sizes,
    features,
    specifications,
    tags,
    status,
    featured,
    isNew,
    seo
  } = req.body;

  // Check if category exists (if changed)
  if (category && category !== product.category.toString()) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      throw new AppError('Category not found', 404);
    }

    // Update category product counts
    await Category.findByIdAndUpdate(product.category, {
      $inc: { productCount: -1 }
    });
    await Category.findByIdAndUpdate(category, {
      $inc: { productCount: 1 }
    });
  }

  // Check if SKU already exists (if changed)
  if (sku && sku !== product.sku) {
    const existingProduct = await Product.findOne({ sku });
    if (existingProduct) {
      throw new AppError('Product with this SKU already exists', 400);
    }
  }

  // Update product
  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    {
      name,
      description,
      price,
      salePrice,
      category,
      subcategory,
      brand,
      sku,
      stock,
      lowStockThreshold,
      weight,
      dimensions,
      colors,
      sizes,
      features,
      specifications,
      tags,
      status,
      featured,
      isNew,
      seo
    },
    {
      new: true,
      runValidators: true
    }
  ).populate('category', 'name slug');

  res.json({
    success: true,
    message: 'Product updated successfully',
    data: updatedProduct
  });
});

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private (Admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  // Update category product count
  await Category.findByIdAndUpdate(product.category, {
    $inc: { productCount: -1 }
  });

  // Delete product
  await Product.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Product deleted successfully'
  });
});

// @desc    Bulk update products
// @route   PATCH /api/admin/products/bulk
// @access  Private (Admin)
export const bulkUpdateProducts = asyncHandler(async (req, res) => {
  const { productIds, updates } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    throw new AppError('Product IDs are required', 400);
  }

  if (!updates || Object.keys(updates).length === 0) {
    throw new AppError('Updates are required', 400);
  }

  const result = await Product.updateMany(
    { _id: { $in: productIds } },
    { $set: updates }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} products updated successfully`,
    data: {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    }
  });
});

// @desc    Bulk delete products
// @route   DELETE /api/admin/products/bulk
// @access  Private (Admin)
export const bulkDeleteProducts = asyncHandler(async (req, res) => {
  const { productIds } = req.body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    throw new AppError('Product IDs are required', 400);
  }

  // Get products to update category counts
  const products = await Product.find({ _id: { $in: productIds } });
  
  // Update category product counts
  const categoryUpdates = {};
  products.forEach(product => {
    const categoryId = product.category.toString();
    categoryUpdates[categoryId] = (categoryUpdates[categoryId] || 0) + 1;
  });

  for (const [categoryId, count] of Object.entries(categoryUpdates)) {
    await Category.findByIdAndUpdate(categoryId, {
      $inc: { productCount: -count }
    });
  }

  // Delete products
  const result = await Product.deleteMany({ _id: { $in: productIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} products deleted successfully`,
    data: {
      deletedCount: result.deletedCount
    }
  });
});

// @desc    Update product stock
// @route   PUT /api/admin/products/:id/stock
// @access  Private (Admin)
export const updateProductStock = asyncHandler(async (req, res) => {
  const { stock, operation = 'set' } = req.body;

  if (stock === undefined || stock < 0) {
    throw new AppError('Valid stock value is required', 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  let newStock;
  if (operation === 'set') {
    newStock = stock;
  } else if (operation === 'add') {
    newStock = product.stock + stock;
  } else if (operation === 'subtract') {
    newStock = product.stock - stock;
  } else {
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
    data: {
      productId: product._id,
      oldStock: product.stock - (operation === 'add' ? stock : operation === 'subtract' ? -stock : 0),
      newStock: product.stock
    }
  });
});

// @desc    Get low stock products
// @route   GET /api/admin/products/low-stock
// @access  Private (Admin)
export const getLowStockProducts = asyncHandler(async (req, res) => {
  const { limit = 50 } = req.query;

  const products = await Product.find({
    $expr: {
      $lte: ['$stock', '$lowStockThreshold']
    }
  })
    .populate('category', 'name slug')
    .sort({ stock: 1 })
    .limit(parseInt(limit));

  res.json({
    success: true,
    count: products.length,
    data: products
  });
});

// @desc    Get product analytics
// @route   GET /api/admin/products/analytics
// @access  Private (Admin)
export const getProductAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const analytics = await Product.aggregate([
    { $match: matchStage },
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
        newProducts: {
          $sum: { $cond: ['$isNew', 1, 0] }
        },
        averagePrice: { $avg: '$price' },
        averageRating: { $avg: '$rating.average' },
        totalReviews: { $sum: '$rating.count' },
        totalStock: { $sum: '$stock' }
      }
    }
  ]);

  const categoryAnalytics = await Product.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        averagePrice: { $avg: '$price' },
        totalStock: { $sum: '$stock' }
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
        count: 1,
        averagePrice: 1,
        totalStock: 1
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      overview: analytics[0] || {
        totalProducts: 0,
        activeProducts: 0,
        featuredProducts: 0,
        productsOnSale: 0,
        newProducts: 0,
        averagePrice: 0,
        averageRating: 0,
        totalReviews: 0,
        totalStock: 0
      },
      categoryBreakdown: categoryAnalytics
    }
  });
});
