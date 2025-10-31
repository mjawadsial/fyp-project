const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Record an inquiry for a listing
export const recordInquiry = async (listingId, contactMethod, sellerContact) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${API_URL}/inquiries/${listingId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ contactMethod, sellerContact })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to record inquiry');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error recording inquiry:', error);
    throw error;
  }
};

// Check if user has inquired about a listing
export const checkInquiry = async (listingId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return { hasInquired: false };
    }

    const response = await fetch(`${API_URL}/inquiries/${listingId}/check`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      return { hasInquired: false };
    }
    
    return data.data;
  } catch (error) {
    console.error('Error checking inquiry:', error);
    return { hasInquired: false };
  }
};
