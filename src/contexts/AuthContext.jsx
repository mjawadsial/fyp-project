import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!token && !!user;
  const isAdmin = user?.role === 'admin';

  // Fetch user data on mount if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const response = await fetch('http://localhost:5000/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            setUser(data.data.user);
          } else if (response.status === 401) {
            // Token invalid, clear it
            console.log('Token invalid, clearing authentication');
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
          } else if (response.status === 429) {
            // Too many requests - don't clear token, just wait and retry
            console.log('Too many requests, waiting before retry');
            setTimeout(() => {
              fetchUser();
            }, 10000); // Wait 10 seconds before retry
            return;
          } else {
            console.error('Unexpected response status:', response.status);
            // Don't clear token for other errors, just log them
            // Keep user logged in even on temporary server errors
          }
        } catch (error) {
          console.error('Error fetching user:', error);
          // Only clear token for network errors, not for server errors
          if (error.name === 'TypeError' || error.message.includes('fetch')) {
            console.log('Network error, clearing authentication');
            localStorage.removeItem('token');
            setToken(null);
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  const value = {
    user,
    token,
    isAuthenticated,
    isAdmin,
    loading,
    login,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

