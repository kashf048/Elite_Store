import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';
import { useNotification } from './NotificationContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { notifyAPI } = useNotification();

  useEffect(() => {
    // Check for stored login state on mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setIsLoggedIn(true);
        
        // Verify token is still valid
        verifyToken(userData.token);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const verifyToken = async (token) => {
    try {
      const response = await authAPI.getMe();
      if (response.success) {
        // Token is valid, update user data
        const updatedUser = { ...user, ...response.data.user, token };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      // Token is invalid, logout user
      logout();
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await authAPI.login(credentials);
      
      if (response.success) {
        const { user: userData, token } = response.data;
        const userWithTokens = { ...userData, token };
        
        setUser(userWithTokens);
        setIsLoggedIn(true);
        localStorage.setItem('user', JSON.stringify(userWithTokens));
        
        notifyAPI('login', true);
        return { success: true, user: userWithTokens };
      } else {
        notifyAPI('login', false, response.message);
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('Login failed:', error);
      notifyAPI('login', false, error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authAPI.register(userData);
      
      if (response.success) {
        const { user: newUser, token } = response.data;
        const userWithTokens = { ...newUser, token };
        
        setUser(userWithTokens);
        setIsLoggedIn(true);
        localStorage.setItem('user', JSON.stringify(userWithTokens));
        
        notifyAPI('register', true);
        return { success: true, user: userWithTokens };
      } else {
        notifyAPI('register', false, response.message);
        return { success: false, error: response.message };
      }
    } catch (error) {
      console.error('Registration failed:', error);
      notifyAPI('register', false, error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      // The refresh token is now in an HTTP-only cookie, so we don't need to pass it.
      // The backend will clear the cookie.
      await authAPI.logout();
      notifyAPI('logout', true);
    } catch (error) {
      console.error('Logout API call failed:', error);
      notifyAPI('logout', false, error.message);
    } finally {
      setUser(null);
      setIsLoggedIn(false);
      localStorage.removeItem('user');
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      
      if (response.success) {
        const updatedUser = { ...user, ...response.data.user };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        return { success: true, user: updatedUser };
      }
    } catch (error) {
      console.error('Profile update failed:', error);
      return { success: false, error: error.message };
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const response = await authAPI.changePassword(passwordData);
      return { success: response.success, message: response.message };
    } catch (error) {
      console.error('Password change failed:', error);
      return { success: false, error: error.message };
    }
  };

  const refreshToken = async () => {
    try {
      // Refresh token is now sent via HTTP-only cookie
      const response = await authAPI.refreshToken();
      
      if (response.success) {
        const { token } = response.data;
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          const updatedUser = { ...userData, token };
          
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          
          return { success: true, token };
        }
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
    }
    return { success: false };
  };

  const value = {
    isLoggedIn,
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


