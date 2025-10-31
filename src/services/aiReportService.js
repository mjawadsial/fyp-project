import axiosInstance from '../utils/axiosConfig';

class AIReportService {
  /**
   * Check if user can generate AI report based on their subscription tier
   * @returns {Promise<Object>} Usage check result
   */
  async checkUsageLimit() {
    try {
      const response = await axiosInstance.get('/ai-reports/usage');
      return response.data.data.usageInfo;
    } catch (error) {
      console.error('Error checking usage limit:', error);
      throw error;
    }
  }

  /**
   * Generate AI report for a listing
   * @param {Object} carData - Car information
   * @param {Object} images - Image data
   * @param {string} obdData - OBD data
   * @param {string} listingId - Optional listing ID for post-listing reports
   * @param {string} generationType - 'pre-listing' or 'post-listing'
   * @returns {Promise<Object>} Generated report data
   */
  async generateReport(carData, images, obdData, listingId = null, generationType = 'pre-listing') {
    try {
      const response = await axiosInstance.post('/ai-reports/generate', {
        carData,
        images,
        obdData,
        listingId,
        generationType
      });
      return response.data.data;
    } catch (error) {
      console.error('Error generating AI report:', error);
      throw error;
    }
  }

  /**
   * Get AI report by ID
   * @param {string} reportId - Report ID
   * @returns {Promise<Object|null>} Report data or null if not found/no access
   */
  async getReportById(reportId) {
    try {
      const response = await axiosInstance.get(`/ai-reports/${reportId}`);
      return response.data.data.aiReport;
    } catch (error) {
      // Don't throw on 403 (access denied) or 404 (not found) - just return null
      // These are expected when users try to access reports they don't have access to
      if (error.response && (error.response.status === 403 || error.response.status === 404)) {
        console.log('AI report not accessible:', error.response.status);
        return null;
      }
      console.error('Error fetching AI report:', error);
      throw error;
    }
  }

  /**
   * Get AI report by listing ID
   * @param {string} listingId - Listing ID
   * @returns {Promise<Object>} Report data
   */
  async getReportByListing(listingId) {
    try {
      const response = await axiosInstance.get(`/ai-reports/listing/${listingId}`);
      return response.data.data.aiReport;
    } catch (error) {
      console.error('Error fetching AI report by listing:', error);
      throw error;
    }
  }

  /**
   * Get remaining generations for current user
   * @returns {Promise<Object>} Usage information with remaining counts
   */
  async getRemainingGenerations() {
    try {
      const usageInfo = await this.checkUsageLimit();
      
      let remaining = 0;
      let resetDate = null;
      let message = '';

      switch (usageInfo.tier) {
        case 'free':
          remaining = 5 - usageInfo.lifetimeCount;
          message = `${remaining} of 5 lifetime generations remaining`;
          break;
        case 'premium':
          remaining = 3 - usageInfo.weeklyCount;
          const nextReset = new Date(usageInfo.lastWeeklyReset);
          nextReset.setDate(nextReset.getDate() + 7);
          resetDate = nextReset;
          message = `${remaining} of 3 weekly generations remaining (resets on ${nextReset.toLocaleDateString()})`;
          break;
        case 'pro':
          remaining = 'unlimited';
          message = 'Unlimited generations';
          break;
        default:
          remaining = 0;
          message = 'No generations available';
      }

      return {
        tier: usageInfo.tier,
        remaining,
        resetDate,
        message,
        canGenerate: remaining !== 0,
        usageInfo
      };
    } catch (error) {
      console.error('Error getting remaining generations:', error);
      throw error;
    }
  }

  /**
   * Format usage message for display
   * @param {Object} usageInfo - Usage information
   * @returns {string} Formatted message
   */
  formatUsageMessage(usageInfo) {
    switch (usageInfo.tier) {
      case 'free':
        const freeRemaining = 5 - usageInfo.lifetimeCount;
        return `${freeRemaining} of 5 lifetime generations remaining`;
      case 'premium':
        const premiumRemaining = 3 - usageInfo.weeklyCount;
        const nextReset = new Date(usageInfo.lastWeeklyReset);
        nextReset.setDate(nextReset.getDate() + 7);
        return `${premiumRemaining} of 3 weekly generations remaining (resets on ${nextReset.toLocaleDateString()})`;
      case 'pro':
        return 'Unlimited generations';
      default:
        return 'No generations available';
    }
  }

  /**
   * Check if user has reached their limit
   * @param {Object} usageInfo - Usage information
   * @returns {boolean} True if limit reached
   */
  hasReachedLimit(usageInfo) {
    switch (usageInfo.tier) {
      case 'free':
        return usageInfo.lifetimeCount >= 5;
      case 'premium':
        return usageInfo.weeklyCount >= 3;
      case 'pro':
        return false; // Unlimited
      default:
        return true;
    }
  }
}

export default new AIReportService();
