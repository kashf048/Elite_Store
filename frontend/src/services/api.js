// src/services/api.js
// Centralized Axios API Service for E-commerce Frontend
// Handles all API calls to the backend with CRUD operations

import axios from 'axios';

// ==================== Base Configuration ==================== //
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // Increased to 15 seconds
});

// ==================== Interceptors ==================== //
// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    try {
      const user = localStorage.getItem('user');
      if (user) {
        const parsed = JSON.parse(user);
        if (parsed?.token) {
          config.headers.Authorization = `Bearer ${parsed.token}`;
        }
      }
    } catch (error) {
      console.error('❌ Token parse error:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Errors & Unauthorized
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || 'Something went wrong';

    if (status === 401) {
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    console.error(`🚨 API Error [${status || 'Network'}]:`, message);

    return Promise.reject({
      status,
      message,
      data: error.response?.data || null,
    });
  }
);

// ==================== Generic CRUD Helpers ==================== //
export const crudAPI = {
  getAll: (endpoint, params = {}) => api.get(endpoint, { params }),
  getOne: (endpoint, id) => api.get(`${endpoint}/${id}`),
  createItem: (endpoint, data) => api.post(endpoint, data),
  updateItem: (endpoint, id, data) => api.put(`${endpoint}/${id}`, data),
  patchItem: (endpoint, id, data) => api.patch(`${endpoint}/${id}`, data),
  deleteItem: (endpoint, id) => api.delete(`${endpoint}/${id}`),
  bulkUpdate: (endpoint, data) => api.patch(`${endpoint}/bulk`, data),
  bulkDelete: (endpoint, data) =>
    api.delete(`${endpoint}/bulk`, { data }), // fixed body passing for DELETE
};

// ==================== Auth API ==================== //
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
  refreshToken: () => api.post("/auth/refresh"),
};

// ==================== Products API ==================== //
export const productsAPI = {
  ...crudAPI,
  getAll: (params = {}) => crudAPI.getAll('/products', params),
  getOne: (id) => crudAPI.getOne('/products', id),
  create: (data) => crudAPI.createItem('/products', data),
  update: (id, data) => crudAPI.updateItem('/products', id, data),
  delete: (id) => crudAPI.deleteItem('/products', id),

  getBySlug: (slug) => api.get(`/products/slug/${slug}`),
  getFeatured: (limit = 10) => api.get(`/products/featured`, { params: { limit } }),
  getOnSale: (limit = 10) => api.get(`/products/sale`, { params: { limit } }),
  getNew: (limit = 10) => api.get(`/products/new`, { params: { limit } }),
  search: (query, params = {}) => api.get('/products/search', { params: { q: query, ...params } }),
  getRelated: (id, limit = 4) => api.get(`/products/${id}/related`, { params: { limit } }),
  getStats: () => api.get('/products/stats'),

  // Stock Management
  updateStock: (id, data) => api.patch(`/products/${id}/stock`, data),

  // Reviews
  getReviews: (id, params = {}) => api.get(`/products/${id}/reviews`, { params }),
  addReview: (id, data) => api.post(`/products/${id}/reviews`, data),
  updateReview: (id, reviewId, data) => api.put(`/products/${id}/reviews/${reviewId}`, data),
  deleteReview: (id, reviewId) => api.delete(`/products/${id}/reviews/${reviewId}`),
};

// ==================== Categories API ==================== //
export const categoriesAPI = {
  ...crudAPI,
  getAll: (params = {}) => crudAPI.getAll('/categories', params),
  getOne: (id) => crudAPI.getOne('/categories', id),
  create: (data) => crudAPI.createItem('/categories', data),
  update: (id, data) => crudAPI.updateItem('/categories', id, data),
  delete: (id) => crudAPI.deleteItem('/categories', id),

  getBySlug: (slug) => api.get(`/categories/slug/${slug}`),
  getTree: () => api.get('/categories/tree'),
  getProducts: (id, params = {}) => api.get(`/categories/${id}/products`, { params }),
  getStats: () => api.get('/categories/stats'),
  updateStatus: (id, data) => api.patch(`/categories/${id}/status`, data),
  reorder: (data) => api.patch('/categories/reorder', data),
};

// ==================== Users API ==================== //
export const usersAPI = {
  ...crudAPI,
  getAll: (params = {}) => crudAPI.getAll('/users', params),
  getOne: (id) => crudAPI.getOne('/users', id),
  create: (data) => crudAPI.createItem('/users', data),
  update: (id, data) => crudAPI.updateItem('/users', id, data),
  delete: (id) => crudAPI.deleteItem('/users', id),

  getMyProfile: () => api.get('/users/profile/me'),
  updateMyProfile: (data) => api.put('/users/profile/me', data),
  changePassword: (data) => api.patch('/users/profile/password', data),
  deleteMyAccount: (data) => api.delete('/users/profile/me', { data }),

  getStats: () => api.get('/users/stats'),
  updateStatus: (id, data) => api.patch(`/users/${id}/status`, data),
  updateRole: (id, data) => api.patch(`/users/${id}/role`, data),
  toggleBlock: (id) => api.patch(`/users/${id}/block`),
  verifyEmail: (id) => api.patch(`/users/${id}/verify-email`),
  resetLoginAttempts: (id) => api.patch(`/users/${id}/reset-login-attempts`),
};

