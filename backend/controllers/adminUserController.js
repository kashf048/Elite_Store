import User from '../models/User.js';
import Order from '../models/Order.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAdminUsers = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    role,
    status,
    search
  } = req.query;

  // Build query
  let query = {};

  if (role) {
    query.role = role;
  }

  if (status) {
    query.status = status;
  }

  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  // Build sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const users = await User.find(query)
    .select('-password -refreshTokens')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await User.countDocuments(query);

  res.json({
    success: true,
    count: users.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: users
  });
});

// @desc    Get single user (Admin)
// @route   GET /api/admin/users/:id
// @access  Private (Admin)
export const getAdminUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password -refreshTokens');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Get user's order statistics
  const orderStats = await Order.aggregate([
    { $match: { user: user._id } },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: '$pricing.total' },
        averageOrderValue: { $avg: '$pricing.total' },
        lastOrderDate: { $max: '$createdAt' }
      }
    }
  ]);

  // Get recent orders
  const recentOrders = await Order.find({ user: user._id })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('orderNumber status pricing.total createdAt');

  res.json({
    success: true,
    data: {
      user,
      orderStats: orderStats[0] || {
        totalOrders: 0,
        totalSpent: 0,
        averageOrderValue: 0,
        lastOrderDate: null
      },
      recentOrders
    }
  });
});

// @desc    Update user (Admin)
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
export const updateAdminUser = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const {
    firstName,
    lastName,
    email,
    phone,
    role,
    status,
    isEmailVerified,
    address,
    preferences
  } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check if email already exists (if changed)
  if (email && email !== user.email) {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }
  }

  // Update user
  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    {
      firstName,
      lastName,
      email: email ? email.toLowerCase() : user.email,
      phone,
      role,
      status,
      isEmailVerified,
      address: address ? { ...user.address, ...address } : user.address,
      preferences: preferences ? { ...user.preferences, ...preferences } : user.preferences
    },
    {
      new: true,
      runValidators: true
    }
  ).select('-password -refreshTokens');

  res.json({
    success: true,
    message: 'User updated successfully',
    data: updatedUser
  });
});

// @desc    Delete user (Admin)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteAdminUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent deleting admin users
  if (user.role === 'admin') {
    throw new AppError('Cannot delete admin users', 400);
  }

  // Delete user (this will trigger pre-remove middleware)
  await User.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

// @desc    Bulk update users
// @route   PUT /api/admin/users/bulk
// @access  Private (Admin)
export const bulkUpdateUsers = asyncHandler(async (req, res) => {
  const { userIds, updates } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('User IDs are required', 400);
  }

  if (!updates || Object.keys(updates).length === 0) {
    throw new AppError('Updates are required', 400);
  }

  // Prevent bulk updating admin users
  const adminUsers = await User.find({ _id: { $in: userIds }, role: 'admin' });
  if (adminUsers.length > 0) {
    throw new AppError('Cannot bulk update admin users', 400);
  }

  const result = await User.updateMany(
    { _id: { $in: userIds } },
    { $set: updates }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} users updated successfully`,
    data: {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    }
  });
});

// @desc    Bulk delete users
// @route   DELETE /api/admin/users/bulk
// @access  Private (Admin)
export const bulkDeleteUsers = asyncHandler(async (req, res) => {
  const { userIds } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('User IDs are required', 400);
  }

  // Prevent bulk deleting admin users
  const adminUsers = await User.find({ _id: { $in: userIds }, role: 'admin' });
  if (adminUsers.length > 0) {
    throw new AppError('Cannot bulk delete admin users', 400);
  }

  const result = await User.deleteMany({ _id: { $in: userIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} users deleted successfully`,
    data: {
      deletedCount: result.deletedCount
    }
  });
});

// @desc    Get user analytics
// @route   GET /api/admin/users/analytics
// @access  Private (Admin)
export const getUserAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const analytics = await User.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        blockedUsers: {
          $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] }
        },
        verifiedUsers: {
          $sum: { $cond: ['$isEmailVerified', 1, 0] }
        },
        adminUsers: {
          $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
        },
        moderatorUsers: {
          $sum: { $cond: [{ $eq: ['$role', 'moderator'] }, 1, 0] }
        },
        customerUsers: {
          $sum: { $cond: [{ $eq: ['$role', 'customer'] }, 1, 0] }
        }
      }
    }
  ]);

  const registrationTrends = await User.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);

  const topCustomers = await User.aggregate([
    { $match: { role: 'customer' } },
    {
      $lookup: {
        from: 'orders',
        localField: '_id',
        foreignField: 'user',
        as: 'orders'
      }
    },
    {
      $project: {
        firstName: 1,
        lastName: 1,
        email: 1,
        orderCount: { $size: '$orders' },
        totalSpent: { $sum: '$orders.pricing.total' }
      }
    },
    { $sort: { totalSpent: -1 } },
    { $limit: 10 }
  ]);

  res.json({
    success: true,
    data: {
      overview: analytics[0] || {
        totalUsers: 0,
        activeUsers: 0,
        blockedUsers: 0,
        verifiedUsers: 0,
        adminUsers: 0,
        moderatorUsers: 0,
        customerUsers: 0
      },
      registrationTrends,
      topCustomers
    }
  });
});

// @desc    Get user statistics
// @route   GET /api/admin/users/stats
// @access  Private (Admin)
export const getUserStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  const stats = await User.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
        },
        blockedUsers: {
          $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] }
        },
        verifiedUsers: {
          $sum: { $cond: ['$isEmailVerified', 1, 0] }
        },
        adminUsers: {
          $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
        },
        moderatorUsers: {
          $sum: { $cond: [{ $eq: ['$role', 'moderator'] }, 1, 0] }
        },
        customerUsers: {
          $sum: { $cond: [{ $eq: ['$role', 'customer'] }, 1, 0] }
        }
      }
    }
  ]);

  res.json({
    success: true,
    data: stats[0] || {
      totalUsers: 0,
      activeUsers: 0,
      blockedUsers: 0,
      verifiedUsers: 0,
      adminUsers: 0,
      moderatorUsers: 0,
      customerUsers: 0
    }
  });
});

// @desc    Reset user password (Admin)
// @route   POST /api/admin/users/:id/reset-password
// @access  Private (Admin)
export const resetUserPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters long', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Update password
  user.password = newPassword;
  user.loginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'User password reset successfully'
  });
});

// @desc    Block/Unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin)
export const toggleUserBlock = asyncHandler(async (req, res) => {
  const { blocked } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent blocking admin users
  if (user.role === 'admin') {
    throw new AppError('Cannot block admin users', 400);
  }

  user.status = blocked ? 'blocked' : 'active';
  await user.save();

  res.json({
    success: true,
    message: `User ${blocked ? 'blocked' : 'unblocked'} successfully`,
    data: user
  });
});
