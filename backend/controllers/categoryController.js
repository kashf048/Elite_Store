import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// ==================== READ OPERATIONS ====================

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = asyncHandler(async (req, res) => {
  const { includeInactive = false } = req.query;

  let query = {};
  if (!includeInactive) {
    query.isActive = true;
  }

  const categories = await Category.find(query)
    .sort({ sortOrder: 1, name: 1 });

  res.json({
    success: true,
    count: categories.length,
    data: categories
  });
});

// @desc    Get category tree
// @route   GET /api/categories/tree
// @access  Public
export const getCategoryTree = asyncHandler(async (req, res) => {
  const tree = await Category.getCategoryTree();

  res.json({
    success: true,
    data: tree
  });
});

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
export const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  res.json({
    success: true,
    data: category
  });
});

// @desc    Get category by slug
// @route   GET /api/categories/slug/:slug
// @access  Public
export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findBySlug(req.params.slug);

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  res.json({
    success: true,
    data: category
  });
});

// @desc    Get category products
// @route   GET /api/categories/:id/products
// @access  Public
export const getCategoryProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    minPrice,
    maxPrice,
    rating,
    featured,
    onSale,
    new: isNew
  } = req.query;

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // Build query
  let query = { 
    category: category._id,
    status: 'active'
  };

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
    data: {
      category,
      products
    }
  });
});

// @desc    Get category statistics
// @route   GET /api/categories/stats
// @access  Public
export const getCategoryStats = asyncHandler(async (req, res) => {
  const stats = await Category.aggregate([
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
    data: stats
  });
});

// ==================== CREATE OPERATIONS ====================

// @desc    Create new category
// @route   POST /api/categories
// @access  Private (Admin only)
export const createCategory = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Verify parent category exists if provided
  if (req.body.parent) {
    const parentCategory = await Category.findById(req.body.parent);
    if (!parentCategory) {
      throw new AppError('Parent category not found', 404);
    }
  }

  const category = await Category.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category
  });
});

// ==================== UPDATE OPERATIONS ====================

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (Admin only)
export const updateCategory = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // Verify parent category exists if being updated
  if (req.body.parent) {
    const parentCategory = await Category.findById(req.body.parent);
    if (!parentCategory) {
      throw new AppError('Parent category not found', 404);
    }
    
    // Prevent setting self as parent
    if (req.body.parent === req.params.id) {
      throw new AppError('Category cannot be its own parent', 400);
    }
  }

  const updatedCategory = await Category.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: updatedCategory
  });
});

// @desc    Update category status
// @route   PATCH /api/categories/:id/status
// @access  Private (Admin only)
export const updateCategoryStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean', 400);
  }

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  category.isActive = isActive;
  await category.save();

  res.json({
    success: true,
    message: `Category ${isActive ? 'activated' : 'deactivated'} successfully`,
    data: category
  });
});

// @desc    Update category sort order
// @route   PATCH /api/categories/:id/sort-order
// @access  Private (Admin only)
export const updateCategorySortOrder = asyncHandler(async (req, res) => {
  const { sortOrder } = req.body;

  if (typeof sortOrder !== 'number') {
    throw new AppError('sortOrder must be a number', 400);
  }

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  category.sortOrder = sortOrder;
  await category.save();

  res.json({
    success: true,
    message: 'Category sort order updated successfully',
    data: category
  });
});

// ==================== DELETE OPERATIONS ====================

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (Admin only)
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
  const childrenCount = await Category.countDocuments({ parent: category._id });
  if (childrenCount > 0) {
    throw new AppError(`Cannot delete category with ${childrenCount} subcategories. Please move or delete subcategories first.`, 400);
  }

  await Category.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
});

// ==================== BULK OPERATIONS ====================

// @desc    Bulk update categories
// @route   PATCH /api/categories/bulk
// @access  Private (Admin only)
export const bulkUpdateCategories = asyncHandler(async (req, res) => {
  const { categoryIds, updateData } = req.body;

  if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
    throw new AppError('Category IDs array is required', 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw new AppError('Update data is required', 400);
  }

  const result = await Category.updateMany(
    { _id: { $in: categoryIds } },
    updateData,
    { runValidators: true }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} categories updated successfully`,
    data: {
      matched: result.matchedCount,
      modified: result.modifiedCount
    }
  });
});

// @desc    Bulk delete categories
// @route   DELETE /api/categories/bulk
// @access  Private (Admin only)
export const bulkDeleteCategories = asyncHandler(async (req, res) => {
  const { categoryIds } = req.body;

  if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
    throw new AppError('Category IDs array is required', 400);
  }

  // Check for products and children before deletion
  const categoriesWithProducts = await Product.aggregate([
    { $match: { category: { $in: categoryIds } } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]);

  const categoriesWithChildren = await Category.aggregate([
    { $match: { parent: { $in: categoryIds } } },
    { $group: { _id: '$parent', count: { $sum: 1 } } }
  ]);

  if (categoriesWithProducts.length > 0 || categoriesWithChildren.length > 0) {
    throw new AppError('Some categories have products or subcategories. Please handle them first.', 400);
  }

  const result = await Category.deleteMany({ _id: { $in: categoryIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} categories deleted successfully`,
    data: {
      deleted: result.deletedCount
    }
  });
});

// ==================== SPECIAL OPERATIONS ====================

// @desc    Move category to different parent
// @route   PATCH /api/categories/:id/move
// @access  Private (Admin only)
export const moveCategory = asyncHandler(async (req, res) => {
  const { newParentId } = req.body;

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  // If newParentId is provided, verify it exists
  if (newParentId) {
    const newParent = await Category.findById(newParentId);
    if (!newParent) {
      throw new AppError('New parent category not found', 404);
    }
    
    // Prevent moving to self or descendant
    if (newParentId === req.params.id) {
      throw new AppError('Category cannot be moved to itself', 400);
    }
    
    // Check if newParent is a descendant of current category
    const descendants = await category.getDescendants();
    const isDescendant = descendants.some(desc => desc._id.toString() === newParentId);
    if (isDescendant) {
      throw new AppError('Category cannot be moved to its descendant', 400);
    }
  }

  category.parent = newParentId || null;
  await category.save();

  res.json({
    success: true,
    message: 'Category moved successfully',
    data: category
  });
});

// @desc    Reorder categories
// @route   PATCH /api/categories/reorder
// @access  Private (Admin only)
export const reorderCategories = asyncHandler(async (req, res) => {
  const { categoryOrders } = req.body;

  if (!categoryOrders || !Array.isArray(categoryOrders)) {
    throw new AppError('categoryOrders array is required', 400);
  }

  const updatePromises = categoryOrders.map(({ id, sortOrder }) => 
    Category.findByIdAndUpdate(id, { sortOrder }, { runValidators: true })
  );

  await Promise.all(updatePromises);

  res.json({
    success: true,
    message: 'Categories reordered successfully'
  });
});