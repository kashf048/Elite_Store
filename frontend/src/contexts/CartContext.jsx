import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';

const CartContext = createContext();

// Cart reducer
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };

    case 'SET_CART':
      return {
        ...state,
        items: action.payload.items || [],
        coupon: action.payload.coupon || null,
        lastUpdated: action.payload.lastUpdated || new Date(),
        loading: false
      };

    case 'ADD_TO_CART':
      const existingItem = state.items.find(item => 
        item.product._id === action.payload.productId && 
        item.selectedSize === action.payload.selectedSize &&
        item.selectedColor === action.payload.selectedColor
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item.product._id === action.payload.productId && 
            item.selectedSize === action.payload.selectedSize &&
            item.selectedColor === action.payload.selectedColor
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
          lastUpdated: new Date()
        };
      }

      return {
        ...state,
        items: [...state.items, action.payload],
        lastUpdated: new Date()
      };

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        items: state.items.filter(item => 
          !(item.product._id === action.payload.productId &&
            item.selectedSize === action.payload.selectedSize &&
            item.selectedColor === action.payload.selectedColor)
        ),
        lastUpdated: new Date()
      };

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.product._id === action.payload.productId &&
          item.selectedSize === action.payload.selectedSize &&
          item.selectedColor === action.payload.selectedColor
            ? { ...item, quantity: Math.max(0, action.payload.quantity) }
            : item
        ).filter(item => item.quantity > 0),
        lastUpdated: new Date()
      };

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        coupon: null,
        lastUpdated: new Date()
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };

    default:
      return state;
  }
};

// Initial state
const initialState = {
  items: [],
  coupon: null,
  loading: false,
  error: null,
  lastUpdated: null
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { isLoggedIn, user } = useAuth();
  const { notifyAPI } = useNotification();

  // Load cart from backend or localStorage
  useEffect(() => {
    const loadCart = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      try {
        if (isLoggedIn && user) {
          // Load from backend
          const response = await cartAPI.getCart();
          if (response.success) {
            dispatch({ type: 'SET_CART', payload: response.data });
          }
        } else {
          // Load from localStorage
          const savedCart = localStorage.getItem('cart');
          if (savedCart) {
            try {
              const parsedCart = JSON.parse(savedCart);
              dispatch({ type: 'SET_CART', payload: { items: parsedCart } });
            } catch (error) {
              console.error('Error loading cart from localStorage:', error);
              dispatch({ type: 'SET_ERROR', payload: 'Failed to load cart' });
            }
          }
        }
      } catch (error) {
        console.error('Error loading cart:', error);
        dispatch({ type: 'SET_ERROR', payload: error.message });
      }
    };

    loadCart();
  }, [isLoggedIn, user]);

  // Save cart to localStorage when not logged in
  useEffect(() => {
    if (!isLoggedIn && state.items.length > 0) {
      localStorage.setItem('cart', JSON.stringify(state.items));
    }
  }, [state.items, isLoggedIn]);

  // Helper functions
  const addToCart = async (product, quantity = 1, selectedSize = null, selectedColor = null) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      if (isLoggedIn && user) {
        // Add to backend
        const response = await cartAPI.addToCart({
          productId: product._id || product.id,
          quantity,
          selectedSize,
          selectedColor
        });

        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
          notifyAPI('cartAdd', true);
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message });
          notifyAPI('cartAdd', false, response.message);
        }
      } else {
        // Add to local state
        const cartItem = {
          product: {
            _id: product._id || product.id,
            name: product.name,
            price: product.price,
            salePrice: product.salePrice,
            image: product.image,
            countInStock: product.countInStock
          },
          quantity,
          selectedSize,
          selectedColor,
          addedAt: new Date().toISOString()
        };
        
        dispatch({ type: 'ADD_TO_CART', payload: cartItem });
        notifyAPI('cartAdd', true);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      notifyAPI('cartAdd', false, error.message);
    }
  };

  const removeFromCart = async (productId, selectedSize = null, selectedColor = null) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      if (isLoggedIn && user) {
        // Remove from backend
        const response = await cartAPI.removeFromCart(productId, selectedSize, selectedColor);
        
        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
          notifyAPI('cartRemove', true);
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message });
          notifyAPI('cartRemove', false, response.message);
        }
      } else {
        // Remove from local state
        dispatch({ type: 'REMOVE_FROM_CART', payload: { productId, selectedSize, selectedColor } });
        notifyAPI('cartRemove', true);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      notifyAPI('cartRemove', false, error.message);
    }
  };

  const updateQuantity = async (productId, quantity, selectedSize = null, selectedColor = null) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      if (isLoggedIn && user) {
        // Update in backend
        const response = await cartAPI.updateCartItem(productId, {
          quantity,
          selectedSize,
          selectedColor
        });
        
        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message });
        }
      } else {
        // Update in local state
        dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity, selectedSize, selectedColor } });
      }
    } catch (error) {
      console.error('Error updating cart:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const clearCart = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      if (isLoggedIn && user) {
        // Clear backend cart
        const response = await cartAPI.clearCart();
        
        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message });
        }
      } else {
        // Clear local cart
        dispatch({ type: 'CLEAR_CART' });
        localStorage.removeItem('cart');
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const applyCoupon = async (couponCode) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      if (isLoggedIn && user) {
        const response = await cartAPI.applyCoupon({ couponCode });
        
        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
          return { success: true, message: response.message };
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message });
          return { success: false, error: response.message };
        }
      } else {
        return { success: false, error: 'Please login to apply coupons' };
      }
    } catch (error) {
      console.error('Error applying coupon:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { success: false, error: error.message };
    }
  };

  const removeCoupon = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });

      if (isLoggedIn && user) {
        const response = await cartAPI.removeCoupon();
        
        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
        } else {
          dispatch({ type: 'SET_ERROR', payload: response.message });
        }
      }
    } catch (error) {
      console.error('Error removing coupon:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const getCartTotal = () => {
    return state.items.reduce((total, item) => {
      const price = item.product.salePrice || item.product.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const getCartItemsCount = () => {
    return state.items.reduce((count, item) => count + item.quantity, 0);
  };

  const isInCart = (productId, selectedSize = null, selectedColor = null) => {
    return state.items.some(item => 
      item.product._id === productId && 
      item.selectedSize === selectedSize &&
      item.selectedColor === selectedColor
    );
  };

  const syncCart = async () => {
    if (isLoggedIn && user) {
      try {
        const response = await cartAPI.syncCart();
        if (response.success) {
          dispatch({ type: 'SET_CART', payload: response.data });
        }
      } catch (error) {
        console.error('Error syncing cart:', error);
      }
    }
  };

  const value = {
    items: state.items,
    coupon: state.coupon,
    loading: state.loading,
    error: state.error,
    lastUpdated: state.lastUpdated,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
    getCartTotal,
    getCartItemsCount,
    isInCart,
    syncCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};