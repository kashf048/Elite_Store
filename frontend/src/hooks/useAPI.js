import { useState, useCallback } from 'react';
import { useNotification } from '../contexts/NotificationContext';

// Custom hook for API calls with loading states and error handling
export const useAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { notifyAPI, notifyLoading } = useNotification();

  const execute = useCallback(async (apiCall, options = {}) => {
    const {
      showLoading = true,
      showNotifications = true,
      loadingMessage = 'Loading...',
      successMessage = null,
      errorMessage = null,
      onSuccess = null,
      onError = null
    } = options;

    setLoading(true);
    setError(null);

    if (showLoading && showNotifications) {
      notifyLoading(loadingMessage, true);
    }

    try {
      const response = await apiCall();
      
      if (showLoading && showNotifications) {
        notifyLoading(loadingMessage, false);
      }

      if (response.success) {
        if (showNotifications && successMessage) {
          notifyAPI('success', successMessage);
        }
        
        if (onSuccess) {
          onSuccess(response);
        }
        
        return response;
      } else {
        throw new Error(response.message || 'Operation failed');
      }
    } catch (err) {
      const errorMsg = err.message || errorMessage || 'An error occurred';
      setError(errorMsg);
      
      if (showLoading && showNotifications) {
        notifyLoading(loadingMessage, false);
      }
      
      if (showNotifications) {
        notifyAPI('error', errorMsg);
      }
      
      if (onError) {
        onError(err);
      }
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, [notifyAPI, notifyLoading]);

  return {
    loading,
    error,
    execute,
    setError
  };
};

// Specialized hooks for different operations
export const useCRUD = (apiService) => {
  const { execute, loading, error, setError } = useAPI();

  const create = useCallback(async (data, options = {}) => {
    return execute(
      () => apiService.create(data),
      {
        loadingMessage: 'Creating...',
        successMessage: 'Created successfully!',
        errorMessage: 'Failed to create item',
        ...options
      }
    );
  }, [execute, apiService]);

  const read = useCallback(async (id, options = {}) => {
    return execute(
      () => id ? apiService.getOne(id) : apiService.getAll(),
      {
        loadingMessage: 'Loading...',
        successMessage: 'Loaded successfully!',
        errorMessage: 'Failed to load data',
        ...options
      }
    );
  }, [execute, apiService]);

  const update = useCallback(async (id, data, options = {}) => {
    return execute(
      () => apiService.update(id, data),
      {
        loadingMessage: 'Updating...',
        successMessage: 'Updated successfully!',
        errorMessage: 'Failed to update item',
        ...options
      }
    );
  }, [execute, apiService]);

  const remove = useCallback(async (id, options = {}) => {
    return execute(
      () => apiService.delete(id),
      {
        loadingMessage: 'Deleting...',
        successMessage: 'Deleted successfully!',
        errorMessage: 'Failed to delete item',
        ...options
      }
    );
  }, [execute, apiService]);

  return {
    create,
    read,
    update,
    remove,
    loading,
    error,
    setError
  };
};

// Hook for authentication operations
export const useAuthAPI = () => {
  const { execute, loading, error } = useAPI();

  const login = useCallback(async (credentials) => {
    return execute(
      () => import('../services/api').then(api => api.authAPI.login(credentials)),
      {
        loadingMessage: 'Signing in...',
        successMessage: 'Welcome back!',
        errorMessage: 'Login failed',
        showNotifications: false // Handle notifications in AuthContext
      }
    );
  }, [execute]);

  const register = useCallback(async (userData) => {
    return execute(
      () => import('../services/api').then(api => api.authAPI.register(userData)),
      {
        loadingMessage: 'Creating account...',
        successMessage: 'Account created successfully!',
        errorMessage: 'Registration failed',
        showNotifications: false // Handle notifications in AuthContext
      }
    );
  }, [execute]);

  const logout = useCallback(async (refreshToken) => {
    return execute(
      () => import('../services/api').then(api => api.authAPI.logout(refreshToken)),
      {
        loadingMessage: 'Signing out...',
        successMessage: 'Logged out successfully!',
        errorMessage: 'Logout failed',
        showNotifications: false // Handle notifications in AuthContext
      }
    );
  }, [execute]);

  return {
    login,
    register,
    logout,
    loading,
    error
  };
};

// Hook for cart operations
export const useCartAPI = () => {
  const { execute, loading, error } = useAPI();

  const addToCart = useCallback(async (productData) => {
    return execute(
      () => import('../services/api').then(api => api.cartAPI.addToCart(productData)),
      {
        loadingMessage: 'Adding to cart...',
        successMessage: 'Added to cart!',
        errorMessage: 'Failed to add to cart',
        showNotifications: false // Handle notifications in CartContext
      }
    );
  }, [execute]);

  const removeFromCart = useCallback(async (productId, options = {}) => {
    return execute(
      () => import('../services/api').then(api => api.cartAPI.removeFromCart(productId, options)),
      {
        loadingMessage: 'Removing from cart...',
        successMessage: 'Removed from cart!',
        errorMessage: 'Failed to remove from cart',
        showNotifications: false // Handle notifications in CartContext
      }
    );
  }, [execute]);

  const updateCartItem = useCallback(async (productId, data) => {
    return execute(
      () => import('../services/api').then(api => api.cartAPI.updateCartItem(productId, data)),
      {
        loadingMessage: 'Updating cart...',
        successMessage: 'Cart updated!',
        errorMessage: 'Failed to update cart',
        showNotifications: false // Handle notifications in CartContext
      }
    );
  }, [execute]);

  const clearCart = useCallback(async () => {
    return execute(
      () => import('../services/api').then(api => api.cartAPI.clearCart()),
      {
        loadingMessage: 'Clearing cart...',
        successMessage: 'Cart cleared!',
        errorMessage: 'Failed to clear cart',
        showNotifications: false // Handle notifications in CartContext
      }
    );
  }, [execute]);

  return {
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    loading,
    error
  };
};

export default useAPI;
