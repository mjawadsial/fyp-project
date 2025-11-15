import axios from 'axios';

// Create axios instance with base configuration
const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 180000, // 180 seconds (3 minutes) - increased for AI report generation
});

// Request interceptor - add auth token to requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle rate limiting (429)
    if (error.response?.status === 429) {
      console.warn('Rate limit exceeded. Please wait before making more requests.');
      // Don't throw error, just log it
      return Promise.reject(new Error('Rate limit exceeded. Please try again later.'));
    }

    // Handle 401 - Token expired or invalid
    if (error.response?.status === 401) {
      console.log('Authentication failed. Redirecting to login...');
      // Clear token and redirect to login ONLY if on a protected route
      const protectedRoutes = ['/listings/new', '/listings/:id/edit', '/admin', '/notifications', '/profile'];
      const currentPath = window.location.pathname;
      const isProtectedRoute = protectedRoutes.some(route => {
        // Check if current path matches any protected route pattern
        if (route.includes(':id')) {
          const routePattern = route.replace(':id', '[^/]+');
          return new RegExp(`^${routePattern}$`).test(currentPath);
        }
        return currentPath === route || currentPath.startsWith(route + '/');
      });
      
      localStorage.removeItem('token');
      
      // Only redirect to login if on a protected route or not on login/signup pages
      if (isProtectedRoute && currentPath !== '/login' && currentPath !== '/signup') {
        window.location.href = '/login';
      }
      return Promise.reject(new Error('Session expired. Please login again.'));
    }

    // Handle 403 - Forbidden (don't log user out, just return error)
    if (error.response?.status === 403) {
      console.warn('Access forbidden to this resource');
      return Promise.reject(error);
    }

    // For all other errors, just pass through
    return Promise.reject(error);
  }
);

export default axiosInstance;
