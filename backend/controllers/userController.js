import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// ==================== READ OPERATIONS ====================

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
export const getUsers = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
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

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Admin only)
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password -refreshTokens');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.json({
    success: true,
    data: user
  });
});

// @desc    Get user profile
// @route   GET /api/users/profile/me
// @access  Private
export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password -refreshTokens');

  res.json({
    success: true,
    data: user
  });
});

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private (Admin only)
export const getUserStats = asyncHandler(async (req, res) => {
  const stats = await User.aggregate([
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
        roleBreakdown: {
          $push: '$role'
        }
      }
    }
  ]);

  const roleBreakdown = stats[0]?.roleBreakdown?.reduce((acc, role) => {
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {}) || {};

  const monthlyStats = await User.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 }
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
      overview: stats[0] || {
        totalUsers: 0,
        activeUsers: 0,
        blockedUsers: 0,
        verifiedUsers: 0
      },
      roleBreakdown,
      monthlyStats
    }
  });
});

// ==================== CREATE OPERATIONS ====================

// @desc    Create new user (Admin only)
// @route   POST /api/users
// @access  Private (Admin only)
export const createUser = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Check if user already exists
  const existingUser = await User.findByEmail(req.body.email);
  if (existingUser) {
    throw new AppError('User with this email already exists', 400);
  }

  const user = await User.create(req.body);

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt
    }
  });
});

// ==================== UPDATE OPERATIONS ====================

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private (Admin only)
export const updateUser = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check if email is being changed and if it already exists
  if (req.body.email && req.body.email !== user.email) {
    const existingUser = await User.findByEmail(req.body.email);
    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }
  }

  // Remove password from update data if present
  delete req.body.password;

  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  ).select('-password -refreshTokens');

  res.json({
    success: true,
    message: 'User updated successfully',
    data: updatedUser
  });
});

// @desc    Update my profile
// @route   PUT /api/users/profile/me
// @access  Private
export const updateMyProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  // Remove fields that users shouldn't be able to update
  const allowedFields = ['firstName', 'lastName', 'phone', 'dateOfBirth', 'gender', 'address', 'preferences'];
  const updateData = {};
  
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    updateData,
    { new: true, runValidators: true }
  ).select('-password -refreshTokens');

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: updatedUser
  });
});

// @desc    Update user status
// @route   PATCH /api/users/:id/status
// @access  Private (Admin only)
export const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['active', 'blocked', 'pending'].includes(status)) {
    throw new AppError('Invalid status. Must be: active, blocked, or pending', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.status = status;
  await user.save();

  res.json({
    success: true,
    message: `User ${status} successfully`,
    data: {
      _id: user._id,
      email: user.email,
      status: user.status
    }
  });
});

// @desc    Update user role
// @route   PATCH /api/users/:id/role
// @access  Private (Admin only)
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['customer', 'moderator', 'admin'].includes(role)) {
    throw new AppError('Invalid role. Must be: customer, moderator, or admin', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.role = role;
  await user.save();

  res.json({
    success: true,
    message: `User role updated to ${role} successfully`,
    data: {
      _id: user._id,
      email: user.email,
      role: user.role
    }
  });
});

// @desc    Change password
// @route   PATCH /api/users/profile/password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  
  // Check current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

// ==================== DELETE OPERATIONS ====================

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent admin from deleting themselves
  if (req.user._id.toString() === req.params.id) {
    throw new AppError('You cannot delete your own account', 400);
  }

  await User.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
});

// @desc    Delete my account
// @route   DELETE /api/users/profile/me
// @access  Private
export const deleteMyAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password) {
    throw new AppError('Password is required to delete account', 400);
  }

  const user = await User.findById(req.user._id).select('+password');
  
  // Verify password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Password is incorrect', 400);
  }

  await User.findByIdAndDelete(req.user._id);

  res.json({
    success: true,
    message: 'Account deleted successfully'
  });
});

// ==================== BULK OPERATIONS ====================

// @desc    Bulk update users
// @route   PATCH /api/users/bulk
// @access  Private (Admin only)
export const bulkUpdateUsers = asyncHandler(async (req, res) => {
  const { userIds, updateData } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('User IDs array is required', 400);
  }

  if (!updateData || Object.keys(updateData).length === 0) {
    throw new AppError('Update data is required', 400);
  }

  // Remove password from bulk update
  delete updateData.password;

  const result = await User.updateMany(
    { _id: { $in: userIds } },
    updateData,
    { runValidators: true }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} users updated successfully`,
    data: {
      matched: result.matchedCount,
      modified: result.modifiedCount
    }
  });
});

// @desc    Bulk delete users
// @route   DELETE /api/users/bulk
// @access  Private (Admin only)
export const bulkDeleteUsers = asyncHandler(async (req, res) => {
  const { userIds } = req.body;

  if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
    throw new AppError('User IDs array is required', 400);
  }

  // Prevent admin from deleting themselves
  const filteredUserIds = userIds.filter(id => id !== req.user._id.toString());

  const result = await User.deleteMany({ _id: { $in: filteredUserIds } });

  res.json({
    success: true,
    message: `${result.deletedCount} users deleted successfully`,
    data: {
      deleted: result.deletedCount,
      skipped: userIds.length - filteredUserIds.length
    }
  });
});

// ==================== SPECIAL OPERATIONS ====================

// @desc    Block/Unblock user
// @route   PATCH /api/users/:id/block
// @access  Private (Admin only)
export const toggleUserBlock = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent admin from blocking themselves
  if (req.user._id.toString() === req.params.id) {
    throw new AppError('You cannot block yourself', 400);
  }

  user.status = user.status === 'blocked' ? 'active' : 'blocked';
  await user.save();

  res.json({
    success: true,
    message: `User ${user.status === 'blocked' ? 'blocked' : 'unblocked'} successfully`,
    data: {
      _id: user._id,
      email: user.email,
      status: user.status
    }
  });
});

// @desc    Verify user email
// @route   PATCH /api/users/:id/verify-email
// @access  Private (Admin only)
export const verifyUserEmail = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'User email verified successfully',
    data: {
      _id: user._id,
      email: user.email,
      isEmailVerified: user.isEmailVerified
    }
  });
});

// @desc    Reset user login attempts
// @route   PATCH /api/users/:id/reset-login-attempts
// @access  Private (Admin only)
export const resetUserLoginAttempts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  await user.resetLoginAttempts();

  res.json({
    success: true,
    message: 'User login attempts reset successfully',
    data: {
      _id: user._id,
      email: user.email,
      loginAttempts: 0,
      lockUntil: null
    }
  });
});

