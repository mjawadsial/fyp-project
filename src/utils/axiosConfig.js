import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 180000, // 180 seconds (3 minutes) - increased for AI report generation
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Add cache-busting to prevent 304 responses for POST requests
    if (config.method === 'post' || config.method === 'put' || config.method === 'patch') {
      config.headers['Cache-Control'] = 'no-cache';
      config.headers['Pragma'] = 'no-cache';
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    // Handle 304 Not Modified by treating it as a successful response
    if (response.status === 304) {
      console.warn('Received 304 Not Modified - treating as cache issue');
      return response;
    }
    return response;
  },
  (error) => {
    // Handle 304 in error responses (some browsers treat it as error)
    if (error.response?.status === 304) {
      console.warn('Received 304 Not Modified in error handler - returning cached response');
      return Promise.resolve(error.response);
    }

    if (error.response?.status === 429) {
      console.warn('Rate limit exceeded. Please wait before making more requests.');

      return Promise.reject(new Error('Rate limit exceeded. Please try again later.'));
    }

    if (error.response?.status === 401) {
      console.log('Authentication failed. Redirecting to login...');

      const protectedRoutes = ['/listings/new', '/listings/:id/edit', '/admin', '/notifications', '/profile'];
      const currentPath = window.location.pathname;
      const isProtectedRoute = protectedRoutes.some(route => {

        if (route.includes(':id')) {
          const routePattern = route.replace(':id', '[^/]+');
          return new RegExp(`^${routePattern}$`).test(currentPath);
        }
        return currentPath === route || currentPath.startsWith(route + '/');
      });
      
      localStorage.removeItem('token');

      if (isProtectedRoute && currentPath !== '/login' && currentPath !== '/signup') {
        window.location.href = '/login';
      }
      return Promise.reject(new Error('Session expired. Please login again.'));
    }

    if (error.response?.status === 403) {
      console.warn('Access forbidden to this resource');
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
