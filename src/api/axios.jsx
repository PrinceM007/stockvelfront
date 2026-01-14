import axios from 'axios';

// Determine if we should use HTTPS based on environment
const isDevelopment = process.env.NODE_ENV === 'development';
const baseURL = isDevelopment 
  ? 'http://localhost:5024'  // Use HTTP in development
  : 'https://your-domain.com'; // Use HTTPS in production (no /api here!)

// Create axios instance with base URL
const api = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // Increased timeout to 30 seconds
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log(`📤 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    
    // Get token from localStorage - check both 'token' and 'authToken'
    const token = localStorage.getItem('token') || localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Adding auth token to request');
    } else {
      console.warn('⚠️ No auth token found in localStorage');
      console.log('🔍 Checking localStorage keys:', Object.keys(localStorage));
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request setup error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 Response ${response.status}:`, {
      url: response.config.url,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.baseURL + error.config?.url,
      data: error.response?.data
    });
    
    // Handle specific errors
    if (error.code === 'ERR_NETWORK') {
      console.error('🌐 Network error - check if backend is running on port 5024');
      console.error('   Try: http://localhost:5024/api/Members in your browser');
    } else if (error.code === 'ECONNABORTED') {
      console.error('⏰ Request timeout - backend might be slow or not responding');
    } else if (error.code === 'ERR_BAD_REQUEST') {
      console.error('🔍 Bad request - check your API endpoint and parameters');
    }
    
    if (error.response?.status === 401) {
      console.warn('🛑 Unauthorized - redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    if (error.response?.status === 404) {
      console.error('🔍 404 - Endpoint not found:', error.config?.baseURL + error.config?.url);
      console.error('   Full attempted URL:', error.config?.baseURL + error.config?.url);
    }
    
    return Promise.reject(error);
  }
);

export default api;