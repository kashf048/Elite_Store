import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Star, ArrowLeft, Filter, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sampleWishlist, sampleProducts } from '../data/sampleData';

const WishlistPage = () => {
  const [wishlistItems, setWishlistItems] = useState(sampleWishlist);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('dateAdded');
  const [filterCategory, setFilterCategory] = useState('all');

  // Get all categories from wishlist items
  const categories = ['all', ...new Set(wishlistItems.map(item => item.product.category.toLowerCase()))];

  const removeFromWishlist = (itemId) => {
    setWishlistItems(prev => prev.filter(item => item.id !== itemId));
  };

  const addToCart = (product) => {
    console.log('Adding to cart:', product);
    // Here you would typically add to cart state/context
  };

  const addAllToCart = () => {
    wishlistItems.forEach(item => {
      console.log('Adding to cart:', item.product);
    });
  };

  const clearWishlist = () => {
    setWishlistItems([]);
  };

  // Filter and sort wishlist items
  const filteredAndSortedItems = wishlistItems
    .filter(item => filterCategory === 'all' || item.product.category.toLowerCase() === filterCategory)
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.product.name.localeCompare(b.product.name);
        case 'price':
          return (a.product.salePrice || a.product.price) - (b.product.salePrice || b.product.price);
        case 'rating':
          return b.product.rating - a.product.rating;
        case 'dateAdded':
        default:
          return new Date(b.dateAdded) - new Date(a.dateAdded);
      }
    });

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center py-16">
            <div className="w-24 h-24 gradient-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-4">Your Wishlist is Empty</h1>
            <p className="text-muted-foreground mb-8">
              Start adding products you love to your wishlist and keep track of items you want to purchase later.
            </p>
            <Link to="/products">
              <Button className="gradient-primary">
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/profile" className="inline-flex items-center text-primary hover:underline mb-4">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Profile
          </Link>
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">My Wishlist</h1>
              <p className="text-muted-foreground">
                {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved for later
              </p>
            </div>
            
            {wishlistItems.length > 0 && (
              <div className="flex items-center space-x-4 mt-4 md:mt-0">
                <Button
                  onClick={addAllToCart}
                  className="gradient-primary flex items-center"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add All to Cart
                </Button>
                <Button
                  onClick={clearWishlist}
                  variant="outline"
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  Clear Wishlist
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          {/* Category Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg bg-card text-foreground"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-border rounded-lg bg-card text-foreground"
            >
              <option value="dateAdded">Date Added</option>
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="rating">Rating</option>
            </select>
          </div>

          {/* View Mode */}
          <div className="flex items-center space-x-2 ml-auto">
            <div className="flex border border-border rounded-lg overflow-hidden">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-none"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-none"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Wishlist Items */}
        <div className={`${
          viewMode === 'grid' 
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
            : 'space-y-4'
        }`}>
          {filteredAndSortedItems.map((item) => (
            <div
              key={item.id}
              className={`bg-card border border-border rounded-xl overflow-hidden animate-scale-hover ${
                viewMode === 'list' ? 'flex items-center p-4' : 'p-4'
              }`}
            >
              {/* Product Image */}
              <div className={`relative ${viewMode === 'list' ? 'w-24 h-24 flex-shrink-0 mr-4' : 'w-full h-48 mb-4'}`}>
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="w-full h-full object-cover rounded-lg"
                />
                {item.product.salePrice && (
                  <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    Sale
                  </span>
                )}
                <button
                  onClick={() => removeFromWishlist(item.id)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-red-500 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Product Info */}
              <div className={`${viewMode === 'list' ? 'flex-1' : ''}`}>
                <div className={`${viewMode === 'list' ? 'flex items-center justify-between' : ''}`}>
                  <div className={`${viewMode === 'list' ? 'flex-1 mr-4' : ''}`}>
                    <Link
                      to={`/product/${item.product.id}`}
                      className="block hover:text-primary transition-colors"
                    >
                      <h3 className="font-semibold text-foreground mb-1 line-clamp-2">
                        {item.product.name}
                      </h3>
                    </Link>
                    
                    <p className="text-muted-foreground text-sm mb-2">{item.product.category}</p>
                    
                    {/* Rating */}
                    <div className="flex items-center space-x-1 mb-2">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < Math.floor(item.product.rating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-sm text-muted-foreground ml-1">
                        ({item.product.reviewCount})
                      </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center space-x-2 mb-3">
                      <span className="text-lg font-bold text-foreground">
                        ${item.product.salePrice || item.product.price}
                      </span>
                      {item.product.salePrice && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${item.product.price}
                        </span>
                      )}
                    </div>

                    {/* Date Added */}
                    <p className="text-xs text-muted-foreground mb-3">
                      Added on {new Date(item.dateAdded).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className={`${viewMode === 'list' ? 'flex flex-col space-y-2' : 'flex space-x-2'}`}>
                    <Button
                      onClick={() => addToCart(item.product)}
                      className="gradient-primary flex items-center"
                      size={viewMode === 'list' ? 'sm' : 'default'}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Button>
                    
                    <Link to={`/product/${item.product.id}`}>
                      <Button
                        variant="outline"
                        size={viewMode === 'list' ? 'sm' : 'default'}
                        className="w-full"
                      >
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredAndSortedItems.length === 0 && wishlistItems.length > 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              No items match your filters
            </h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your category or sort preferences
            </p>
            <Button
              onClick={() => {
                setFilterCategory('all');
                setSortBy('dateAdded');
              }}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Recommendations */}
        {wishlistItems.length > 0 && (
          <div className="mt-16 border-t border-border pt-16">
            <h2 className="text-2xl font-bold text-foreground mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {sampleProducts.slice(0, 4).map((product) => (
                <div key={product.id} className="bg-card border border-border rounded-xl p-4 animate-scale-hover">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  <Link
                    to={`/product/${product.id}`}
                    className="block hover:text-primary transition-colors"
                  >
                    <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-muted-foreground text-sm mb-2">{product.category}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground">
                      ${product.salePrice || product.price}
                    </span>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="p-2"
                        onClick={() => {
                          const newItem = {
                            id: Date.now(),
                            product: product,
                            dateAdded: new Date().toISOString().split('T')[0]
                          };
                          setWishlistItems(prev => [...prev, newItem]);
                        }}
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        className="gradient-primary p-2"
                        onClick={() => addToCart(product)}
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;

