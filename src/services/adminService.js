const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const adminService = {

  async getStats() {
    const response = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch admin stats');
    }
    
    return response.json();
  },

  async getPendingReviews(page = 1, limit = 20) {
    const response = await fetch(`${API_BASE_URL}/admin/reviews/pending?page=${page}&limit=${limit}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch pending reviews');
    }
    
    return response.json();
  },

  async approveReview(reviewId, adminNote = '') {
    const response = await fetch(`${API_BASE_URL}/admin/reviews/${reviewId}/approve`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ adminNote })
    });
    
    if (!response.ok) {
      throw new Error('Failed to approve review');
    }
    
    return response.json();
  },

  async rejectReview(reviewId, adminNote = '') {
    const response = await fetch(`${API_BASE_URL}/admin/reviews/${reviewId}/reject`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ adminNote })
    });
    
    if (!response.ok) {
      throw new Error('Failed to reject review');
    }
    
    return response.json();
  },

  async getUsers(page = 1, limit = 20, search = '') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search })
    });
    
    const response = await fetch(`${API_BASE_URL}/admin/users?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    
    return response.json();
  },

  async updateUser(userId, userData) {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to update user');
    }
    
    return response.json();
  },

  async getListings(page = 1, limit = 20, status = 'all', search = '') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status !== 'all' && { status }),
      ...(search && { search })
    });
    
    const response = await fetch(`${API_BASE_URL}/admin/listings?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch listings');
    }
    
    return response.json();
  },

  async deleteListing(listingId) {
    const response = await fetch(`${API_BASE_URL}/admin/listings/${listingId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete listing');
    }
    
    return response.json();
  },

  async getReports(page = 1, limit = 20, status = 'all') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status !== 'all' && { status })
    });
    
    const response = await fetch(`${API_BASE_URL}/admin/reports?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch reports');
    }
    
    return response.json();
  },

  async updateReportStatus(reportId, status, adminNote = '') {
    const response = await fetch(`${API_BASE_URL}/admin/reports/${reportId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ status, adminNote })
    });
    
    if (!response.ok) {
      throw new Error('Failed to update report status');
    }
    
    return response.json();
  },

  async sendMessage(to, subject, content, priority = 'normal') {
    const response = await fetch(`${API_BASE_URL}/admin/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ to, subject, content, priority })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send message');
    }
    
    return response.json();
  },

  async getUserMessages(userId, page = 1, limit = 20) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await fetch(`${API_BASE_URL}/admin/messages/${userId}?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch user messages');
    }
    
    return response.json();
  },

  async getNotifications(page = 1, limit = 20, unreadOnly = false) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(unreadOnly && { unreadOnly: 'true' })
    });
    
    const response = await fetch(`${API_BASE_URL}/admin/notifications?${params}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch notifications');
    }
    
    return response.json();
  },

  async syncUserStats(userId = null) {
    const response = await fetch(`${API_BASE_URL}/admin/sync-stats`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userId })
    });
    
    if (!response.ok) {
      throw new Error('Failed to sync user stats');
    }
    
    return response.json();
  }
};
