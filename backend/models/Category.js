import mongoose from 'mongoose';
import slugify from 'slugify';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Category name cannot be more than 50 characters']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot be more than 200 characters']
  },
  icon: {
    type: String,
    default: '📦'
  },
  image: {
    type: String,
    default: ''
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  seo: {
    title: String,
    description: String,
    keywords: [String]
  },
  productCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full path
categorySchema.virtual('path').get(function() {
  if (this.parent) {
    return `${this.parent.path} > ${this.name}`;
  }
  return this.name;
});

// Virtual for level
categorySchema.virtual('level').get(function() {
  if (this.parent) {
    return this.parent.level + 1;
  }
  return 0;
});

// Indexes
// name and slug indexes removed - already unique
categorySchema.index({ parent: 1 });
categorySchema.index({ isActive: 1 });
categorySchema.index({ sortOrder: 1 });

// Pre-save middleware to generate slug
categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// Pre-save middleware to update parent's children
categorySchema.pre('save', async function(next) {
  if (this.isModified('parent') && this.parent) {
    const parent = await this.constructor.findById(this.parent);
    if (parent && !parent.children.includes(this._id)) {
      parent.children.push(this._id);
      await parent.save();
    }
  }
  next();
});

// Method to get all descendants
categorySchema.methods.getDescendants = async function() {
  const descendants = [];
  
  const getChildren = async (categoryId) => {
    const children = await this.constructor.find({ parent: categoryId });
    for (const child of children) {
      descendants.push(child);
      await getChildren(child._id);
    }
  };
  
  await getChildren(this._id);
  return descendants;
};

// Method to get all ancestors
categorySchema.methods.getAncestors = async function() {
  const ancestors = [];
  let current = this;
  
  while (current.parent) {
    current = await this.constructor.findById(current.parent);
    if (current) {
      ancestors.unshift(current);
    }
  }
  
  return ancestors;
};

// Static method to get category tree
categorySchema.statics.getCategoryTree = async function() {
  const categories = await this.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  
  const categoryMap = new Map();
  const rootCategories = [];
  
  // Create a map of all categories
  categories.forEach(category => {
    categoryMap.set(category._id.toString(), { ...category, children: [] });
  });
  
  // Build the tree
  categories.forEach(category => {
    if (category.parent) {
      const parent = categoryMap.get(category.parent.toString());
      if (parent) {
        parent.children.push(categoryMap.get(category._id.toString()));
      }
    } else {
      rootCategories.push(categoryMap.get(category._id.toString()));
    }
  });
  
  return rootCategories;
};

// Static method to find by slug
categorySchema.statics.findBySlug = function(slug) {
  return this.findOne({ slug, isActive: true });
};

// Pre-remove middleware to handle children
categorySchema.pre('remove', async function(next) {
  // Move children to parent or make them root categories
  const children = await this.constructor.find({ parent: this._id });
  for (const child of children) {
    child.parent = this.parent;
    await child.save();
  }
  
  // Remove from parent's children array
  if (this.parent) {
    const parent = await this.constructor.findById(this.parent);
    if (parent) {
      parent.children = parent.children.filter(childId => 
        childId.toString() !== this._id.toString()
      );
      await parent.save();
    }
  }
  
  next();
});

export default mongoose.model('Category', categorySchema);
