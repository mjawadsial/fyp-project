import React, { useState, useEffect } from 'react';
import { debugLog, getRecentApiCalls, clearApiCallHistory } from '../utils/debugHelper';

const DiagnosticPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [apiCalls, setApiCalls] = useState([]);
  const [backendStatus, setBackendStatus] = useState('unknown');

  useEffect(() => {
    if (isOpen) {
      setApiCalls(getRecentApiCalls());
      checkBackendStatus();
    }
  }, [isOpen]);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/health');
      if (response.ok) {
        setBackendStatus('online');
      } else {
        setBackendStatus('error');
      }
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const clearHistory = () => {
    clearApiCallHistory();
    setApiCalls([]);
  };

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 bg-gray-800 text-white p-3 rounded-full shadow-lg z-50 hover:bg-gray-700 transition-colors"
        title="Open Diagnostic Panel"
      >
        <i className="fas fa-bug"></i>
      </button>

      {/* Diagnostic Panel */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-xl z-50 w-96 max-h-96 overflow-auto">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Diagnostic Panel</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
          </div>

          <div className="p-4 space-y-4">
            {/* Backend Status */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Backend Status</h4>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  backendStatus === 'online' ? 'bg-green-500' :
                  backendStatus === 'error' ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}></div>
                <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">{backendStatus}</span>
                <button
                  onClick={checkBackendStatus}
                  className="text-xs text-blue-500 hover:text-blue-600"
                >
                  Refresh
                </button>
              </div>
            </div>

            {/* API Calls */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900 dark:text-white">Recent API Calls</h4>
                <button
                  onClick={clearHistory}
                  className="text-xs text-red-500 hover:text-red-600"
                >
                  Clear
                </button>
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {apiCalls.length > 0 ? (
                  apiCalls.slice(-10).reverse().map((call, index) => (
                    <div key={index} className="text-xs text-gray-600 dark:text-gray-400">
                      <span className="font-mono">{call.method}</span> {call.endpoint}
                      <br />
                      <span className="text-gray-500">{new Date(call.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-500">No API calls recorded</p>
                )}
              </div>
            </div>

            {/* Authentication Status */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Authentication</h4>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                <div>Token: {localStorage.getItem('token') ? 'Present' : 'Missing'}</div>
                <div>User: {localStorage.getItem('user') ? 'Loaded' : 'Not loaded'}</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Quick Actions</h4>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    localStorage.clear();
                    window.location.reload();
                  }}
                  className="w-full text-xs bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                >
                  Clear Storage & Reload
                </button>
                <button
                  onClick={() => {
                    window.location.href = '/notifications';
                  }}
                  className="w-full text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded"
                >
                  Test Notifications
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DiagnosticPanel;
