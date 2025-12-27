import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { wishlistAPI } from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { isLoggedIn, user } = useAuth();

  // Load wishlist from backend or localStorage
  useEffect(() => {
    const loadWishlist = async () => {
      setLoading(true);
      setError(null);
      
      try {
        if (isLoggedIn && user) {
          // Load from backend
          const response = await wishlistAPI.getWishlist();
          if (response.success) {
            setWishlist(response.data.products || []);
          } else {
            setError(response.message);
          }
        } else {
          // Load from localStorage
          const saved = localStorage.getItem('wishlist');
          const parsed = saved ? JSON.parse(saved) : [];
          setWishlist(Array.isArray(parsed) ? parsed : []);
        }
      } catch (error) {
        console.error('Error loading wishlist:', error);
        setError(error.message);
        
        // Fallback to localStorage
        try {
          const saved = localStorage.getItem('wishlist');
          const parsed = saved ? JSON.parse(saved) : [];
          setWishlist(Array.isArray(parsed) ? parsed : []);
        } catch (localError) {
          console.error('Failed to parse wishlist from localStorage:', localError);
          setWishlist([]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadWishlist();
  }, [isLoggedIn, user]);

  // Save wishlist to localStorage when not logged in
  useEffect(() => {
    if (!isLoggedIn && wishlist.length > 0) {
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }
  }, [wishlist, isLoggedIn]);

  const addToWishlist = async (product) => {
    try {
      setLoading(true);
      setError(null);

      if (isLoggedIn && user) {
        // Add to backend
        const response = await wishlistAPI.addToWishlist({
          productId: product._id || product.id
        });

        if (response.success) {
          setWishlist(response.data.products || []);
          toast.success('Added to wishlist');
        } else {
          setError(response.message);
          toast.error(response.message);
        }
      } else {
        // Add to local state
        const exists = wishlist.find((item) => (item._id || item.id) === (product._id || product.id));
        if (exists) {
          toast.info('Item is already in your wishlist');
          return;
        }
        
        const updatedWishlist = [...wishlist, product];
        setWishlist(updatedWishlist);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      setError(error.message);
      toast.error('Failed to add to wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      setLoading(true);
      setError(null);

      if (isLoggedIn && user) {
        // Remove from backend
        const response = await wishlistAPI.removeFromWishlist(productId);
        
        if (response.success) {
          setWishlist(response.data.products || []);
          toast.success('Removed from wishlist');
        } else {
          setError(response.message);
          toast.error(response.message);
        }
      } else {
        // Remove from local state
        const updated = wishlist.filter((item) => (item._id || item.id) !== productId);
        setWishlist(updated);
        toast.success('Removed from wishlist');
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      setError(error.message);
      toast.error('Failed to remove from wishlist');
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => (item._id || item.id) === productId);
  };

  const clearWishlist = async () => {
    try {
      setLoading(true);
      setError(null);

      if (isLoggedIn && user) {
        // Clear backend wishlist
        const response = await wishlistAPI.clearWishlist();
        
        if (response.success) {
          setWishlist([]);
          toast.success('Wishlist cleared');
        } else {
          setError(response.message);
          toast.error(response.message);
        }
      } else {
        // Clear local wishlist
        setWishlist([]);
        localStorage.removeItem('wishlist');
        toast.success('Wishlist cleared');
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      setError(error.message);
      toast.error('Failed to clear wishlist');
    } finally {
      setLoading(false);
    }
  };

  const moveToCart = async (productId, itemData = {}) => {
    try {
      setLoading(true);
      setError(null);

      if (isLoggedIn && user) {
        const response = await wishlistAPI.moveToCart(productId, itemData);
        
        if (response.success) {
          // Remove from wishlist after successful move
          await removeFromWishlist(productId);
          toast.success('Moved to cart');
          return { success: true };
        } else {
          setError(response.message);
          toast.error(response.message);
          return { success: false, error: response.message };
        }
      } else {
        toast.error('Please login to move items to cart');
        return { success: false, error: 'Please login to move items to cart' };
      }
    } catch (error) {
      console.error('Error moving to cart:', error);
      setError(error.message);
      toast.error('Failed to move to cart');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const syncWishlist = async () => {
    if (isLoggedIn && user) {
      try {
        const response = await wishlistAPI.getWishlist();
        if (response.success) {
          setWishlist(response.data.products || []);
        }
      } catch (error) {
        console.error('Error syncing wishlist:', error);
      }
    }
  };

  const value = {
    wishlist,
    loading,
    error,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    clearWishlist,
    moveToCart,
    syncWishlist,
    wishlistCount: wishlist.length,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};
