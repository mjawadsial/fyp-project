const User = require('../models/User');

class AIReportUsageService {
  /**
   * Check if user can generate AI report based on their subscription tier
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Usage check result
   */
  async checkUsageLimit(userId) {
    try {
      const user = await User.findById(userId).select('subscriptionTier subscriptionExpiresAt aiReportUsage');
      
      if (!user) {
        return {
          canGenerate: false,
          reason: 'User not found',
          resetDate: null
        };
      }

      // Check if subscription is active
      const isSubscriptionActive = user.subscriptionExpiresAt && new Date() < new Date(user.subscriptionExpiresAt);
      
      // Reset counters if needed
      await this.resetCountersIfNeeded(user);

      // Check limits based on subscription tier
      switch (user.subscriptionTier) {
        case 'free':
          // Free users: 5 AI reports lifetime
          if (user.aiReportUsage.lifetimeCount >= 5) {
            return {
              canGenerate: false,
              reason: 'Lifetime limit reached (5 reports total)',
              resetDate: null,
              tier: 'free',
              limit: 5,
              used: user.aiReportUsage.lifetimeCount
            };
          }
          return {
            canGenerate: true,
            tier: 'free',
            limit: 5,
            used: user.aiReportUsage.lifetimeCount,
            remaining: 5 - user.aiReportUsage.lifetimeCount
          };

        case 'basic': // $4.99 tier - 30 requests per month
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'basic',
              limit: 30
            };
          }
          if (user.aiReportUsage.monthlyCount >= 30) {
            const nextReset = new Date(user.aiReportUsage.lastMonthlyReset);
            nextReset.setMonth(nextReset.getMonth() + 1);
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (30 reports per month)',
              resetDate: nextReset,
              tier: 'basic',
              limit: 30,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'basic',
            limit: 30,
            used: user.aiReportUsage.monthlyCount,
            remaining: 30 - user.aiReportUsage.monthlyCount
          };

        case 'standard': // $9.99 tier - 80 requests per month
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'standard',
              limit: 80
            };
          }
          if (user.aiReportUsage.monthlyCount >= 80) {
            const nextReset = new Date(user.aiReportUsage.lastMonthlyReset);
            nextReset.setMonth(nextReset.getMonth() + 1);
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (80 reports per month)',
              resetDate: nextReset,
              tier: 'standard',
              limit: 80,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'standard',
            limit: 80,
            used: user.aiReportUsage.monthlyCount,
            remaining: 80 - user.aiReportUsage.monthlyCount
          };

        case 'premium': // $29.99 tier - 250 requests per month
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'premium',
              limit: 250
            };
          }
          if (user.aiReportUsage.monthlyCount >= 250) {
            const nextReset = new Date(user.aiReportUsage.lastMonthlyReset);
            nextReset.setMonth(nextReset.getMonth() + 1);
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (250 reports per month)',
              resetDate: nextReset,
              tier: 'premium',
              limit: 250,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'premium',
            limit: 250,
            used: user.aiReportUsage.monthlyCount,
            remaining: 250 - user.aiReportUsage.monthlyCount
          };

        case 'ultimate': // $49.99 tier - 400 requests per month
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'ultimate',
              limit: 400
            };
          }
          if (user.aiReportUsage.monthlyCount >= 400) {
            const nextReset = new Date(user.aiReportUsage.lastMonthlyReset);
            nextReset.setMonth(nextReset.getMonth() + 1);
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (400 reports per month)',
              resetDate: nextReset,
              tier: 'ultimate',
              limit: 400,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'ultimate',
            limit: 400,
            used: user.aiReportUsage.monthlyCount,
            remaining: 400 - user.aiReportUsage.monthlyCount
          };

        default:
          return {
            canGenerate: false,
            reason: 'Invalid subscription tier',
            resetDate: null
          };
      }
    } catch (error) {
      console.error('Error checking AI report usage limit:', error);
      return {
        canGenerate: false,
        reason: 'Error checking usage limit',
        resetDate: null
      };
    }
  }

  /**
   * Increment AI report usage counter
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Updated usage info
   */
  async incrementUsage(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      // Reset counters if needed
      await this.resetCountersIfNeeded(user);

      // Increment appropriate counter based on subscription tier
      if (user.subscriptionTier === 'free') {
        user.aiReportUsage.lifetimeCount += 1;
      } else if (['basic', 'standard', 'premium', 'ultimate'].includes(user.subscriptionTier)) {
        user.aiReportUsage.monthlyCount += 1;
      }

      await user.save();

      return {
        tier: user.subscriptionTier,
        lifetimeCount: user.aiReportUsage.lifetimeCount,
        weeklyCount: user.aiReportUsage.weeklyCount,
        monthlyCount: user.aiReportUsage.monthlyCount
      };
    } catch (error) {
      console.error('Error incrementing AI report usage:', error);
      throw error;
    }
  }

  /**
   * Reset counters if the reset period has passed
   * @param {Object} user - User document
   * @returns {Promise<void>}
   */
  async resetCountersIfNeeded(user) {
    const now = new Date();
    let needsSave = false;

    // Reset monthly counter if needed (for backward compatibility)
    const lastMonthlyReset = new Date(user.aiReportUsage.lastMonthlyReset);
    const monthlyResetDate = new Date(lastMonthlyReset);
    monthlyResetDate.setMonth(monthlyResetDate.getMonth() + 1);

    if (now >= monthlyResetDate) {
      user.aiReportUsage.monthlyCount = 0;
      user.aiReportUsage.lastMonthlyReset = now;
      needsSave = true;
    }

    // Reset daily counter if needed (for backward compatibility)
    const lastDailyReset = new Date(user.aiReportUsage.lastDailyReset);
    const dailyResetDate = new Date(lastDailyReset);
    dailyResetDate.setDate(dailyResetDate.getDate() + 1);

    if (now >= dailyResetDate) {
      user.aiReportUsage.dailyCount = 0;
      user.aiReportUsage.lastDailyReset = now;
      needsSave = true;
    }

    // Reset weekly counter if needed
    const lastWeeklyReset = new Date(user.aiReportUsage.lastWeeklyReset);
    const weeklyResetDate = new Date(lastWeeklyReset);
    weeklyResetDate.setDate(weeklyResetDate.getDate() + 7);

    if (now >= weeklyResetDate) {
      user.aiReportUsage.weeklyCount = 0;
      user.aiReportUsage.lastWeeklyReset = now;
      needsSave = true;
    }

    if (needsSave) {
      await user.save();
    }
  }

  /**
   * Get usage information for a user
   * @param {string} userId - User ID
   * @returns {Promise<Object>} Usage information
   */
  async getUsageInfo(userId) {
    try {
      const user = await User.findById(userId).select('subscriptionTier subscriptionExpiresAt aiReportUsage');
      
      if (!user) {
        return null;
      }

      // Reset counters if needed
      await this.resetCountersIfNeeded(user);

      const isSubscriptionActive = user.subscriptionExpiresAt && new Date() < new Date(user.subscriptionExpiresAt);

      const limits = this.getLimitsForTier(user.subscriptionTier);
      let message = '';
      let canGenerate = false;
      
      if (user.subscriptionTier === 'free') {
        canGenerate = user.aiReportUsage.lifetimeCount < limits.lifetime;
        const remaining = limits.lifetime - user.aiReportUsage.lifetimeCount;
        message = canGenerate 
          ? `${remaining} AI reports remaining (lifetime)`
          : 'Lifetime limit reached. Upgrade to generate more reports.';
      } else if (limits.monthly) {
        canGenerate = isSubscriptionActive && user.aiReportUsage.monthlyCount < limits.monthly;
        if (!isSubscriptionActive) {
          message = 'Subscription expired. Please renew to continue.';
        } else {
          const remaining = limits.monthly - user.aiReportUsage.monthlyCount;
          message = canGenerate 
            ? `${remaining} AI reports remaining this month`
            : 'Monthly limit reached. Resets next month.';
        }
      }

      return {
        tier: user.subscriptionTier,
        isActive: isSubscriptionActive,
        canGenerate,
        message,
        monthlyCount: user.aiReportUsage.monthlyCount,
        lifetimeCount: user.aiReportUsage.lifetimeCount,
        dailyCount: user.aiReportUsage.dailyCount,
        lastMonthlyReset: user.aiReportUsage.lastMonthlyReset,
        lastDailyReset: user.aiReportUsage.lastDailyReset,
        limits
      };
    } catch (error) {
      console.error('Error getting usage info:', error);
      return null;
    }
  }

  /**
   * Get limits for a subscription tier
   * @param {string} tier - Subscription tier
   * @returns {Object} Limits information
   */
  getLimitsForTier(tier) {
    switch (tier) {
      case 'free':
        return {
          lifetime: 5,
          monthly: null,
          description: '5 AI reports lifetime'
        };
      case 'basic':
        return {
          lifetime: null,
          monthly: 30,
          description: '30 AI reports per month'
        };
      case 'standard':
        return {
          lifetime: null,
          monthly: 80,
          description: '80 AI reports per month'
        };
      case 'premium':
        return {
          lifetime: null,
          monthly: 250,
          description: '250 AI reports per month'
        };
      case 'ultimate':
        return {
          lifetime: null,
          monthly: 400,
          description: '400 AI reports per month'
        };
      default:
        return {
          lifetime: 0,
          monthly: 0,
          description: 'No AI reports allowed'
        };
    }
  }
}

module.exports = new AIReportUsageService();
