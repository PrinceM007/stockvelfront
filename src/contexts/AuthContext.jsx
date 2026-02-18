import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/auth.service';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      if (authService.isAuthenticated()) {
        const userData = await authService.getCurrentUser();
        setUser(userData);
      }
    } catch (err) {
      console.error('Failed to load user:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setError(null);
      const result = await authService.login(credentials);
      
      if (result.requiresTwoFactor) {
        return { requiresTwoFactor: true, tempToken: result.tempToken };
      }
      
      if (result.success) {
        const userData = await authService.getCurrentUser();
        setUser(userData);
        return { success: true };
      }
      
      return { success: false, error: 'Login failed' };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const loginWith2FA = async (tempToken, code) => {
    try {
      setError(null);
      const result = await authService.verify2FA(tempToken, { code });
      
      if (result.success) {
        const userData = await authService.getCurrentUser();
        setUser(userData);
        return { success: true };
      }
      
      return { success: false, error: '2FA verification failed' };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    loginWith2FA,
    logout,
    isAuthenticated: !!user,
    isPlatformAdmin: user?.roles?.includes('PlatformAdmin') || false,
    isTenantAdmin: user?.roles?.includes('TenantAdmin') || false,
    isChairperson: user?.roles?.includes('Chairperson') || false,
    isTreasurer: user?.roles?.includes('Treasurer') || false,
    isMember: user?.roles?.includes('Member') || false,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};