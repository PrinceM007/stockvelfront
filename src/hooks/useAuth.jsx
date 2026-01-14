import { useState, useCallback } from 'react';
import authService from '../services/auth.service';

export const useAuth = () => {
  const [user, setUser] = useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  });

  const login = useCallback(async (credentials) => {
    try {
      const response = await authService.login(credentials);
      
      // Store user info
      const userData = {
        username: credentials.username,
        token: response.token,
        expiresAtUtc: response.expiresAtUtc,
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      return response;
    } catch (error) {
      throw error;
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      const response = await authService.register(userData);
      return response;
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    window.location.href = '/login';
  }, []);

  const isAuthenticated = useCallback(() => {
    return authService.isAuthenticated();
  }, []);

  return {
    user,
    login,
    register,
    logout,
    isAuthenticated,
  };
};