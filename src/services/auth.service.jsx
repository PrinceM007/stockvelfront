import api from '../api/axios';
import { API_ENDPOINTS } from '../api/endpoints';

const authService = {
  login: async (credentials) => {
    try {
      console.log('Attempting login to:', API_ENDPOINTS.AUTH.LOGIN);
      console.log('With credentials:', { username: credentials.username, password: '***' });
      
      const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
      console.log('Login response:', response);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('tokenExpiry', response.data.expiresAtUtc);
        localStorage.setItem('username', credentials.username);
      }
      return response.data;
    } catch (error) {
      console.error('Login error details:', {
        message: error.message,
        response: error.response,
        request: error.request,
        config: error.config
      });
      
      if (!error.response) {
        // Network error
        throw 'Network Error';
      }
      
      const errorData = error.response?.data;
      if (errorData?.detail) {
        throw { detail: errorData.detail };
      } else if (errorData?.message) {
        throw { message: errorData.message };
      } else {
        throw { message: error.message || 'Login failed' };
      }
    }
  },
register: async (userData) => {
  try {
    console.log('Attempting registration to:', API_ENDPOINTS.AUTH.REGISTER);
    console.log('Full URL:', api.defaults.baseURL + API_ENDPOINTS.AUTH.REGISTER);
    
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, userData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Registration response:', response);
    console.log('Response status:', response.status);
    
    return response.data;
  } catch (error) {
    console.error('Registration error:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url
    });
    
    // More detailed error messages
    if (error.response) {
      // Server responded with error
      const { status, data } = error.response;
      if (status === 400) {
        throw { 
          message: 'Validation error', 
          errors: data.errors || data,
          detail: data.detail 
        };
      } else if (status === 409) {
        throw { message: 'User already exists' };
      } else if (status >= 500) {
        throw { message: 'Server error. Please try again later.' };
      }
    } else if (error.request) {
      // Request made but no response
      throw { message: 'No response from server. Check your connection.' };
    } else {
      // Something else
      throw { message: error.message || 'Registration failed' };
    }
  }
},

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tokenExpiry');
    localStorage.removeItem('user');
    localStorage.removeItem('username');
  },

  getCurrentToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const expiry = localStorage.getItem('tokenExpiry');
    
    if (!token || !expiry) return false;
    
    // Check if token is expired
    return new Date(expiry) > new Date();
  },

  getCurrentUser: () => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        return JSON.parse(userData);
      } catch (error) {
        return null;
      }
    }
    return null;
  },
};

export default authService;