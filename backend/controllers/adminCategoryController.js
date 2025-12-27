import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// @desc    Get all categories (Admin)
// @route   GET /api/admin/categories
// @access  Private (Admin)
export const getAdminCategories = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    isActive,
    search
  } = req.query;

  // Build query
  let query = {};

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (search) {
    query.$or = [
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
  const categories = await Category.find(query)
    .populate('parent', 'name slug')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Category.countDocuments(query);

  res.json({
    success: true,
    count: categories.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: categories
  });
});

// @desc    Create new category
// @route   POST /api/admin/categories
// @access  Private (Admin)
export const createCategory = asyncHandler(async (req, res) => {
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
    icon,
    image,
    parent,
    isActive,
    sortOrder,
    seo
  } = req.body;

  // Check if parent category exists
  if (parent) {
    const parentCategory = await Category.findById(parent);
    if (!parentCategory) {
      throw new AppError('Parent category not found', 404);
    }
  }

  // Check if category name already exists
  const existingCategory = await Category.findOne({ name });
  if (existingCategory) {
    throw new AppError('Category with this name already exists', 400);
  }

  // Create category
  const category = await Category.create({
    name,
    description,
    icon,
    image,
    parent,
    isActive: isActive !== undefined ? isActive : true,
    sortOrder: sortOrder || 0,
    seo
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category
  });
});

// @desc    Get single category (Admin)
// @route   GET /api/admin/categories/:id
// @access  Private (Admin)
export const getAdminCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id)
    .populate('parent', 'name slug')
    .populate('children', 'name slug');

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  res.json({
    success: true,
    data: category
  });
});

// @desc    Update category
// @route   PUT /api/admin/categories/:id
// @access  Private (Admin)
export const updateCategory = asyncHandler(async (req, res) => {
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
    icon,
    image,
    parent,
    isActive,
    sortOrder,
    seo
  } = req.body;

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // Check if parent category exists (if changed)
  if (parent && parent !== category.parent?.toString()) {
    const parentCategory = await Category.findById(parent);
    if (!parentCategory) {
      throw new AppError('Parent category not found', 404);
    }

    // Prevent setting self as parent
    if (parent === req.params.id) {
      throw new AppError('Category cannot be its own parent', 400);
    }
  }

  // Check if category name already exists (if changed)
  if (name && name !== category.name) {
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      throw new AppError('Category with this name already exists', 400);
    }
  }

  // Update category
  const updatedCategory = await Category.findByIdAndUpdate(
    req.params.id,
    {
      name,
      description,
      icon,
      image,
      parent,
      isActive,
      sortOrder,
      seo
    },
    {
      new: true,
      runValidators: true
    }
  ).populate('parent', 'name slug');

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: updatedCategory
  });
});

// @desc    Delete category
// @route   DELETE /api/admin/categories/:id
// @access  Private (Admin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // Check if category has products
  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    throw new AppError(`Cannot delete category with ${productCount} products. Please move or delete products first.`, 400);
  }

  // Check if category has children
  if (category.children && category.children.length > 0) {
    throw new AppError('Cannot delete category with subcategories. Please delete subcategories first.', 400);
  }

  // Delete category
  await Category.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
});

// @desc    Bulk update categories
// @route   PUT /api/admin/categories/bulk
// @access  Private (Admin)
export const bulkUpdateCategories = asyncHandler(async (req, res) => {
  const { categoryIds, updates } = req.body;

  if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
    throw new AppError('Category IDs are required', 400);
  }

  if (!updates || Object.keys(updates).length === 0) {
    throw new AppError('Updates are required', 400);
  }

  const result = await Category.updateMany(
    { _id: { $in: categoryIds } },
    { $set: updates }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} categories updated successfully`,
    data: {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    }
  });
});

// @desc    Bulk delete categories
// @route   DELETE /api/admin/categories/bulk
// @access  Private (Admin)
export const bulkDeleteCategories = asyncHandler(async (req, res) => {
  const { categoryIds } = req.body;

  if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
    throw new AppError('Category IDs are required', 400);
  }

  // Check if any category has products
  const categoriesWithProducts = await Product.aggregate([
    { $match: { category: { $in: categoryIds } } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]);

  if (categoriesWithProducts.length > 0) {
    throw new AppError('Some categories have products and cannot be deleted', 400);
  }

  // Check if any category has children
  const categoriesWithChildren = await Category.find({
    _id: { $in: categoryIds },
    children: { $exists: true, $ne: [] }
  });

  if (categoriesWithChildren.length > 0) {
    throw new AppError('Some categories have subcategories and cannot be deleted', 400);
  }

  // Delete categories
  const result = await Category.deleteMany({ _id: { $in: categoryIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} categories deleted successfully`,
    data: {
      deletedCount: result.deletedCount
    }
  });
});

// @desc    Get category analytics
// @route   GET /api/admin/categories/analytics
// @access  Private (Admin)
export const getCategoryAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const analytics = await Category.aggregate([
    { $match: matchStage },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: 'category',
        as: 'products'
      }
    },
    {
      $group: {
        _id: null,
        totalCategories: { $sum: 1 },
        activeCategories: {
          $sum: { $cond: ['$isActive', 1, 0] }
        },
        categoriesWithProducts: {
          $sum: { $cond: [{ $gt: [{ $size: '$products' }, 0] }, 1, 0] }
        },
        totalProducts: { $sum: { $size: '$products' } },
        averageProductsPerCategory: { $avg: { $size: '$products' } }
      }
    }
  ]);

  const categoryBreakdown = await Category.aggregate([
    { $match: matchStage },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: 'category',
        as: 'products'
      }
    },
    {
      $project: {
        name: 1,
        slug: 1,
        isActive: 1,
        productCount: { $size: '$products' },
        activeProducts: {
          $size: {
            $filter: {
              input: '$products',
              cond: { $eq: ['$$this.status', 'active'] }
            }
          }
        },
        averagePrice: { $avg: '$products.price' },
        totalRevenue: {
          $sum: {
            $map: {
              input: '$products',
              as: 'product',
              in: { $multiply: ['$$product.price', '$$product.stock'] }
            }
          }
        }
      }
    },
    {
      $sort: { productCount: -1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      overview: analytics[0] || {
        totalCategories: 0,
        activeCategories: 0,
        categoriesWithProducts: 0,
        totalProducts: 0,
        averageProductsPerCategory: 0
      },
      categoryBreakdown
    }
  });
});
