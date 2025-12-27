import mongoose from 'mongoose';
import slugify from 'slugify';

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Coupon code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: [20, 'Coupon code cannot be more than 20 characters']
  },
  name: {
    type: String,
    required: [true, 'Coupon name is required'],
    trim: true,
    maxlength: [100, 'Coupon name cannot be more than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed', 'free_shipping'],
    required: [true, 'Coupon type is required']
  },
  value: {
    type: Number,
    required: [true, 'Coupon value is required'],
    min: [0, 'Coupon value cannot be negative']
  },
  minimumAmount: {
    type: Number,
    default: 0,
    min: [0, 'Minimum amount cannot be negative']
  },
  maximumDiscount: {
    type: Number,
    min: [0, 'Maximum discount cannot be negative']
  },
  usageLimit: {
    type: Number,
    default: null,
    min: [1, 'Usage limit must be at least 1']
  },
  usedCount: {
    type: Number,
    default: 0,
    min: [0, 'Used count cannot be negative']
  },
  userLimit: {
    type: Number,
    default: 1,
    min: [1, 'User limit must be at least 1']
  },
  validFrom: {
    type: Date,
    required: [true, 'Valid from date is required']
  },
  validUntil: {
    type: Date,
    required: [true, 'Valid until date is required']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  applicableProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  applicableCategories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  excludedProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  excludedCategories: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  firstTimeOnly: {
    type: Boolean,
    default: false
  },
  stackable: {
    type: Boolean,
    default: false
  },
  autoApply: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    default: 0
  },
  tags: [String],
  seo: {
    title: String,
    description: String,
    keywords: [String]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for remaining uses
couponSchema.virtual('remainingUses').get(function() {
  if (!this.usageLimit) return null;
  return Math.max(0, this.usageLimit - this.usedCount);
});

// Virtual for is valid
couponSchema.virtual('isValid').get(function() {
  const now = new Date();
  return this.isActive && 
         this.validFrom <= now && 
         this.validUntil >= now && 
         (!this.usageLimit || this.usedCount < this.usageLimit);
});

// Virtual for days remaining
couponSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const diffTime = this.validUntil - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for usage percentage
couponSchema.virtual('usagePercentage').get(function() {
  if (!this.usageLimit) return 0;
  return Math.round((this.usedCount / this.usageLimit) * 100);
});

// Indexes
couponSchema.index({ code: 1 });
couponSchema.index({ isActive: 1 });
couponSchema.index({ validFrom: 1, validUntil: 1 });
couponSchema.index({ type: 1 });
couponSchema.index({ priority: -1 });

// Pre-save middleware to validate dates
couponSchema.pre('save', function(next) {
  if (this.validFrom >= this.validUntil) {
    return next(new Error('Valid until date must be after valid from date'));
  }
  
  if (this.type === 'percentage' && this.value > 100) {
    return next(new Error('Percentage discount cannot exceed 100%'));
  }
  
  next();
});

// Method to check if coupon is applicable to a product
couponSchema.methods.isApplicableToProduct = function(productId) {
  // Check if product is excluded
  if (this.excludedProducts.includes(productId)) {
    return false;
  }
  
  // If no specific products are set, it's applicable to all
  if (this.applicableProducts.length === 0) {
    return true;
  }
  
  // Check if product is in applicable products
  return this.applicableProducts.includes(productId);
};

// Method to check if coupon is applicable to a category
couponSchema.methods.isApplicableToCategory = function(categoryId) {
  // Check if category is excluded
  if (this.excludedCategories.includes(categoryId)) {
    return false;
  }
  
  // If no specific categories are set, it's applicable to all
  if (this.applicableCategories.length === 0) {
    return true;
  }
  
  // Check if category is in applicable categories
  return this.applicableCategories.includes(categoryId);
};

// Method to calculate discount amount
couponSchema.methods.calculateDiscount = function(subtotal, productIds = []) {
  if (!this.isValid) {
    return 0;
  }
  
  if (subtotal < this.minimumAmount) {
    return 0;
  }
  
  let discount = 0;
  
  switch (this.type) {
    case 'percentage':
      discount = (subtotal * this.value) / 100;
      if (this.maximumDiscount && discount > this.maximumDiscount) {
        discount = this.maximumDiscount;
      }
      break;
    case 'fixed':
      discount = this.value;
      break;
    case 'free_shipping':
      discount = 0; // This would be handled separately for shipping
      break;
  }
  
  return Math.min(discount, subtotal);
};

// Method to increment usage
couponSchema.methods.incrementUsage = function() {
  this.usedCount += 1;
  return this.save();
};

// Static method to find valid coupons
couponSchema.statics.findValidCoupons = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    validFrom: { $lte: now },
    validUntil: { $gte: now },
    $or: [
      { usageLimit: null },
      { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
    ]
  }).sort({ priority: -1, createdAt: -1 });
};

// Static method to find by code
couponSchema.statics.findByCode = function(code) {
  return this.findOne({ 
    code: code.toUpperCase(),
    isActive: true 
  });
};

// Static method to get coupon statistics
couponSchema.statics.getCouponStats = async function(startDate, endDate) {
  const matchStage = {};
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalCoupons: { $sum: 1 },
        activeCoupons: {
          $sum: { $cond: ['$isActive', 1, 0] }
        },
        totalUsage: { $sum: '$usedCount' },
        typeBreakdown: {
          $push: '$type'
        }
      }
    }
  ]);
  
  if (stats.length === 0) {
    return {
      totalCoupons: 0,
      activeCoupons: 0,
      totalUsage: 0,
      typeBreakdown: {}
    };
  }
  
  const typeBreakdown = stats[0].typeBreakdown.reduce((acc, type) => {
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  
  return {
    totalCoupons: stats[0].totalCoupons,
    activeCoupons: stats[0].activeCoupons,
    totalUsage: stats[0].totalUsage,
    typeBreakdown
  };
};

export default mongoose.model('Coupon', couponSchema);

