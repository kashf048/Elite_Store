import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '../contexts/CartContext';

const CartPage = () => {
  const { items, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();

  const [promoCode, setPromoCode] = useState('');
  const [message, setMessage] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);

  const shipping = items.length > 0 ? 10 : 0;
  const tax = getCartTotal() * 0.08; // 8% tax
  const subtotal = getCartTotal();

  const validCodes = {
    SAVE10: 10,
    DISCOUNT20: 20,
    WELCOME5: 5,
  };

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();

    if (discountApplied) {
      setMessage('Promo code already applied ✅');
      return;
    }

    if (validCodes[code]) {
      setDiscountPercent(validCodes[code]);
      setDiscountApplied(true);
      setMessage(`🎉 ${validCodes[code]}% discount applied successfully!`);
    } else {
      setMessage('❌ Invalid promo code');
    }
  };

  const discountAmount = (subtotal * discountPercent) / 100;
  const total = subtotal - discountAmount + shipping + tax;

  const handleQuantityChange = (cartId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(cartId);
    } else {
      updateQuantity(cartId, newQuantity);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-md mx-auto text-center py-16">
            <ShoppingBag className="w-24 h-24 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-foreground mb-4">Your cart is empty</h1>
            <p className="text-muted-foreground mb-8">
              Looks like you haven't added any items to your cart yet.
            </p>
            <Link to="/products">
              <Button className="gradient-primary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Continue Shopping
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
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">Shopping Cart</h1>
          <Button 
            variant="outline" 
            onClick={clearCart}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Clear Cart
          </Button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item, index) => {
              // Create a unique key that combines multiple identifiers
              const productId = item.product?._id || item.product?.id;
              const uniqueKey = productId 
                ? `${productId}-${item.selectedSize || 'no-size'}-${item.selectedColor || 'no-color'}-${index}`
                : `cart-item-${index}-${Date.now()}`;
              
              return (
              <div key={uniqueKey} className="bg-card border border-border rounded-lg p-6 animate-slide-up">
                <div className="flex items-center space-x-4">
                  <img
                    src={item.product?.image || item.image}
                    alt={item.product?.name || item.name}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">{item.product?.name || item.name}</h3>
                    <p className="text-muted-foreground">{item.product?.category || item.category}</p>

                    <div className="flex items-center space-x-2 mt-1">
                      {item.selectedSize && (
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                          Size: {item.selectedSize}
                        </span>
                      )}
                      {item.selectedColor && (
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                          Color: {item.selectedColor}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 mt-2">
                      <p className="text-lg font-bold text-foreground">
                        ${((item.product?.salePrice || item.product?.price || item.salePrice || item.price) * item.quantity).toFixed(2)}
                      </p>
                      {(item.product?.salePrice || item.salePrice) && (
                        <p className="text-sm text-muted-foreground line-through">
                          ${((item.product?.price || item.price) * item.quantity).toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleQuantityChange(item.product?._id || item.product?.id, item.quantity - 1)}
                      className="w-8 h-8 p-0"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="px-4 py-2 font-medium min-w-[3rem] text-center">
                      {item.quantity}
                    </span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleQuantityChange(item.product?._id || item.product?.id, item.quantity + 1)}
                      className="w-8 h-8 p-0"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Item Total */}
                  <div className="text-right">
                    <p className="text-lg font-bold text-foreground">
                      ${((item.product?.salePrice || item.product?.price || item.salePrice || item.price) * item.quantity).toFixed(2)}
                    </p>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => removeFromCart(item.product?._id || item.product?.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 mt-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-foreground mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({items.length} items)</span>
                  <span className="font-medium text-foreground">${subtotal.toFixed(2)}</span>
                </div>
                {discountApplied && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({discountPercent}%)</span>
                    <span>- ${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium text-foreground">${shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium text-foreground">${tax.toFixed(2)}</span>
                </div>
                <hr className="border-border" />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="font-bold gradient-text">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Promo Code Section */}
              <div className="mt-6 pt-6 border-t border-border">
                <h3 className="font-medium text-foreground mb-3">Promo Code</h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 px-3 py-2 border border-border rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                  <Button variant="outline" onClick={handleApplyPromo}>
                    Apply
                  </Button>
                </div>
                {message && (
                  <p
                    className={`mt-2 text-sm ${
                      message.includes('🎉')
                        ? 'text-green-600'
                        : 'text-red-500'
                    }`}
                  >
                    {message}
                  </p>
                )}
              </div>

              {/* Security Badge */}
              <div className="mt-6 pt-6 border-t border-border text-center">
                <p className="text-sm text-muted-foreground">
                  🔒 Secure checkout with SSL encryption
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
