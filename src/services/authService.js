const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Login user
export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    return data.data; // Returns { user, token }
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

// Register new user
export const signup = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    return data.data; // Returns { user, token }
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
};

// Send verification code
export const sendVerificationCode = async (email) => {
  try {
    const response = await fetch(`${API_URL}/auth/send-verification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to send verification code');
    }

    return data;
  } catch (error) {
    console.error('Send verification error:', error);
    throw error;
  }
};

// Verify code
export const verifyCode = async (email, code) => {
  try {
    const response = await fetch(`${API_URL}/auth/verify-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, code })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Invalid verification code');
    }

    return data;
  } catch (error) {
    console.error('Verify code error:', error);
    throw error;
  }
};

// Get current user
export const getCurrentUser = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch user');
    }

    return data.data.user;
  } catch (error) {
    console.error('Get current user error:', error);
    throw error;
  }
};

// Logout
export const logout = () => {
  localStorage.removeItem('token');
  return Promise.resolve();
};

