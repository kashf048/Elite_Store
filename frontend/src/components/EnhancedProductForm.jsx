import React, { useState } from 'react';
import { 
  Package, Tag, DollarSign, Image, Upload, X, Plus, 
  Trash2, Star, Eye, EyeOff, Save, AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const EnhancedProductForm = ({ 
  product, 
  setProduct, 
  onSubmit, 
  onClose, 
  title, 
  submitText = "Save Product",
  isLoading = false 
}) => {
  const [activeTab, setActiveTab] = useState('basic');
  const [imageUrls, setImageUrls] = useState(product.images || [product.image || '']);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [errors, setErrors] = useState({});

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: Package },
    { id: 'pricing', label: 'Pricing', icon: DollarSign },
    { id: 'images', label: 'Images', icon: Image },
    { id: 'details', label: 'Details', icon: Star }
  ];

  const categories = [
    'Electronics',
    'Fashion',
    'Home & Garden',
    'Beauty',
    'Sports & Fitness',
    'Food & Beverage'
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!product.name?.trim()) newErrors.name = 'Product name is required';
    if (!product.category) newErrors.category = 'Category is required';
    if (!product.price || product.price <= 0) newErrors.price = 'Valid price is required';
    if (!product.description?.trim()) newErrors.description = 'Description is required';
    if (imageUrls.length === 0 || !imageUrls[0]) newErrors.images = 'At least one image is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      const updatedProduct = {
        ...product,
        images: imageUrls.filter(url => url.trim()),
        image: imageUrls[0] // Set primary image
      };
      onSubmit(updatedProduct);
    }
  };

  const addImageUrl = () => {
    if (newImageUrl.trim()) {
      setImageUrls([...imageUrls, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const removeImage = (index) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };

  const moveImage = (index, direction) => {
    const newUrls = [...imageUrls];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex >= 0 && targetIndex < newUrls.length) {
      [newUrls[index], newUrls[targetIndex]] = [newUrls[targetIndex], newUrls[index]];
      setImageUrls(newUrls);
    }
  };

  const renderBasicInfo = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            <Package className="w-4 h-4 inline mr-2" />
            Product Name *
          </label>
          <Input
            value={product.name || ''}
            onChange={(e) => setProduct({ ...product, name: e.target.value })}
            placeholder="Enter product name"
            className={errors.name ? 'border-red-500' : ''}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            <Tag className="w-4 h-4 inline mr-2" />
            Category *
          </label>
          <select
            value={product.category || ''}
            onChange={(e) => setProduct({ ...product, category: e.target.value })}
            className={`w-full px-3 py-2 border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
              errors.category ? 'border-red-500' : 'border-border'
            }`}
          >
            <option value="">Select category</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          {errors.category && (
            <p className="text-red-500 text-sm mt-1 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.category}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Product Description *
        </label>
        <textarea
          value={product.description || ''}
          onChange={(e) => setProduct({ ...product, description: e.target.value })}
          placeholder="Enter detailed product description"
          rows={6}
          className={`w-full px-3 py-2 border rounded-lg bg-card text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary ${
            errors.description ? 'border-red-500' : 'border-border'
          }`}
        />
        {errors.description && (
          <p className="text-red-500 text-sm mt-1 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.description}
          </p>
        )}
      </div>
    </div>
  );

  const renderPricing = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            <DollarSign className="w-4 h-4 inline mr-2" />
            Regular Price *
          </label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={product.price || ''}
            onChange={(e) => setProduct({ ...product, price: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
            className={errors.price ? 'border-red-500' : ''}
          />
          {errors.price && (
            <p className="text-red-500 text-sm mt-1 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.price}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Sale Price (Optional)
          </label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={product.salePrice || ''}
            onChange={(e) => setProduct({ ...product, salePrice: parseFloat(e.target.value) || null })}
            placeholder="0.00"
          />
          <p className="text-muted-foreground text-sm mt-1">
            Leave empty if not on sale
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Stock Quantity
          </label>
          <Input
            type="number"
            min="0"
            value={product.stock || ''}
            onChange={(e) => setProduct({ ...product, stock: parseInt(e.target.value) || 0 })}
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            SKU (Optional)
          </label>
          <Input
            value={product.sku || ''}
            onChange={(e) => setProduct({ ...product, sku: e.target.value })}
            placeholder="Product SKU"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Weight (kg)
          </label>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={product.weight || ''}
            onChange={(e) => setProduct({ ...product, weight: parseFloat(e.target.value) || 0 })}
            placeholder="0.00"
          />
        </div>
      </div>
    </div>
  );

  const renderImages = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          <Image className="w-4 h-4 inline mr-2" />
          Product Images *
        </label>
        <p className="text-muted-foreground text-sm mb-4">
          Add multiple images for your product. The first image will be the primary image.
        </p>
        
        {/* Add new image */}
        <div className="flex space-x-2 mb-4">
          <Input
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="Enter image URL"
            className="flex-1"
          />
          <Button onClick={addImageUrl} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
          <Button variant="outline" onClick={() => document.getElementById('file-upload').click()}>
            <Upload className="w-4 h-4 mr-2" />
            Upload
          </Button>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files);
              files.forEach(file => {
                const reader = new FileReader();
                reader.onload = (event) => {
                  setImageUrls(prev => [...prev, event.target.result]);
                };
                reader.readAsDataURL(file);
              });
            }}
          />
        </div>

        {errors.images && (
          <p className="text-red-500 text-sm mb-4 flex items-center">
            <AlertCircle className="w-4 h-4 mr-1" />
            {errors.images}
          </p>
        )}

        {/* Image list */}
        <div className="space-y-3">
          {imageUrls.map((url, index) => (
            <div key={`variant-${index}`} className="flex items-center space-x-3 p-3 border border-border rounded-lg">
              <div className="flex-shrink-0">
                {url ? (
                  <img src={url} alt={`Product ${index + 1}`} className="w-16 h-16 object-cover rounded" />
                ) : (
                  <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
                    <Image className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <Input
                  value={url}
                  onChange={(e) => {
                    const newUrls = [...imageUrls];
                    newUrls[index] = e.target.value;
                    setImageUrls(newUrls);
                  }}
                  placeholder="Image URL"
                />
              </div>
              
              <div className="flex items-center space-x-1">
                {index === 0 && (
                  <span className="px-2 py-1 bg-primary text-primary-foreground text-xs rounded">
                    Primary
                  </span>
                )}
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => moveImage(index, 'up')}
                  disabled={index === 0}
                >
                  ↑
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => moveImage(index, 'down')}
                  disabled={index === imageUrls.length - 1}
                >
                  ↓
                </Button>
                
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => removeImage(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDetails = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Brand
          </label>
          <Input
            value={product.brand || ''}
            onChange={(e) => setProduct({ ...product, brand: e.target.value })}
            placeholder="Product brand"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Model
          </label>
          <Input
            value={product.model || ''}
            onChange={(e) => setProduct({ ...product, model: e.target.value })}
            placeholder="Product model"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Tags (comma-separated)
        </label>
        <Input
          value={product.tags?.join(', ') || ''}
          onChange={(e) => setProduct({ 
            ...product, 
            tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag) 
          })}
          placeholder="tag1, tag2, tag3"
        />
        <p className="text-muted-foreground text-sm mt-1">
          Add tags to help customers find your product
        </p>
      </div>

      <div className="flex items-center space-x-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={product.featured || false}
            onChange={(e) => setProduct({ ...product, featured: e.target.checked })}
            className="w-4 h-4 text-primary border-border rounded"
          />
          <span className="text-sm font-medium text-foreground">Featured Product</span>
        </label>

        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={product.active !== false}
            onChange={(e) => setProduct({ ...product, active: e.target.checked })}
            className="w-4 h-4 text-primary border-border rounded"
          />
          <span className="text-sm font-medium text-foreground">Active</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground">{title}</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-border">
          <div className="flex space-x-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'basic' && renderBasicInfo()}
          {activeTab === 'pricing' && renderPricing()}
          {activeTab === 'images' && renderImages()}
          {activeTab === 'details' && renderDetails()}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border bg-muted/20">
          <div className="text-sm text-muted-foreground">
            * Required fields
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={isLoading}
              className="gradient-primary"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {submitText}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedProductForm;

