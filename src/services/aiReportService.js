import axiosInstance from '../utils/axiosConfig';

class AIReportService {
  
  async checkUsageLimit() {
    try {
      const response = await axiosInstance.get('/ai-reports/usage');
      return response.data.data.usageInfo;
    } catch (error) {
      console.error('Error checking usage limit:', error);
      throw error;
    }
  }

  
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

  
  async getReportById(reportId) {
    try {
      const response = await axiosInstance.get(`/ai-reports/${reportId}`);
      return response.data.data.aiReport;
    } catch (error) {

      if (error.response && (error.response.status === 403 || error.response.status === 404)) {
        console.log('AI report not accessible:', error.response.status);
        return null;
      }
      console.error('Error fetching AI report:', error);
      throw error;
    }
  }

  
  async getReportByListing(listingId) {
    try {
      const response = await axiosInstance.get(`/ai-reports/listing/${listingId}`);
      return response.data.data.aiReport;
    } catch (error) {
      console.error('Error fetching AI report by listing:', error);
      throw error;
    }
  }

  
  async getRemainingGenerations() {
    try {
      const usageInfo = await this.checkUsageLimit();
      
      let remaining = 0;
      let resetDate = null;
      let message = '';
      const limits = usageInfo.limits || {};

      switch (usageInfo.tier) {
        case 'free':
          remaining = (limits.lifetime || 3) - (usageInfo.lifetimeCount || 0);
          message = `${remaining} of ${limits.lifetime || 3} lifetime generations remaining`;
          break;
        case 'basic':
        case 'standard':
        case 'premium':
        case 'ultimate':
          const monthlyLimit = limits.monthly || 0;
          const monthlyUsed = usageInfo.monthlyCount || 0;
          remaining = monthlyLimit - monthlyUsed;

          if (usageInfo.subscriptionExpiresAt) {
            resetDate = new Date(usageInfo.subscriptionExpiresAt);
            message = `${remaining} of ${monthlyLimit} monthly generations remaining (expires on ${resetDate.toLocaleDateString()})`;
          } else if (usageInfo.lastMonthlyReset) {

            const nextReset = new Date(usageInfo.lastMonthlyReset);
            nextReset.setMonth(nextReset.getMonth() + 1);
            resetDate = nextReset;
            message = `${remaining} of ${monthlyLimit} monthly generations remaining (resets on ${nextReset.toLocaleDateString()})`;
          } else {
            message = `${remaining} of ${monthlyLimit} monthly generations remaining`;
          }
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
        canGenerate: usageInfo.canGenerate !== false && remaining > 0,
        usageInfo
      };
    } catch (error) {
      console.error('Error getting remaining generations:', error);
      throw error;
    }
  }

  
  formatUsageMessage(usageInfo) {
    const limits = usageInfo.limits || {};
    
    switch (usageInfo.tier) {
      case 'free':
        const freeRemaining = (limits.lifetime || 5) - (usageInfo.lifetimeCount || 0);
        return `${freeRemaining} of ${limits.lifetime || 5} lifetime generations remaining`;
      case 'basic':
      case 'standard':
      case 'premium':
      case 'ultimate':
        const monthlyLimit = limits.monthly || 0;
        const monthlyUsed = usageInfo.monthlyCount || 0;
        const monthlyRemaining = monthlyLimit - monthlyUsed;
        
        if (usageInfo.lastMonthlyReset) {
          const nextReset = new Date(usageInfo.lastMonthlyReset);
          nextReset.setMonth(nextReset.getMonth() + 1);
          return `${monthlyRemaining} of ${monthlyLimit} monthly generations remaining (resets on ${nextReset.toLocaleDateString()})`;
        }
        return `${monthlyRemaining} of ${monthlyLimit} monthly generations remaining`;
      default:
        return usageInfo.message || 'No generations available';
    }
  }

  
  hasReachedLimit(usageInfo) {
    const limits = usageInfo.limits || {};
    
    switch (usageInfo.tier) {
      case 'free':
        return (usageInfo.lifetimeCount || 0) >= (limits.lifetime || 5);
      case 'basic':
      case 'standard':
      case 'premium':
      case 'ultimate':
        return (usageInfo.monthlyCount || 0) >= (limits.monthly || 0);
      default:
        return true;
    }
  }
}

export default new AIReportService();