// ==================== Orders API ==================== //
export const ordersAPI = {
  ...crudAPI,
  getAll: (params = {}) => crudAPI.getAll('/orders', params),
  getOne: (id) => crudAPI.getOne('/orders', id),
  create: (data) => crudAPI.createItem('/orders', data),
  update: (id, data) => crudAPI.updateItem('/orders', id, data),
  delete: (id) => crudAPI.deleteItem('/orders', id),

  getMyOrders: (params = {}) => api.get('/orders/my-orders', { params }),
  getByNumber: (num) => api.get(`/orders/number/${num}`),
  cancel: (id, data) => api.patch(`/orders/${id}/cancel`, data),
  addNote: (id, data) => api.patch(`/orders/${id}/notes`, data),

  getStats: (params = {}) => api.get('/orders/stats', { params }),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
  processRefund: (id, data) => api.patch(`/orders/${id}/refund`, data),
  duplicate: (id) => api.post(`/orders/${id}/duplicate`),
};

// ==================== Coupons API ==================== //
export const couponsAPI = {
  ...crudAPI,
  getAll: (params = {}) => crudAPI.getAll('/coupons', params),
  getOne: (id) => crudAPI.getOne('/coupons', id),
  create: (data) => crudAPI.createItem('/coupons', data),
  update: (id, data) => crudAPI.updateItem('/coupons', id, data),
  delete: (id) => crudAPI.deleteItem('/coupons', id),

  getValid: (params = {}) => api.get('/coupons/valid', { params }),
  getByCode: (code) => api.get(`/coupons/code/${code}`),
  validate: (data) => api.post('/coupons/validate', data),
  getStats: (params = {}) => api.get('/coupons/stats', { params }),
  updateStatus: (id, data) => api.patch(`/coupons/${id}/status`, data),
  getUsageHistory: (id, params = {}) => api.get(`/coupons/${id}/usage-history`, { params }),
};

// ==================== Cart API ==================== //
export const cartAPI = {
  getCart: () => api.get('/cart'),
  addToCart: (data) => api.post('/cart/items', data),
  updateCartItem: (id, data) => api.put(`/cart/items/${id}`, data),
  removeFromCart: (id) => api.delete(`/cart/items/${id}`),
  clearCart: () => api.delete('/cart'),
  applyCoupon: (data) => api.post('/cart/coupon', data),
  removeCoupon: () => api.delete('/cart/coupon'),
  getCartSummary: () => api.get('/cart/summary'),
  validateCart: () => api.get('/cart/validate'),
  syncCart: () => api.post('/cart/sync'),
  moveFromWishlist: (id, data) => api.post(`/cart/from-wishlist/${id}`, data),
};

// ==================== Wishlist API ==================== //
export const wishlistAPI = {
  getWishlist: () => api.get('/wishlist'),
  addToWishlist: (data) => api.post('/wishlist/items', data),
  removeFromWishlist: (id) => api.delete(`/wishlist/items/${id}`),
  clearWishlist: () => api.delete('/wishlist'),
  moveFromCart: (id, data) => api.post(`/wishlist/from-cart/${id}`, data),
  moveToCart: (id, data) => api.post(`/wishlist/to-cart/${id}`, data),
  getWishlistWithDetails: () => api.get('/wishlist/details'),
  getMostWishedProducts: (limit = 10) => api.get(`/wishlist/most-wished`, { params: { limit } }),
};

// ==================== Admin API ==================== //
export const adminAPI = {
  products: {
    ...productsAPI,
    getLowStock: (limit = 50) => api.get(`/admin/products/low-stock`, { params: { limit } }),
    getAnalytics: (params = {}) => api.get('/admin/products/analytics', { params }),
  },
  categories: {
    ...categoriesAPI,
    getAnalytics: (params = {}) => api.get('/admin/categories/analytics', { params }),
  },
  users: {
    ...usersAPI,
    resetPassword: (id, data) => api.put(`/admin/users/${id}/reset-password`, data),
    getAnalytics: (params = {}) => api.get('/admin/users/analytics', { params }),
  },
  orders: {
    ...ordersAPI,
    getAnalytics: (params = {}) => api.get('/admin/orders/analytics', { params }),
    export: (params = {}) => api.get('/admin/orders/export', { params }),
  },
  coupons: {
    ...couponsAPI,
  },
  getDashboardStats: (params = {}) => api.get('/admin/dashboard/stats', { params }),
};

// ==================== Notification Helper ==================== //
export const notifyAPI = {
  success: (message, data = null) => {
    console.log('✅ Success:', message, data);
    return { success: true, message, data };
  },
  error: (message, error = null) => {
    console.error('❌ Error:', message, error);
    return { success: false, message, error };
  },
};

// ==================== Export Default ==================== //
export default {
  crud: crudAPI,
  auth: authAPI,
  products: productsAPI,
  categories: categoriesAPI,
  users: usersAPI,
  orders: ordersAPI,
  coupons: couponsAPI,
  cart: cartAPI,
  wishlist: wishlistAPI,
  admin: adminAPI,
  notify: notifyAPI,
  instance: api,
};
