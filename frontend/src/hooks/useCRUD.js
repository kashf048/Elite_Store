import { useState, useCallback } from 'react';
import { useNotification } from '../contexts/NotificationContext';
import api from '../services/api';

// Custom hook for CRUD operations with notifications
export const useCRUD = (endpoint, resourceName = 'Item') => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { notifyCRUD, notifyBulk, notifyLoading } = useNotification();

  // Generic CRUD operations
  const getAll = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.getAll(endpoint, params);
      notifyCRUD('read', resourceName, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyCRUD('read', resourceName, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  const getOne = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.getOne(endpoint, id);
      notifyCRUD('read', resourceName, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyCRUD('read', resourceName, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  const create = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.createItem(endpoint, data);
      notifyCRUD('create', resourceName, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyCRUD('create', resourceName, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  const update = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.updateItem(endpoint, id, data);
      notifyCRUD('update', resourceName, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyCRUD('update', resourceName, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  const patch = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.patchItem(endpoint, id, data);
      notifyCRUD('update', resourceName, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyCRUD('update', resourceName, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  const remove = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.deleteItem(endpoint, id);
      notifyCRUD('delete', resourceName, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyCRUD('delete', resourceName, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  // Bulk operations
  const bulkUpdate = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.bulkUpdate(endpoint, data);
      notifyBulk('update', resourceName, response.data?.modified || 0, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyBulk('update', resourceName, 0, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyBulk]);

  const bulkDelete = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.crud.bulkDelete(endpoint, data);
      notifyBulk('delete', resourceName, response.data?.deleted || 0, true);
      return response;
    } catch (err) {
      setError(err.message);
      notifyBulk('delete', resourceName, 0, false, err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, resourceName, notifyBulk]);

  // Utility functions
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
  }, []);

  return {
    // State
    loading,
    error,
    
    // CRUD operations
    getAll,
    getOne,
    create,
    update,
    patch,
    remove,
    
    // Bulk operations
    bulkUpdate,
    bulkDelete,
    
    // Utilities
    clearError,
    reset,
  };
};

// Custom hook for specific API operations
export const useAPI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { notifyAPI, notifyLoading } = useNotification();

  const execute = useCallback(async (apiCall, operation = null, showLoading = true) => {
    if (showLoading) {
      notifyLoading(`Processing ${operation || 'request'}...`);
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      if (operation) {
        notifyAPI(operation, true);
      }
      return response;
    } catch (err) {
      setError(err.message);
      if (operation) {
        notifyAPI(operation, false, err.message);
      }
      throw err;
    } finally {
      setLoading(false);
      if (showLoading) {
        notifyLoading('', false);
      }
    }
  }, [notifyAPI, notifyLoading]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
  }, []);

  return {
    loading,
    error,
    execute,
    clearError,
    reset,
  };
};

// Custom hook for form operations
export const useFormCRUD = (endpoint, resourceName = 'Item') => {
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const { notifyCRUD } = useNotification();

  const submitForm = useCallback(async (data, operation = 'create', id = null) => {
    setFormLoading(true);
    setFormError(null);
    
    try {
      let response;
      
      switch (operation) {
        case 'create':
          response = await api.crud.createItem(endpoint, data);
          notifyCRUD('create', resourceName, true);
          break;
        case 'update':
          response = await api.crud.updateItem(endpoint, id, data);
          notifyCRUD('update', resourceName, true);
          break;
        case 'patch':
          response = await api.crud.patchItem(endpoint, id, data);
          notifyCRUD('update', resourceName, true);
          break;
        default:
          throw new Error('Invalid operation');
      }
      
      return response;
    } catch (err) {
      setFormError(err.message);
      notifyCRUD(operation, resourceName, false, err.message);
      throw err;
    } finally {
      setFormLoading(false);
    }
  }, [endpoint, resourceName, notifyCRUD]);

  const clearFormError = useCallback(() => {
    setFormError(null);
  }, []);

  const resetForm = useCallback(() => {
    setFormLoading(false);
    setFormError(null);
  }, []);

  return {
    formLoading,
    formError,
    submitForm,
    clearFormError,
    resetForm,
  };
};

// Custom hook for optimistic updates
export const useOptimisticCRUD = (endpoint, resourceName = 'Item') => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { notifyCRUD } = useNotification();

  const optimisticUpdate = useCallback(async (id, updates, operation = 'update') => {
    // Store original data for rollback
    const originalData = data.find(item => item._id === id);
    if (!originalData) return;

    // Optimistically update UI
    setData(prev => prev.map(item => 
      item._id === id ? { ...item, ...updates } : item
    ));

    try {
      // Perform actual API call
      const response = await api.crud.patchItem(endpoint, id, updates);
      notifyCRUD(operation, resourceName, true);
      return response;
    } catch (err) {
      // Rollback on error
      setData(prev => prev.map(item => 
        item._id === id ? originalData : item
      ));
      setError(err.message);
      notifyCRUD(operation, resourceName, false, err.message);
      throw err;
    }
  }, [data, endpoint, resourceName, notifyCRUD]);

  const optimisticDelete = useCallback(async (id) => {
    // Store original data for rollback
    const originalData = data.find(item => item._id === id);
    if (!originalData) return;

    // Optimistically remove from UI
    setData(prev => prev.filter(item => item._id !== id));

    try {
      // Perform actual API call
      const response = await api.crud.deleteItem(endpoint, id);
      notifyCRUD('delete', resourceName, true);
      return response;
    } catch (err) {
      // Rollback on error
      setData(prev => [...prev, originalData].sort((a, b) => 
        new Date(a.createdAt) - new Date(b.createdAt)
      ));
      setError(err.message);
      notifyCRUD('delete', resourceName, false, err.message);
      throw err;
    }
  }, [data, endpoint, resourceName, notifyCRUD]);

  return {
    data,
    setData,
    loading,
    setLoading,
    error,
    setError,
    optimisticUpdate,
    optimisticDelete,
  };
};

export default useCRUD;

