const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Get reviews for a listing
export const getListingReviews = async (listingId, page = 1) => {
  try {
    const response = await fetch(`${API_URL}/reviews/listing/${listingId}?page=${page}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch reviews');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error fetching reviews:', error);
    throw error;
  }
};

// Add a review
export const addReview = async (listingId, rating, comment) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${API_URL}/reviews/${listingId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ rating, comment })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to add review');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error adding review:', error);
    throw error;
  }
};

// Check if user can review
export const canReviewListing = async (listingId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      return { canReview: false, reason: 'Please login to review' };
    }

    const response = await fetch(`${API_URL}/reviews/can-review/${listingId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      return { canReview: false, reason: 'Error checking review status' };
    }
    
    return data.data;
  } catch (error) {
    console.error('Error checking review eligibility:', error);
    return { canReview: false, reason: 'Error checking review status' };
  }
};

// Get user's reviews
export const getUserReviews = async () => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${API_URL}/reviews/my-reviews`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch user reviews');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    throw error;
  }
};

// Delete a review
export const deleteReview = async (reviewId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete review');
    }
    
    return data;
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};

