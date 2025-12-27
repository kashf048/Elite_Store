import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '../contexts/CartContext';

const ProductCard = ({ product, className = '' }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart, isInCart } = useCart();
  const navigate = useNavigate();

  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setIsAdding(true);
    try {
      addToCart(product, 1);
      setTimeout(() => setIsAdding(false), 1000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setIsAdding(false);
    }
  };

  const handleViewProduct = (e) => {
    e.stopPropagation();
    navigate(`/product/${product.id}`);
  };

  const inCart = isInCart(product.id);

  const renderStars = (rating) =>
    Array.from({ length: 5 }, (_, index) => (
      <Star
        key={`star-${index}-${rating}`}
        className={`w-4 h-4 ${
          index < Math.floor(rating)
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300'
        }`}
      />
    ));

  return (
    <div
      onClick={() => navigate(`/product/${product.id}`)}
      className={`group relative bg-card border border-border rounded-xl overflow-hidden animate-scale-hover shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer ${className}`}
    >
      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden">
        {!imageLoaded && <div className="absolute inset-0 skeleton rounded-t-xl" />}
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setImageLoaded(true)}
        />

        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
          <Button
            size="sm"
            variant="secondary"
            className={`bg-white/90 hover:bg-white text-gray-900 transition-all duration-200 ${
              isAdding ? 'scale-95' : ''
            }`}
            onClick={handleAddToCart}
            disabled={isAdding}
          >
            {isAdding ? (
              <>
                <div className="w-4 h-4 mr-1 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
                Adding...
              </>
            ) : inCart ? (
              <>
                <Check className="w-4 h-4 mr-1" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add to Cart
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant="secondary"
            className="bg-white/90 hover:bg-white text-gray-900"
            onClick={handleViewProduct}
          >
            <Eye className="w-4 h-4" />
          </Button>
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            isWishlisted
              ? 'bg-primary text-primary-foreground'
              : 'bg-white/80 hover:bg-white text-gray-600 hover:text-primary'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Sale Badge */}
        {product.salePrice && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground px-2 py-1 rounded-md text-xs font-medium">
            Sale
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 space-y-2">
        <h3 className="font-medium text-foreground line-clamp-2 hover:text-primary transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">{renderStars(product.rating)}</div>
          <span className="text-sm text-muted-foreground">
            ({product.reviewCount || 0})
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center space-x-2">
          <span className="text-lg font-semibold text-foreground">
            ${product.salePrice || product.price}
          </span>
          {product.salePrice && (
            <span className="text-sm text-muted-foreground line-through">
              ${product.price}
            </span>
          )}
        </div>

        {/* Category */}
        <div className="text-sm text-muted-foreground">{product.category}</div>
      </div>
    </div>
  );
};

export default ProductCard;
