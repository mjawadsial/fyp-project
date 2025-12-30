import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const updateContactInfo = async (contactData, token) => {
  try {
    const response = await axios.patch(
      `${API_URL}/users/profile/contact`,
      contactData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};

export const updateProfile = async (profileData, token) => {
  try {
    const response = await axios.put(
      `${API_URL}/auth/profile`,
      profileData,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
};