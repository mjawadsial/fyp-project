const User = require('../models/User');

class AIReportUsageService {
  /**
   * Normalize subscription tier (maps old 'pro' to 'premium')
   * @param {string} tier - Subscription tier
   * @returns {string} Normalized tier
   */
  normalizeTier(tier) {
    if (tier === 'pro') {
      return 'premium';
    }
    return tier;
  }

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

      // Normalize tier before processing
      const normalizedTier = this.normalizeTier(user.subscriptionTier);
      if (normalizedTier !== user.subscriptionTier) {
        user.subscriptionTier = normalizedTier;
      }

      // Check if subscription is active
      let isSubscriptionActive = false;
      
      // For paid tiers, check if subscription is active
      if (['basic', 'standard', 'premium', 'ultimate'].includes(user.subscriptionTier)) {
        if (user.subscriptionExpiresAt) {
          isSubscriptionActive = new Date() < new Date(user.subscriptionExpiresAt);
        } else {
          // If paid tier but no expiration date, set it to 30 days from now (shouldn't happen, but handle it)
          console.warn(`User ${userId} has ${user.subscriptionTier} tier but no expiration date. Setting expiration to 30 days from now.`);
          const now = new Date();
          const expirationDate = new Date(now);
          expirationDate.setDate(expirationDate.getDate() + 30);
          user.subscriptionExpiresAt = expirationDate;
          if (!user.subscriptionTierChangedAt) {
            user.subscriptionTierChangedAt = now;
          }
          await user.save();
          isSubscriptionActive = true;
        }
      }
      
      // Reset counters if needed
      await this.resetCountersIfNeeded(user);

      // Check limits based on subscription tier
      switch (user.subscriptionTier) {
        case 'free':
          // Free users: 3 AI reports lifetime (matching Pricing.jsx)
          if (user.aiReportUsage.lifetimeCount >= 3) {
            return {
              canGenerate: false,
              reason: 'Lifetime limit reached (3 reports total)',
              resetDate: null,
              tier: 'free',
              limit: 3,
              used: user.aiReportUsage.lifetimeCount
            };
          }
          return {
            canGenerate: true,
            tier: 'free',
            limit: 3,
            used: user.aiReportUsage.lifetimeCount,
            remaining: 3 - user.aiReportUsage.lifetimeCount
          };

        case 'basic': // $4.99 tier - 10 requests per month (matching Pricing.jsx)
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'basic',
              limit: 10
            };
          }
          if (user.aiReportUsage.monthlyCount >= 10) {
            // Use subscription expiration date instead of monthly reset
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (10 reports per month)',
              resetDate: nextReset,
              tier: 'basic',
              limit: 10,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'basic',
            limit: 10,
            used: user.aiReportUsage.monthlyCount,
            remaining: 10 - user.aiReportUsage.monthlyCount
          };

        case 'standard': // $9.99 tier - 25 requests per month (matching Pricing.jsx)
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'standard',
              limit: 25
            };
          }
          if (user.aiReportUsage.monthlyCount >= 25) {
            // Use subscription expiration date instead of monthly reset
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (25 reports per month)',
              resetDate: nextReset,
              tier: 'standard',
              limit: 25,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'standard',
            limit: 25,
            used: user.aiReportUsage.monthlyCount,
            remaining: 25 - user.aiReportUsage.monthlyCount
          };

        case 'premium': // $29.99 tier - 70 requests per month (matching Pricing.jsx)
        case 'pro': // Legacy tier - map to premium
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'premium',
              limit: 70
            };
          }
          if (user.aiReportUsage.monthlyCount >= 70) {
            // Use subscription expiration date instead of monthly reset
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (70 reports per month)',
              resetDate: nextReset,
              tier: 'premium',
              limit: 70,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'premium',
            limit: 70,
            used: user.aiReportUsage.monthlyCount,
            remaining: 70 - user.aiReportUsage.monthlyCount
          };

        case 'ultimate': // $49.99 tier - 150 requests per month (matching Pricing.jsx)
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'ultimate',
              limit: 150
            };
          }
          if (user.aiReportUsage.monthlyCount >= 150) {
            // Use subscription expiration date instead of monthly reset
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (150 reports per month)',
              resetDate: nextReset,
              tier: 'ultimate',
              limit: 150,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'ultimate',
            limit: 150,
            used: user.aiReportUsage.monthlyCount,
            remaining: 150 - user.aiReportUsage.monthlyCount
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

      // Normalize tier before processing
      const normalizedTier = this.normalizeTier(user.subscriptionTier);
      if (normalizedTier !== user.subscriptionTier) {
        user.subscriptionTier = normalizedTier;
      }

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
    // Normalize tier before saving
    const normalizedTier = this.normalizeTier(user.subscriptionTier);
    if (normalizedTier !== user.subscriptionTier) {
      user.subscriptionTier = normalizedTier;
    }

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
      const user = await User.findById(userId).select('subscriptionTier subscriptionExpiresAt subscriptionTierChangedAt aiReportUsage');
      
      if (!user) {
        return null;
      }

      // Normalize tier before processing
      const normalizedTier = this.normalizeTier(user.subscriptionTier);
      if (normalizedTier !== user.subscriptionTier) {
        user.subscriptionTier = normalizedTier;
      }

      // Reset counters if needed
      await this.resetCountersIfNeeded(user);

      // Check if subscription is active (for paid tiers)
      let isSubscriptionActive = false;
      if (['basic', 'standard', 'premium', 'ultimate'].includes(user.subscriptionTier)) {
        if (user.subscriptionExpiresAt) {
          isSubscriptionActive = new Date() < new Date(user.subscriptionExpiresAt);
        } else {
          // If paid tier but no expiration date, set it to 30 days from now
          const now = new Date();
          const expirationDate = new Date(now);
          expirationDate.setDate(expirationDate.getDate() + 30);
          user.subscriptionExpiresAt = expirationDate;
          if (!user.subscriptionTierChangedAt) {
            user.subscriptionTierChangedAt = now;
          }
          await user.save();
          isSubscriptionActive = true;
        }
      }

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

      // Calculate expiration date: 30 days from tier change date (or use subscriptionExpiresAt if set)
      let expirationDate = null;
      if (user.subscriptionTier !== 'free') {
        if (user.subscriptionTierChangedAt) {
          expirationDate = new Date(user.subscriptionTierChangedAt);
          expirationDate.setDate(expirationDate.getDate() + 30); // 30 days from tier change
        } else if (user.subscriptionExpiresAt) {
          expirationDate = user.subscriptionExpiresAt;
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
        subscriptionExpiresAt: expirationDate,
        subscriptionTierChangedAt: user.subscriptionTierChangedAt,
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
          lifetime: 3,
          monthly: null,
          description: '3 AI reports lifetime'
        };
      case 'basic':
        return {
          lifetime: null,
          monthly: 10,
          description: '10 AI reports per month'
        };
      case 'standard':
        return {
          lifetime: null,
          monthly: 25,
          description: '25 AI reports per month'
        };
      case 'premium':
      case 'pro': // Legacy tier - map to premium
        return {
          lifetime: null,
          monthly: 70,
          description: '70 AI reports per month'
        };
      case 'ultimate':
        return {
          lifetime: null,
          monthly: 150,
          description: '150 AI reports per month'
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
