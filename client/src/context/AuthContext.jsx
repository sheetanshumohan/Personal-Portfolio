import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Check current session on initial application mount
  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const response = await authService.getMe();
      if (response && response.data) {
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      // Unauthenticated session is expected for public visitors
      setUser(null);
      localStorage.removeItem('portfolio_admin_token');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login handler
  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const response = await authService.login(credentials);
      const authenticatedUser = response.data?.user;
      const token = response.data?.token;

      if (token) {
        localStorage.setItem('portfolio_admin_token', token);
      }
      setUser(authenticatedUser);
      return { success: true, user: authenticatedUser };
    } catch (err) {
      const errorMessage = err.message || 'Invalid credentials or server unavailable';
      setAuthError(errorMessage);
      setUser(null);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Logout handler
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout request completed with warning:', err.message);
    } finally {
      localStorage.removeItem('portfolio_admin_token');
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isLoading,
      authError,
      login,
      logout,
      checkAuth,
    }),
    [user, isLoading, authError, login, logout, checkAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
