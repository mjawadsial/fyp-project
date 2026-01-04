/**
 * Script to sync user stats with actual listing data
 * Run this script using: node syncStatsScript.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { syncUserStats } = require('./src/utils/syncUserStats');

async function main() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/car-purchase-system';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Get userId from command line argument if provided
    const userId = process.argv[2] || null;

    if (userId) {
      console.log(`Syncing stats for user: ${userId}`);
    } else {
      console.log('Syncing stats for all users...');
    }

    // Run the sync
    const result = await syncUserStats(userId);
    console.log('\n✓ Sync completed successfully!');
    console.log(`Total users updated: ${result.usersUpdated}`);

    // Disconnect
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

main();

