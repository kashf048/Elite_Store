import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Plus, Edit, Trash2, Eye, Star, Package, 
  DollarSign, Tag, Image, X, Save, Upload, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Modal from '../../components/Modal';
import AdminLayout from '../../components/AdminLayout';
import EnhancedProductForm from '../../components/EnhancedProductForm';
import { useCRUD } from '../../hooks/useCRUD';
import { useNotification } from '../../contexts/NotificationContext';
import { categoriesAPI } from '../../services/api';

const AdminProducts = () => {
  // CRUD operations with notifications
  const {
    getAll: getProducts,
    getOne: getProduct,
    create: createProduct,
    update: updateProduct,
    remove: deleteProduct,
    bulkUpdate: bulkUpdateProducts,
    bulkDelete: bulkDeleteProducts,
    loading,
    error
  } = useCRUD('/admin/products', 'Product');

  const { notifyAPI } = useNotification();

  // State management
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isBulkActionMode, setIsBulkActionMode] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    salePrice: '',
    category: '',
    description: '',
    images: [],
    stock: 0,
    status: 'active',
    featured: false,
    isNewProduct: true,
    isOnSale: false
  });

  // Load products and categories on component mount
  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await getProducts({ 
        page: 1, 
        limit: 100,
        includeInactive: true 
      });
      setProducts(response.data || []);
    } catch (err) {
      console.error('Failed to load products:', err);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      setCategories(response.data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  // CRUD Operations with live sync
  const handleAddProduct = async () => {
    try {
      const productData = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        salePrice: newProduct.salePrice ? parseFloat(newProduct.salePrice) : undefined,
        stock: parseInt(newProduct.stock)
      };

      const response = await createProduct(productData);
      
      // Update local state immediately for live sync
      setProducts(prev => [response.data, ...prev]);
      
      // Reset form
      setNewProduct({
        name: '',
        price: '',
        salePrice: '',
        category: '',
        description: '',
        images: [],
        stock: 0,
        status: 'active',
        featured: false,
        isNewProduct: true,
        isOnSale: false
      });
      
      setIsAddModalOpen(false);
    } catch (err) {
      console.error('Failed to add product:', err);
    }
  };

  const handleEditProduct = async () => {
    try {
      const productData = {
        ...selectedProduct,
        price: parseFloat(selectedProduct.price),
        salePrice: selectedProduct.salePrice ? parseFloat(selectedProduct.salePrice) : undefined,
        stock: parseInt(selectedProduct.stock)
      };

      const response = await updateProduct(selectedProduct._id, productData);
      
      // Update local state immediately for live sync
      setProducts(prev => prev.map(product => 
        product._id === selectedProduct._id ? response.data : product
      ));
      
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Failed to update product:', err);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(productId);
        
        // Update local state immediately for live sync
        setProducts(prev => prev.filter(product => product._id !== productId));
      } catch (err) {
        console.error('Failed to delete product:', err);
      }
    }
  };

  // Bulk operations
  const handleBulkDelete = async () => {
    if (selectedProducts.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedProducts.length} products?`)) {
      try {
        await bulkDeleteProducts({ productIds: selectedProducts });
        
        // Update local state immediately for live sync
        setProducts(prev => prev.filter(product => !selectedProducts.includes(product._id)));
        setSelectedProducts([]);
        setIsBulkActionMode(false);
      } catch (err) {
        console.error('Failed to bulk delete products:', err);
      }
    }
  };

  const handleBulkUpdate = async (updateData) => {
    if (selectedProducts.length === 0) return;
    
    try {
      await bulkUpdateProducts({ 
        productIds: selectedProducts, 
        updateData 
      });
      
      // Update local state immediately for live sync
      setProducts(prev => prev.map(product => 
        selectedProducts.includes(product._id) 
          ? { ...product, ...updateData }
          : product
      ));
      
      setSelectedProducts([]);
      setIsBulkActionMode(false);
    } catch (err) {
      console.error('Failed to bulk update products:', err);
    }
  };

  // Selection handlers
  const handleSelectProduct = (productId) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleSelectAll = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map(product => product._id));
    }
  };

  // Modal handlers
  const openEditModal = (product) => {
    setSelectedProduct({ ...product });
    setIsEditModalOpen(true);
  };

  const openViewModal = (product) => {
    setSelectedProduct(product);
    setIsViewModalOpen(true);
  };

  // Filtering logic
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || 
                           product.category?.name?.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  // Statistics
  const stats = {
    total: products.length,
    inStock: products.filter(p => p.stock > 0).length,
    featured: products.filter(p => p.featured).length,
    categories: categories.length
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Product Management</h1>
              <p className="text-muted-foreground">Manage your product catalog with live sync</p>
            </div>
            <div className="flex items-center space-x-2 mt-4 md:mt-0">
              {isBulkActionMode && (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => handleBulkUpdate({ status: 'active' })}
                    disabled={selectedProducts.length === 0}
                  >
                    Activate Selected
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleBulkUpdate({ status: 'inactive' })}
                    disabled={selectedProducts.length === 0}
                  >
                    Deactivate Selected
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleBulkDelete}
                    disabled={selectedProducts.length === 0}
                  >
                    Delete Selected ({selectedProducts.length})
                  </Button>
                </div>
              )}
              <Button
                variant={isBulkActionMode ? "default" : "outline"}
                onClick={() => {
                  setIsBulkActionMode(!isBulkActionMode);
                  setSelectedProducts([]);
                }}
              >
                {isBulkActionMode ? 'Exit Bulk Mode' : 'Bulk Actions'}
              </Button>
              <Button 
                onClick={() => setIsAddModalOpen(true)}
                className="gradient-primary flex items-center"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Add Product
              </Button>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-card border border-border rounded-xl p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Category Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 border border-border rounded-lg bg-card text-foreground"
                >
                  <option value="all">All Categories</option>
                  {categories.map(category => (
                    <option key={category._id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Products</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{stats.inStock}</p>
                <p className="text-sm text-muted-foreground">In Stock</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{stats.featured}</p>
                <p className="text-sm text-muted-foreground">Featured</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{stats.categories}</p>
                <p className="text-sm text-muted-foreground">Categories</p>
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background border-b border-border">
                  <tr>
                    {isBulkActionMode && (
                      <th className="text-left p-4 font-semibold text-foreground">
                        <input
                          type="checkbox"
                          checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                          onChange={handleSelectAll}
                          className="rounded border-border"
                        />
                      </th>
                    )}
                    <th className="text-left p-4 font-semibold text-foreground">Product</th>
                    <th className="text-left p-4 font-semibold text-foreground">Category</th>
                    <th className="text-left p-4 font-semibold text-foreground">Price</th>
                    <th className="text-left p-4 font-semibold text-foreground">Rating</th>
                    <th className="text-left p-4 font-semibold text-foreground">Stock</th>
                    <th className="text-left p-4 font-semibold text-foreground">Status</th>
                    <th className="text-left p-4 font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product._id} className="border-b border-border hover:bg-background/50 transition-colors">
                      {isBulkActionMode && (
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(product._id)}
                            onChange={() => handleSelectProduct(product._id)}
                            className="rounded border-border"
                          />
                        </td>
                      )}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={product.image || product.images?.[0]?.url || '/placeholder-product.jpg'}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                          <div>
                            <p className="font-medium text-foreground">{product.name}</p>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs">
                          {product.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div>
                          <span className="font-semibold text-foreground">
                            ${product.salePrice || product.price}
                          </span>
                          {product.salePrice && (
                            <span className="text-sm text-muted-foreground line-through ml-2">
                              ${product.price}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-foreground">{product.rating?.average || 0}</span>
                          <span className="text-muted-foreground text-sm">
                            ({product.rating?.count || 0})
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.stock > 0 
                            ? 'text-green-600 bg-green-100 dark:bg-green-900/20'
                            : 'text-red-600 bg-red-100 dark:bg-red-900/20'
                        }`}>
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            product.status === 'active'
                              ? 'text-green-600 bg-green-100 dark:bg-green-900/20'
                              : 'text-gray-600 bg-gray-100 dark:bg-gray-900/20'
                          }`}>
                            {product.status}
                          </span>
                          {product.featured && (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openViewModal(product)}
                            className="flex items-center"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(product)}
                            className="flex items-center"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteProduct(product._id)}
                            className="flex items-center text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No products found</h3>
                <p className="text-muted-foreground">
                  {searchTerm || categoryFilter !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Start by adding your first product'
                  }
                </p>
              </div>
            )}
          </div>

          {/* Add Product Modal */}
          {isAddModalOpen && (
            <EnhancedProductForm
              product={newProduct}
              setProduct={setNewProduct}
              onSubmit={handleAddProduct}
              onClose={() => setIsAddModalOpen(false)}
              title="Add New Product"
              submitText="Add Product"
              categories={categories}
            />
          )}

          {/* Edit Product Modal */}
          {isEditModalOpen && selectedProduct && (
            <EnhancedProductForm
              product={selectedProduct}
              setProduct={setSelectedProduct}
              onSubmit={handleEditProduct}
              onClose={() => setIsEditModalOpen(false)}
              title="Edit Product"
              submitText="Save Changes"
              categories={categories}
            />
          )}

          {/* View Product Modal */}
          <Modal isOpen={isViewModalOpen} onClose={() => setIsViewModalOpen(false)}>
            {selectedProduct && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-foreground">Product Details</h2>
                  <button
                    onClick={() => setIsViewModalOpen(false)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <img
                      src={selectedProduct.image || selectedProduct.images?.[0]?.url || '/placeholder-product.jpg'}
                      alt={selectedProduct.name}
                      className="w-full h-64 object-cover rounded-lg mb-4"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-foreground text-xl mb-2">
                        {selectedProduct.name}
                      </h3>
                      <p className="text-muted-foreground">{selectedProduct.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Category:</span>
                        <p className="font-medium text-foreground">{selectedProduct.category?.name || 'Uncategorized'}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Price:</span>
                        <p className="font-medium text-foreground">
                          ${selectedProduct.salePrice || selectedProduct.price}
                          {selectedProduct.salePrice && (
                            <span className="text-muted-foreground line-through ml-2">
                              ${selectedProduct.price}
                            </span>
                          )}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Rating:</span>
                        <p className="font-medium text-foreground">
                          {selectedProduct.rating?.average || 0} ({selectedProduct.rating?.count || 0} reviews)
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Stock:</span>
                        <p className={`font-medium ${
                          selectedProduct.stock > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {selectedProduct.stock > 0 ? `${selectedProduct.stock} in stock` : 'Out of Stock'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 pt-4">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        selectedProduct.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {selectedProduct.status}
                      </span>
                      {selectedProduct.featured && (
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                          Featured Product
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Modal>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;