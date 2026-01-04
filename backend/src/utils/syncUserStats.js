const { User, Listing } = require('../models');

/**
 * Recalculates and syncs user stats based on actual listing data
 * @param {String} userId - Optional user ID to sync specific user, otherwise syncs all users
 */
async function syncUserStats(userId = null) {
  try {
    const filter = userId ? { _id: userId } : {};
    const users = await User.find(filter);

    console.log(`Syncing stats for ${users.length} user(s)...`);

    for (const user of users) {
      // Count listings by status
      const activeListings = await Listing.countDocuments({ 
        seller: user._id, 
        status: 'active' 
      });
      
      const unlistedListings = await Listing.countDocuments({ 
        seller: user._id, 
        status: 'unlisted' 
      });
      
      const soldCars = await Listing.countDocuments({ 
        seller: user._id, 
        status: 'sold' 
      });
      
      const totalListings = await Listing.countDocuments({ 
        seller: user._id 
      });

      // Calculate total views across all listings
      const viewsAggregation = await Listing.aggregate([
        { $match: { seller: user._id } },
        { $group: { _id: null, totalViews: { $sum: '$views' } } }
      ]);
      
      const totalViews = viewsAggregation.length > 0 ? viewsAggregation[0].totalViews : 0;

      // Update user stats
      user.stats.activeListings = activeListings;
      user.stats.unlistedListings = unlistedListings;
      user.stats.soldCars = soldCars;
      user.stats.totalListings = totalListings;
      user.stats.totalViews = totalViews;

      await user.save();

      console.log(`✓ Synced stats for ${user.name} (${user.email}):`, {
        total: totalListings,
        active: activeListings,
        unlisted: unlistedListings,
        sold: soldCars,
        views: totalViews
      });
    }

    console.log('Stats sync completed successfully!');
    return { success: true, usersUpdated: users.length };
  } catch (error) {
    console.error('Error syncing user stats:', error);
    throw error;
  }
}

module.exports = { syncUserStats };

