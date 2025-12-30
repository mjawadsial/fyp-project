
export const debugLog = (message, data = null) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEBUG] ${message}`, data);
  }
};

export const trackApiCall = (endpoint, method = 'GET') => {
  const timestamp = new Date().toISOString();
  debugLog(`API Call: ${method} ${endpoint}`, { timestamp });

  const apiCalls = JSON.parse(sessionStorage.getItem('apiCalls') || '[]');
  apiCalls.push({ endpoint, method, timestamp });

  if (apiCalls.length > 20) {
    apiCalls.splice(0, apiCalls.length - 20);
  }
  
  sessionStorage.setItem('apiCalls', JSON.stringify(apiCalls));
};

export const getRecentApiCalls = () => {
  return JSON.parse(sessionStorage.getItem('apiCalls') || '[]');
};

export const clearApiCallHistory = () => {
  sessionStorage.removeItem('apiCalls');
};
