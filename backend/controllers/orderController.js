import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { validationResult } from 'express-validator';

// ==================== READ OPERATIONS ====================

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private (Admin only)
export const getOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    status,
    user,
    startDate,
    endDate,
    search
  } = req.query;

  // Build query
  let query = {};

  if (status) {
    query.status = status;
  }

  if (user) {
    query.user = user;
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

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'firstName lastName email phone')
    .populate('items.product', 'name image slug')
    .populate('timeline.updatedBy', 'firstName lastName');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Check if user can access this order
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to access this order', 403);
  }

  res.json({
    success: true,
    data: order
  });
});

// @desc    Get order by order number
// @route   GET /api/orders/number/:orderNumber
// @access  Private
export const getOrderByNumber = asyncHandler(async (req, res) => {
  const order = await Order.findByOrderNumber(req.params.orderNumber)
    .populate('items.product', 'name image slug');

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Check if user can access this order
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to access this order', 403);
  }

  res.json({
    success: true,
    data: order
  });
});

// @desc    Get my orders
// @route   GET /api/orders/my-orders
// @access  Private
export const getMyOrders = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build query
  let query = { user: req.user._id };

  if (status) {
    query.status = status;
  }

  // Build sort options
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const orders = await Order.find(query)
    .populate('items.product', 'name image slug')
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

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private (Admin only)
export const getOrderStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const stats = await Order.getOrderStats(startDate, endDate);

  const statusBreakdown = await Order.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$pricing.total' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  const monthlyStats = await Order.aggregate([
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 },
        totalValue: { $sum: '$pricing.total' }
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
      statusBreakdown,
      monthlyStats
    }
  });
});

// ==================== CREATE OPERATIONS ====================

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const createOrder = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const {
    items,
    shippingAddress,
    billingAddress,
    paymentMethod,
    pricing,
    notes
  } = req.body;

  // Validate items
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new AppError('Order must contain at least one item', 400);
  }

  // Verify all products exist and are available
  const productIds = items.map(item => item.product);
  const products = await Product.find({ _id: { $in: productIds }, status: 'active' });
  
  if (products.length !== productIds.length) {
    throw new AppError('One or more products are not available', 400);
  }

  // Check stock availability
  for (const item of items) {
    const product = products.find(p => p._id.toString() === item.product);
      if (product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for ${product.name}. Available: ${product.stock}`, 400);
      }
    }

  // Create order
  const orderData = {
    user: req.user._id,
    items: items.map(item => ({
      product: item.product,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      image: item.image,
      sku: item.sku
    })),
    shippingAddress,
    billingAddress: billingAddress || shippingAddress,
    paymentMethod,
    pricing,
    notes: {
      customer: notes?.customer || '',
      admin: ''
    }
  };

  const order = await Order.create(orderData);

  // Update product stock
  for (const item of items) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: -item.quantity } }
    );
  }

  // Populate the created order
  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image slug');

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: populatedOrder
  });
});

// ==================== UPDATE OPERATIONS ====================

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Private (Admin only)
export const updateOrder = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Remove fields that shouldn't be updated directly
  delete req.body.orderNumber;
  delete req.body.user;
  delete req.body.createdAt;

  const updatedOrder = await Order.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  )
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image slug');

  res.json({
    success: true,
    message: 'Order updated successfully',
    data: updatedOrder
  });
});

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (Admin only)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note, trackingNumber, carrier } = req.body;

  if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Update status using the model method
  await order.updateStatus(status, note || '', req.user._id);

  // Update tracking information if provided
  if (trackingNumber && carrier) {
    order.tracking = {
      number: trackingNumber,
      carrier: carrier,
      url: `https://tracking.${carrier.toLowerCase()}.com/${trackingNumber}`
    };
    await order.save();
  }

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image slug')
    .populate('timeline.updatedBy', 'firstName lastName');

  res.json({
    success: true,
    message: `Order status updated to ${status}`,
    data: updatedOrder
  });
});

// @desc    Cancel order
// @route   PATCH /api/orders/:id/cancel
// @access  Private
export const cancelOrder = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Check if user can cancel this order
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to cancel this order', 403);
  }

  // Check if order can be cancelled
  if (!['pending', 'processing'].includes(order.status)) {
    throw new AppError('Order cannot be cancelled in current status', 400);
  }

  // Update status
  await order.updateStatus('cancelled', reason || 'Order cancelled by customer', req.user._id);

  // Restore product stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } }
    );
  }

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image slug');

  res.json({
    success: true,
    message: 'Order cancelled successfully',
    data: updatedOrder
  });
});

// @desc    Add order note
// @route   PATCH /api/orders/:id/notes
// @access  Private
export const addOrderNote = asyncHandler(async (req, res) => {
  const { note, type = 'customer' } = req.body;

  if (!note || !note.trim()) {
    throw new AppError('Note is required', 400);
  }

  if (!['customer', 'admin'].includes(type)) {
    throw new AppError('Note type must be customer or admin', 400);
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Check authorization
  if (type === 'admin' && req.user.role !== 'admin') {
    throw new AppError('Only admins can add admin notes', 403);
  }

  if (type === 'customer' && order.user._id.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to add note to this order', 403);
  }

  order.notes[type] = note.trim();
  await order.save();

  res.json({
    success: true,
    message: 'Note added successfully',
    data: order
  });
});

// ==================== DELETE OPERATIONS ====================

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private (Admin only)
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Only allow deletion of pending orders
  if (order.status !== 'pending') {
    throw new AppError('Only pending orders can be deleted', 400);
  }

  // Restore product stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } }
    );
  }

  await Order.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Order deleted successfully'
  });
});

// ==================== SPECIAL OPERATIONS ====================

// @desc    Process refund
// @route   PATCH /api/orders/:id/refund
// @access  Private (Admin only)
export const processRefund = asyncHandler(async (req, res) => {
  const { amount, reason, refundType = 'full' } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (!['pending', 'processing', 'shipped', 'delivered'].includes(order.status)) {
    throw new AppError('Order cannot be refunded in current status', 400);
  }

  let refundAmount = amount;
  if (refundType === 'full') {
    refundAmount = order.pricing.total;
  }

  if (refundAmount > order.pricing.total) {
    throw new AppError('Refund amount cannot exceed order total', 400);
  }

  // Update order status
  await order.updateStatus('refunded', reason || 'Order refunded', req.user._id);
  
  order.refundAmount = refundAmount;
  order.refundReason = reason;
  await order.save();

  // Restore product stock if full refund
  if (refundType === 'full') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity } }
      );
    }
  }

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image slug');

  res.json({
    success: true,
    message: `Refund of $${refundAmount} processed successfully`,
    data: updatedOrder
  });
});

// @desc    Duplicate order
// @route   POST /api/orders/:id/duplicate
// @access  Private (Admin only)
export const duplicateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  // Create new order with same items but reset status and pricing
  const newOrderData = {
    user: order.user,
    items: order.items,
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress,
    paymentMethod: order.paymentMethod,
    pricing: order.pricing,
    notes: {
      customer: `Duplicated from order ${order.orderNumber}`,
      admin: ''
    }
  };

  const newOrder = await Order.create(newOrderData);

  const populatedOrder = await Order.findById(newOrder._id)
    .populate('user', 'firstName lastName email')
    .populate('items.product', 'name image slug');

  res.status(201).json({
    success: true,
    message: 'Order duplicated successfully',
    data: populatedOrder
  });
});