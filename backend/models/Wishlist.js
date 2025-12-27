import mongoose from 'mongoose';

const wishlistSchema = new mongoose.Schema({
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
    addedAt: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      maxlength: [200, 'Notes cannot be more than 200 characters']
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  name: {
    type: String,
    default: 'My Wishlist',
    maxlength: [100, 'Wishlist name cannot be more than 100 characters']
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

// Virtual for item count
wishlistSchema.virtual('itemCount').get(function() {
  return this.items.length;
});

// Indexes
// user index removed - already unique
wishlistSchema.index({ 'items.product': 1 });
wishlistSchema.index({ isPublic: 1 });
wishlistSchema.index({ lastUpdated: -1 });

// Pre-save middleware to update lastUpdated
wishlistSchema.pre('save', function(next) {
  this.lastUpdated = new Date();
  next();
});

// Method to add item to wishlist
wishlistSchema.methods.addItem = function(productId, notes = '') {
  // Check if item already exists
  const existingItem = this.items.find(item => 
    item.product.toString() === productId.toString()
  );
  
  if (existingItem) {
    throw new Error('Product is already in your wishlist');
  }
  
  this.items.push({
    product: productId,
    addedAt: new Date(),
    notes
  });
  
  return this.save();
};

// Method to remove item from wishlist
wishlistSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(item => 
    item.product.toString() !== productId.toString()
  );
  
  return this.save();
};

// Method to update item notes
wishlistSchema.methods.updateItemNotes = function(productId, notes) {
  const item = this.items.find(item => 
    item.product.toString() === productId.toString()
  );
  
  if (item) {
    item.notes = notes;
    return this.save();
  }
  
  throw new Error('Item not found in wishlist');
};

// Method to clear wishlist
wishlistSchema.methods.clearWishlist = function() {
  this.items = [];
  return this.save();
};

// Method to check if product is in wishlist
wishlistSchema.methods.isInWishlist = function(productId) {
  return this.items.some(item => 
    item.product.toString() === productId.toString()
  );
};

// Method to move item to cart
wishlistSchema.methods.moveToCart = async function(productId) {
  const Cart = mongoose.model('Cart');
  
  // Find the item in wishlist
  const item = this.items.find(item => 
    item.product.toString() === productId.toString()
  );
  
  if (!item) {
    throw new Error('Item not found in wishlist');
  }
  
  // Get or create user's cart
  const cart = await Cart.findOrCreateCart(this.user);
  
  // Add item to cart
  await cart.addItem(productId, 1);
  
  // Remove from wishlist
  await this.removeItem(productId);
  
  return cart;
};

// Method to get wishlist with product details
wishlistSchema.methods.getWishlistWithProducts = async function() {
  await this.populate({
    path: 'items.product',
    select: 'name price salePrice images rating category status inStock'
  });
  
  return this;
};

// Method to validate wishlist items
wishlistSchema.methods.validateWishlist = async function() {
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

// Method to clean up invalid items
wishlistSchema.methods.cleanupInvalidItems = async function() {
  const validationErrors = await this.validateWishlist();
  
  for (const error of validationErrors) {
    if (error.action === 'remove') {
      this.items = this.items.filter(item => 
        item._id.toString() !== error.itemId.toString()
      );
    }
  }
  
  if (validationErrors.length > 0) {
    return this.save();
  }
  
  return this;
};

// Static method to find or create wishlist for user
wishlistSchema.statics.findOrCreateWishlist = async function(userId) {
  let wishlist = await this.findOne({ user: userId }).populate('items.product');
  
  if (!wishlist) {
    wishlist = new this({ user: userId, items: [] });
    await wishlist.save();
  }
  
  return wishlist;
};

// Static method to get public wishlists
wishlistSchema.statics.getPublicWishlists = function(options = {}) {
  const { page = 1, limit = 10, sortBy = 'lastUpdated', sortOrder = 'desc' } = options;
  
  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
  
  const skip = (page - 1) * limit;
  
  return this.find({ isPublic: true })
    .populate('user', 'firstName lastName avatar')
    .populate('items.product', 'name price salePrice images rating')
    .sort(sortOptions)
    .skip(skip)
    .limit(limit);
};

// Static method to get wishlist statistics
wishlistSchema.statics.getWishlistStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalWishlists: { $sum: 1 },
        totalItems: { $sum: { $size: '$items' } },
        averageItemsPerWishlist: { $avg: { $size: '$items' } },
        publicWishlists: {
          $sum: { $cond: ['$isPublic', 1, 0] }
        }
      }
    }
  ]);
  
  if (stats.length === 0) {
    return {
      totalWishlists: 0,
      totalItems: 0,
      averageItemsPerWishlist: 0,
      publicWishlists: 0
    };
  }
  
  return {
    totalWishlists: stats[0].totalWishlists,
    totalItems: stats[0].totalItems,
    averageItemsPerWishlist: Math.round(stats[0].averageItemsPerWishlist * 100) / 100,
    publicWishlists: stats[0].publicWishlists
  };
};

// Static method to find most wished products
wishlistSchema.statics.getMostWishedProducts = function(limit = 10) {
  return this.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        wishCount: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product'
      }
    },
    { $unwind: '$product' },
    {
      $project: {
        product: 1,
        wishCount: 1
      }
    },
    { $sort: { wishCount: -1 } },
    { $limit: limit }
  ]);
};

export default mongoose.model('Wishlist', wishlistSchema);
