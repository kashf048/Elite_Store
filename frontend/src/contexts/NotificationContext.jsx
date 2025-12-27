import React, { createContext, useContext, useState, useCallback } from 'react';
import { toast } from 'sonner';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const showNotification = useCallback((type, message, options = {}) => {
    const id = Date.now().toString();
    const notification = {
      id,
      type,
      message,
      timestamp: new Date(),
      ...options
    };

    setNotifications(prev => [...prev, notification]);

    // Auto remove after duration
    const duration = options.duration || 5000;
    setTimeout(() => {
      removeNotification(id);
    }, duration);

    // Show toast notification
    switch (type) {
      case 'success':
        toast.success(message, options.toastOptions);
        break;
      case 'error':
        toast.error(message, options.toastOptions);
        break;
      case 'warning':
        toast.warning(message, options.toastOptions);
        break;
      case 'info':
        toast.info(message, options.toastOptions);
        break;
      default:
        toast(message, options.toastOptions);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // CRUD operation notifications
  const notifyCRUD = useCallback((operation, resource, success = true, error = null) => {
    const messages = {
      create: {
        success: `${resource} created successfully!`,
        error: `Failed to create ${resource}. ${error || 'Please try again.'}`
      },
      read: {
        success: `${resource} loaded successfully!`,
        error: `Failed to load ${resource}. ${error || 'Please try again.'}`
      },
      update: {
        success: `${resource} updated successfully!`,
        error: `Failed to update ${resource}. ${error || 'Please try again.'}`
      },
      delete: {
        success: `${resource} deleted successfully!`,
        error: `Failed to delete ${resource}. ${error || 'Please try again.'}`
      }
    };

    const message = success ? messages[operation].success : messages[operation].error;
    const type = success ? 'success' : 'error';

    return showNotification(type, message, {
      duration: success ? 3000 : 5000,
      toastOptions: {
        description: success ? 'Operation completed successfully' : 'Please check your input and try again'
      }
    });
  }, [showNotification]);

  // Bulk operation notifications
  const notifyBulk = useCallback((operation, resource, count, success = true, error = null) => {
    const messages = {
      create: {
        success: `${count} ${resource} created successfully!`,
        error: `Failed to create ${resource}. ${error || 'Please try again.'}`
      },
      update: {
        success: `${count} ${resource} updated successfully!`,
        error: `Failed to update ${resource}. ${error || 'Please try again.'}`
      },
      delete: {
        success: `${count} ${resource} deleted successfully!`,
        error: `Failed to delete ${resource}. ${error || 'Please try again.'}`
      }
    };

    const message = success ? messages[operation].success : messages[operation].error;
    const type = success ? 'success' : 'error';

    return showNotification(type, message, {
      duration: success ? 3000 : 5000,
      toastOptions: {
        description: success ? `Bulk operation completed` : 'Some items may have failed'
      }
    });
  }, [showNotification]);

  // API operation notifications
  const notifyAPI = useCallback((operation, success = true, error = null) => {
    const messages = {
      login: {
        success: 'Welcome back!',
        error: 'Login failed. Please check your credentials.'
      },
      logout: {
        success: 'Logged out successfully!',
        error: 'Logout failed. Please try again.'
      },
      register: {
        success: 'Account created successfully!',
        error: 'Registration failed. Please try again.'
      },
      passwordReset: {
        success: 'Password reset email sent!',
        error: 'Failed to send reset email. Please try again.'
      },
      profileUpdate: {
        success: 'Profile updated successfully!',
        error: 'Failed to update profile. Please try again.'
      },
      cartAdd: {
        success: 'Item added to cart!',
        error: 'Failed to add item to cart. Please try again.'
      },
      cartRemove: {
        success: 'Item removed from cart!',
        error: 'Failed to remove item from cart. Please try again.'
      },
      wishlistAdd: {
        success: 'Item added to wishlist!',
        error: 'Failed to add item to wishlist. Please try again.'
      },
      wishlistRemove: {
        success: 'Item removed from wishlist!',
        error: 'Failed to remove item from wishlist. Please try again.'
      },
      orderCreate: {
        success: 'Order placed successfully!',
        error: 'Failed to place order. Please try again.'
      },
      orderCancel: {
        success: 'Order cancelled successfully!',
        error: 'Failed to cancel order. Please try again.'
      },
      couponApply: {
        success: 'Coupon applied successfully!',
        error: 'Invalid coupon code. Please try again.'
      },
      couponRemove: {
        success: 'Coupon removed successfully!',
        error: 'Failed to remove coupon. Please try again.'
      }
    };

    const message = success ? messages[operation]?.success : messages[operation]?.error;
    const type = success ? 'success' : 'error';

    if (message) {
      return showNotification(type, message, {
        duration: success ? 3000 : 5000,
        toastOptions: {
          description: success ? 'Operation completed' : error || 'Please try again'
        }
      });
    }
  }, [showNotification]);

  // Loading state notifications
  const notifyLoading = useCallback((message, show = true) => {
    if (show) {
      return toast.loading(message);
    } else {
      toast.dismiss();
    }
  }, []);

  // Custom notifications
  const notifyCustom = useCallback((message, type = 'info', options = {}) => {
    return showNotification(type, message, options);
  }, [showNotification]);

  const value = {
    notifications,
    showNotification,
    removeNotification,
    clearAllNotifications,
    notifyCRUD,
    notifyBulk,
    notifyAPI,
    notifyLoading,
    notifyCustom,
    
    // Convenience methods
    success: (message, options) => showNotification('success', message, options),
    error: (message, options) => showNotification('error', message, options),
    warning: (message, options) => showNotification('warning', message, options),
    info: (message, options) => showNotification('info', message, options),
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;

