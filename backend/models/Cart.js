import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 99
    },
    selectedSize: {
      type: String,
      trim: true
    },
    selectedColor: {
      type: String,
      trim: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    price: {
      type: Number,
      required: true
    }
  }],
  coupon: {
    code: String,
    discount: {
      type: Number,
      default: 0
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      default: 'percentage'
    }
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total items count
cartSchema.virtual('totalItems').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Virtual for subtotal
cartSchema.virtual('subtotal').get(function() {
  return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
});

// Virtual for total with discount
cartSchema.virtual('total').get(function() {
  const subtotal = this.subtotal;
  let discount = 0;
  
  if (this.coupon && this.coupon.discount > 0) {
    if (this.coupon.discountType === 'percentage') {
      discount = (subtotal * this.coupon.discount) / 100;
    } else {
      discount = this.coupon.discount;
    }
  }
  
  return Math.max(0, subtotal - discount);
});

// Virtual for discount amount
cartSchema.virtual('discountAmount').get(function() {
  const subtotal = this.subtotal;
  let discount = 0;
  
  if (this.coupon && this.coupon.discount > 0) {
    if (this.coupon.discountType === 'percentage') {
      discount = (subtotal * this.coupon.discount) / 100;
    } else {
      discount = this.coupon.discount;
    }
  }
  
  return discount;
});

// Indexes
// user index removed - already unique
cartSchema.index({ 'items.product': 1 });
cartSchema.index({ lastUpdated: -1 });

// Pre-save middleware to update lastUpdated
cartSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Method to add item to cart
cartSchema.methods.addItem = function(productId, quantity = 1, selectedSize = null, selectedColor = null, price = null) {
  // Check if item already exists with same size and color
  const existingItemIndex = this.items.findIndex(item => 
    item.product.toString() === productId.toString() &&
    item.selectedSize === selectedSize &&
    item.selectedColor === selectedColor
  );
  
  if (existingItemIndex > -1) {
    // Update quantity of existing item
    this.items[existingItemIndex].quantity += quantity;
    this.items[existingItemIndex].addedAt = new Date();
  } else {
    // Add new item
    this.items.push({
      product: productId,
      quantity,
      selectedSize,
      selectedColor,
      price: price || 0,
      addedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to remove item from cart
cartSchema.methods.removeItem = function(productId, selectedSize = null, selectedColor = null) {
  this.items = this.items.filter(item => 
    !(item.product.toString() === productId.toString() &&
      item.selectedSize === selectedSize &&
      item.selectedColor === selectedColor)
  );
  
  return this.save();
};

// Method to update item quantity
cartSchema.methods.updateItemQuantity = function(productId, quantity, selectedSize = null, selectedColor = null) {
  const item = this.items.find(item => 
    item.product.toString() === productId.toString() &&
    item.selectedSize === selectedSize &&
    item.selectedColor === selectedColor
  );
  
  if (item) {
    if (quantity <= 0) {
      return this.removeItem(productId, selectedSize, selectedColor);
    } else {
      item.quantity = quantity;
      return this.save();
    }
  }
  
  throw new Error('Item not found in cart');
};

// Method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.coupon = null;
  return this.save();
};

// Method to apply coupon
cartSchema.methods.applyCoupon = function(couponCode, discount, discountType = 'percentage') {
  this.coupon = {
    code: couponCode,
    discount,
    discountType
  };
  
  return this.save();
};

// Method to remove coupon
cartSchema.methods.removeCoupon = function() {
  this.coupon = null;
  return this.save();
};

// Method to check if product is in cart
cartSchema.methods.isInCart = function(productId, selectedSize = null, selectedColor = null) {
  return this.items.some(item => 
    item.product.toString() === productId.toString() &&
    item.selectedSize === selectedSize &&
    item.selectedColor === selectedColor
  );
};

// Method to get item quantity
cartSchema.methods.getItemQuantity = function(productId, selectedSize = null, selectedColor = null) {
  const item = this.items.find(item => 
    item.product.toString() === productId.toString() &&
    item.selectedSize === selectedSize &&
    item.selectedColor === selectedColor
  );
  
  return item ? item.quantity : 0;
};

// Method to validate cart items (check stock, prices, etc.)
cartSchema.methods.validateCart = async function() {
  const Product = mongoose.model('Product');
  const validationErrors = [];
  
  for (const item of this.items) {
    try {
      const product = await Product.findById(item.product);
      
      if (!product) {
        validationErrors.push({
          itemId: item._id,
          error: 'Product not found',
          action: 'remove'
        });
        continue;
      }
      
      if (product.status !== 'active') {
        validationErrors.push({
          itemId: item._id,
          error: 'Product is no longer available',
          action: 'remove'
        });
        continue;
      }
      
      if (product.stock < item.quantity) {
        validationErrors.push({
          itemId: item._id,
          error: `Only ${product.stock} items available`,
          action: 'update',
          maxQuantity: product.stock
        });
        continue;
      }
      
      // Check if price has changed
      const currentPrice = product.salePrice || product.price;
      if (item.price !== currentPrice) {
        validationErrors.push({
          itemId: item._id,
          error: 'Price has changed',
          action: 'update',
          newPrice: currentPrice
        });
      }
    } catch (error) {
      validationErrors.push({
        itemId: item._id,
        error: 'Error validating product',
        action: 'remove'
      });
    }
  }
  
  return validationErrors;
};

// Method to sync with product data
cartSchema.methods.syncWithProducts = async function() {
  const Product = mongoose.model('Product');
  
  for (const item of this.items) {
    try {
      const product = await Product.findById(item.product);
      if (product) {
        item.price = product.salePrice || product.price;
      }
    } catch (error) {
      console.error('Error syncing cart item:', error);
    }
  }
  
  return this.save();
};

// Static method to find or create cart for user
cartSchema.statics.findOrCreateCart = async function(userId) {
  let cart = await this.findOne({ user: userId }).populate('items.product');
  
  if (!cart) {
    cart = new this({ user: userId, items: [] });
    await cart.save();
  }
  
  return cart;
};

// Static method to get cart summary
cartSchema.statics.getCartSummary = async function(userId) {
  const cart = await this.findOne({ user: userId }).populate('items.product');
  
  if (!cart) {
    return {
      totalItems: 0,
      subtotal: 0,
      total: 0,
      discountAmount: 0,
      hasCoupon: false
    };
  }
  
  return {
    totalItems: cart.totalItems,
    subtotal: cart.subtotal,
    total: cart.total,
    discountAmount: cart.discountAmount,
    hasCoupon: !!cart.coupon
  };
};

export default mongoose.model('Cart', cartSchema);
