import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '../contexts/CartContext';

const CartDropdown = ({ isOpen, onClose }) => {
  const { items, updateQuantity, removeFromCart, getCartTotal } = useCart();

  if (!isOpen) return null;

  const handleQuantityChange = (cartId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartId);
    } else {
      updateQuantity(cartId, newQuantity);
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-96 bg-card border border-border rounded-xl shadow-lg z-50 animate-scale-up">
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Shopping Cart</h3>
        <p className="text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? 'item' : 'items'} in your cart
        </p>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {items.length === 0 ? (
          <div className="p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">Your cart is empty</h4>
            <p className="text-muted-foreground mb-4">Add some products to get started</p>
            <Link to="/products" onClick={onClose}>
              <Button className="gradient-primary">
                Continue Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {items.map((item, index) => {
              // Create a unique key that combines multiple identifiers
              const productId = item.product?._id || item.product?.id;
              const uniqueKey = productId 
                ? `${productId}-${item.selectedSize || 'no-size'}-${item.selectedColor || 'no-color'}-${index}`
                : `cart-item-${index}-${Date.now()}`;
              
              return (
              <div key={uniqueKey} className="flex items-center space-x-3 p-3 bg-background rounded-lg">
                <img
                  src={item.product?.image || item.image}
                  alt={item.product?.name || item.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground truncate">{item.product?.name || item.name}</h4>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    {item.selectedSize && (
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                        {item.selectedSize}
                      </span>
                    )}
                    {item.selectedColor && (
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                        {item.selectedColor}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuantityChange(item.product?._id || item.product?.id, item.quantity - 1)}
                        className="w-8 h-8 p-0"
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center font-medium text-foreground">
                        {item.quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuantityChange(item.product?._id || item.product?.id, item.quantity + 1)}
                        className="w-8 h-8 p-0"
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-foreground">
                        ${((item.product?.salePrice || item.product?.price || item.salePrice || item.price) * item.quantity).toFixed(2)}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFromCart(item.product?._id || item.product?.id)}
                        className="w-8 h-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between mb-4">
            <span className="text-lg font-semibold text-foreground">Total:</span>
            <span className="text-xl font-bold gradient-text">
              ${getCartTotal().toFixed(2)}
            </span>
          </div>
          
          <div className="space-y-2">
            <Link to="/cart" onClick={onClose} className="block">
              <Button variant="outline" className="w-full">
                View Cart
              </Button>
            </Link>
            <Link to="/checkout" onClick={onClose} className="block">
              <Button className="w-full gradient-primary">
                Checkout
              </Button>
            </Link>
          </div>
          
          <div className="mt-3 text-center">
            <Link 
              to="/products" 
              onClick={onClose}
              className="text-sm text-primary hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartDropdown;

