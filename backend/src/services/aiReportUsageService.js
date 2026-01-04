const User = require('../models/User');
class AIReportUsageService {
  normalizeTier(tier) {
    if (tier === 'pro') {
      return 'premium';
    }
    return tier;
  }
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
      const normalizedTier = this.normalizeTier(user.subscriptionTier);
      if (normalizedTier !== user.subscriptionTier) {
        user.subscriptionTier = normalizedTier;
      }
      let isSubscriptionActive = false;
      if (['basic', 'standard', 'premium', 'ultimate'].includes(user.subscriptionTier)) {
        if (user.subscriptionExpiresAt) {
          isSubscriptionActive = new Date() < new Date(user.subscriptionExpiresAt);
        } else {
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
      await this.resetCountersIfNeeded(user);
      switch (user.subscriptionTier) {
        case 'free':
          if (user.aiReportUsage.lifetimeCount >= 1) {
            return {
              canGenerate: false,
              reason: 'Lifetime limit reached (1 report total)',
              resetDate: null,
              tier: 'free',
              limit: 1,
              used: user.aiReportUsage.lifetimeCount
            };
          }
          return {
            canGenerate: true,
            tier: 'free',
            limit: 1,
            used: user.aiReportUsage.lifetimeCount,
            remaining: 1 - user.aiReportUsage.lifetimeCount
          };
        case 'basic':
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'basic',
              limit: 8
            };
          }
          if (user.aiReportUsage.monthlyCount >= 8) {
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (8 reports per month)',
              resetDate: nextReset,
              tier: 'basic',
              limit: 8,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'basic',
            limit: 8,
            used: user.aiReportUsage.monthlyCount,
            remaining: 8 - user.aiReportUsage.monthlyCount
          };
        case 'standard':
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'standard',
              limit: 20
            };
          }
          if (user.aiReportUsage.monthlyCount >= 20) {
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (20 reports per month)',
              resetDate: nextReset,
              tier: 'standard',
              limit: 20,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'standard',
            limit: 20,
            used: user.aiReportUsage.monthlyCount,
            remaining: 20 - user.aiReportUsage.monthlyCount
          };
        case 'premium':
        case 'pro':
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'premium',
              limit: 50
            };
          }
          if (user.aiReportUsage.monthlyCount >= 50) {
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (50 reports per month)',
              resetDate: nextReset,
              tier: 'premium',
              limit: 50,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'premium',
            limit: 50,
            used: user.aiReportUsage.monthlyCount,
            remaining: 50 - user.aiReportUsage.monthlyCount
          };
        case 'ultimate':
          if (!isSubscriptionActive) {
            return {
              canGenerate: false,
              reason: 'Subscription expired. Please renew to continue generating reports.',
              resetDate: null,
              tier: 'ultimate',
              limit: 100
            };
          }
          if (user.aiReportUsage.monthlyCount >= 100) {
            const nextReset = user.subscriptionExpiresAt ? new Date(user.subscriptionExpiresAt) : new Date(user.aiReportUsage.lastMonthlyReset);
            if (!user.subscriptionExpiresAt) {
              nextReset.setDate(nextReset.getDate() + 30);
            }
            return {
              canGenerate: false,
              reason: 'Monthly limit reached (100 reports per month)',
              resetDate: nextReset,
              tier: 'ultimate',
              limit: 100,
              used: user.aiReportUsage.monthlyCount
            };
          }
          return {
            canGenerate: true,
            tier: 'ultimate',
            limit: 100,
            used: user.aiReportUsage.monthlyCount,
            remaining: 100 - user.aiReportUsage.monthlyCount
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
  async incrementUsage(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      await this.resetCountersIfNeeded(user);
      const normalizedTier = this.normalizeTier(user.subscriptionTier);
      if (normalizedTier !== user.subscriptionTier) {
        user.subscriptionTier = normalizedTier;
      }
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
  async resetCountersIfNeeded(user) {
    const normalizedTier = this.normalizeTier(user.subscriptionTier);
    if (normalizedTier !== user.subscriptionTier) {
      user.subscriptionTier = normalizedTier;
    }
    const now = new Date();
    let needsSave = false;
    const lastMonthlyReset = new Date(user.aiReportUsage.lastMonthlyReset);
    const monthlyResetDate = new Date(lastMonthlyReset);
    monthlyResetDate.setMonth(monthlyResetDate.getMonth() + 1);
    if (now >= monthlyResetDate) {
      user.aiReportUsage.monthlyCount = 0;
      user.aiReportUsage.lastMonthlyReset = now;
      needsSave = true;
    }
    const lastDailyReset = new Date(user.aiReportUsage.lastDailyReset);
    const dailyResetDate = new Date(lastDailyReset);
    dailyResetDate.setDate(dailyResetDate.getDate() + 1);
    if (now >= dailyResetDate) {
      user.aiReportUsage.dailyCount = 0;
      user.aiReportUsage.lastDailyReset = now;
      needsSave = true;
    }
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
  async getUsageInfo(userId) {
    try {
      const user = await User.findById(userId).select('subscriptionTier subscriptionExpiresAt subscriptionTierChangedAt aiReportUsage');
      if (!user) {
        return null;
      }
      const normalizedTier = this.normalizeTier(user.subscriptionTier);
      if (normalizedTier !== user.subscriptionTier) {
        user.subscriptionTier = normalizedTier;
      }
      await this.resetCountersIfNeeded(user);
      let isSubscriptionActive = false;
      if (['basic', 'standard', 'premium', 'ultimate'].includes(user.subscriptionTier)) {
        if (user.subscriptionExpiresAt) {
          isSubscriptionActive = new Date() < new Date(user.subscriptionExpiresAt);
        } else {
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
      let expirationDate = null;
      if (user.subscriptionTier !== 'free') {
        if (user.subscriptionTierChangedAt) {
          expirationDate = new Date(user.subscriptionTierChangedAt);
          expirationDate.setDate(expirationDate.getDate() + 30);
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
  getLimitsForTier(tier) {
    switch (tier) {
      case 'free':
        return {
          lifetime: 1,
          monthly: null,
          description: '1 AI report lifetime'
        };
      case 'basic':
        return {
          lifetime: null,
          monthly: 8,
          description: '8 AI reports per month'
        };
      case 'standard':
        return {
          lifetime: null,
          monthly: 20,
          description: '20 AI reports per month'
        };
      case 'premium':
      case 'pro':
        return {
          lifetime: null,
          monthly: 50,
          description: '50 AI reports per month'
        };
      case 'ultimate':
        return {
          lifetime: null,
          monthly: 100,
          description: '100 AI reports per month'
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