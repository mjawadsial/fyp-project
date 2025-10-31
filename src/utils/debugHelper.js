// Debug helper to track API calls and identify issues
export const debugLog = (message, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEBUG] ${message}`, data);
  }
};

// Track API calls to identify rate limiting issues
export const trackApiCall = (endpoint, method = 'GET') => {
  const timestamp = new Date().toISOString();
  debugLog(`API Call: ${method} ${endpoint}`, { timestamp });
  
  // Store in session storage for debugging
  const apiCalls = JSON.parse(sessionStorage.getItem('apiCalls') || '[]');
  apiCalls.push({ endpoint, method, timestamp });
  
  // Keep only last 20 calls
  if (apiCalls.length > 20) {
    apiCalls.splice(0, apiCalls.length - 20);
  }
  
  sessionStorage.setItem('apiCalls', JSON.stringify(apiCalls));
};

// Get recent API calls for debugging
export const getRecentApiCalls = () => {
  return JSON.parse(sessionStorage.getItem('apiCalls') || '[]');
};

// Clear API call history
export const clearApiCallHistory = () => {
  sessionStorage.removeItem('apiCalls');
};
