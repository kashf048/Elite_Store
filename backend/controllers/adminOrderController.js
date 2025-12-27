import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Private (Admin)
export const getAdminOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    status,
    startDate,
    endDate,
    search
  } = req.query;

  // Build query
  let query = {};

  if (status) {
    query.status = status;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
      { 'shippingAddress.lastName': { $regex: search, $options: 'i' } },
      { 'shippingAddress.email': { $regex: search, $options: 'i' } }
    ];
  }

  // Build sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const orders = await Order.find(query)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image')
    .sort(sortOptions)
    .skip(skip)
    .limit(parseInt(limit));

  // Get total count for pagination
  const total = await Order.countDocuments(query);

  res.json({
    success: true,
    count: orders.length,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
    data: orders
  });
});

// @desc    Get single order (Admin)
// @route   GET /api/admin/orders/:id
// @access  Private (Admin)
export const getAdminOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'firstName lastName email phone address')
    .populate('items.product', 'name image sku')
    .populate('timeline.updatedBy', 'firstName lastName');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  res.json({
    success: true,
    data: order
  });
});

// @desc    Update order (Admin)
// @route   PUT /api/admin/orders/:id
// @access  Private (Admin)
export const updateAdminOrder = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const {
    status,
    tracking,
    estimatedDelivery,
    notes,
    pricing
  } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Update order fields
  if (status) {
    await order.updateStatus(status, notes?.admin || '', req.user._id);
  }

  if (tracking) {
    order.tracking = { ...order.tracking, ...tracking };
  }

  if (estimatedDelivery) {
    order.estimatedDelivery = new Date(estimatedDelivery);
  }

  if (notes) {
    order.notes = { ...order.notes, ...notes };
  }

  if (pricing) {
    order.pricing = { ...order.pricing, ...pricing };
    order.pricing.total = order.pricing.subtotal + order.pricing.tax + order.pricing.shipping - order.pricing.discount;
  }

  await order.save();

  res.json({
    success: true,
    message: 'Order updated successfully',
    data: order
  });
});

// @desc    Process refund (Admin)
// @route   PUT /api/admin/orders/:id/refund
// @access  Private (Admin)
export const processRefund = asyncHandler(async (req, res) => {
  const { amount, reason } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.status !== 'delivered') {
    throw new AppError('Order must be delivered to process refund', 400);
  }

  if (order.refundedAt) {
    throw new AppError('Order has already been refunded', 400);
  }

  // Process refund
  order.refundAmount = amount || order.pricing.total;
  order.refundReason = reason;
  order.refundedAt = new Date();
  
  await order.updateStatus('refunded', `Refund processed: ${reason}`, req.user._id);

  // TODO: Process actual refund through payment gateway

  res.json({
    success: true,
    message: 'Refund processed successfully',
    data: order
  });
});

// @desc    Bulk update orders
// @route   PUT /api/admin/orders/bulk
// @access  Private (Admin)
export const bulkUpdateOrders = asyncHandler(async (req, res) => {
  const { orderIds, updates } = req.body;

  if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
    throw new AppError('Order IDs are required', 400);
  }

  if (!updates || Object.keys(updates).length === 0) {
    throw new AppError('Updates are required', 400);
  }

  const result = await Order.updateMany(
    { _id: { $in: orderIds } },
    { $set: updates }
  );

  res.json({
    success: true,
    message: `${result.modifiedCount} orders updated successfully`,
    data: {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount
    }
  });
});

// @desc    Get order analytics
// @route   GET /api/admin/orders/analytics
// @access  Private (Admin)
export const getOrderAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate, groupBy = 'day' } = req.query;

  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }

  let groupStage;
  switch (groupBy) {
    case 'day':
      groupStage = {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' },
          averageOrderValue: { $avg: '$pricing.total' }
        }
      };
      break;
    case 'month':
      groupStage = {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' },
          averageOrderValue: { $avg: '$pricing.total' }
        }
      };
      break;
    case 'year':
      groupStage = {
        $group: {
          _id: { year: { $year: '$createdAt' } },
          count: { $sum: 1 },
          totalRevenue: { $sum: '$pricing.total' },
          averageOrderValue: { $avg: '$pricing.total' }
        }
      };
      break;
    default:
      throw new AppError('Invalid groupBy parameter. Use: day, month, or year', 400);
  }

  const analytics = await Order.aggregate([
    { $match: matchStage },
    groupStage,
    { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
  ]);

  const statusAnalytics = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$pricing.total' }
      }
    }
  ]);

  const topCustomers = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$pricing.total' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: '$user' },
    {
      $project: {
        user: {
          firstName: 1,
          lastName: 1,
          email: 1
        },
        orderCount: 1,
        totalSpent: 1
      }
    },
    { $sort: { totalSpent: -1 } },
    { $limit: 10 }
  ]);

  res.json({
    success: true,
    data: {
      timeSeries: analytics,
      statusBreakdown: statusAnalytics,
      topCustomers
    }
  });
});

// @desc    Get order statistics
// @route   GET /api/admin/orders/stats
// @access  Private (Admin)
export const getAdminOrderStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const stats = await Order.getOrderStats(startDate, endDate);

  // Get additional stats
  const additionalStats = await Order.aggregate([
    {
      $match: {
        ...(startDate || endDate ? {
          createdAt: {
            ...(startDate ? { $gte: new Date(startDate) } : {}),
            ...(endDate ? { $lte: new Date(endDate) } : {})
          }
        } : {})
      }
    },
    {
      $group: {
        _id: null,
        averageOrderValue: { $avg: '$pricing.total' },
        totalTax: { $sum: '$pricing.tax' },
        totalShipping: { $sum: '$pricing.shipping' },
        totalDiscount: { $sum: '$pricing.discount' },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        processingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'processing'] }, 1, 0] }
        },
        shippedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] }
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        refundedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'refunded'] }, 1, 0] }
        }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      ...stats,
      ...(additionalStats[0] || {})
    }
  });
});

// @desc    Export orders
// @route   GET /api/admin/orders/export
// @access  Private (Admin)
export const exportOrders = asyncHandler(async (req, res) => {
  const { format = 'json', startDate, endDate, status } = req.query;

  // Build query
  let query = {};
  if (status) query.status = status;
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const orders = await Order.find(query)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name sku')
    .sort({ createdAt: -1 });

  if (format === 'csv') {
    // Convert to CSV format
    const csvData = orders.map(order => ({
      orderNumber: order.orderNumber,
      customerName: `${order.user.firstName} ${order.user.lastName}`,
      customerEmail: order.user.email,
      status: order.status,
      total: order.pricing.total,
      createdAt: order.createdAt.toISOString(),
      items: order.items.map(item => `${item.name} (${item.quantity})`).join('; ')
    }));

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
    
    // Simple CSV conversion
    const csv = [
      Object.keys(csvData[0] || {}).join(','),
      ...csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n');

    res.send(csv);
  } else {
    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  }
});
