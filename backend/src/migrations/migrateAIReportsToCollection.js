const mongoose = require('mongoose');
const { Listing, AIReport, User } = require('../models');

/**
 * Migration script to move AI report data from listings collection to separate AIReport collection
 * This script:
 * 1. Finds all listings with AI reports
 * 2. Creates new AIReport documents
 * 3. Updates listings with aiReportId references
 * 4. Removes old AI report fields from listings
 * 5. Provides rollback capability
 */

class AIReportMigration {
  constructor() {
    this.migratedCount = 0;
    this.errors = [];
  }

  /**
   * Run the migration
   */
  async migrate() {
    try {
      console.log('🚀 Starting AI Report migration...');
      
      // Find all listings with AI reports
      const listingsWithAIReports = await Listing.find({
        $or: [
          { hasAIReport: true },
          { 'aiReport.vehicleInfo': { $exists: true } },
          { 'aiReport.exteriorCondition': { $exists: true } },
          { 'aiReport.interiorCondition': { $exists: true } }
        ]
      }).populate('seller', '_id');

      console.log(`📊 Found ${listingsWithAIReports.length} listings with AI reports`);

      for (const listing of listingsWithAIReports) {
        try {
          await this.migrateListing(listing);
          this.migratedCount++;
        } catch (error) {
          console.error(`❌ Error migrating listing ${listing._id}:`, error.message);
          this.errors.push({
            listingId: listing._id,
            error: error.message
          });
        }
      }

      console.log(`✅ Migration completed!`);
      console.log(`📈 Successfully migrated: ${this.migratedCount} listings`);
      console.log(`❌ Errors: ${this.errors.length}`);
      
      if (this.errors.length > 0) {
        console.log('🔍 Errors details:', this.errors);
      }

    } catch (error) {
      console.error('💥 Migration failed:', error);
      throw error;
    }
  }

  /**
   * Migrate a single listing
   */
  async migrateListing(listing) {
    console.log(`🔄 Migrating listing ${listing._id}...`);

    // Check if listing already has an AI report document
    if (listing.aiReportId) {
      console.log(`⏭️  Listing ${listing._id} already has aiReportId, skipping`);
      return;
    }

    // Extract AI report data from listing
    const aiReportData = this.extractAIReportData(listing);
    
    if (!aiReportData) {
      console.log(`⚠️  No AI report data found for listing ${listing._id}, skipping`);
      return;
    }

    // Create new AI report document
    const aiReport = new AIReport({
      listing: listing._id,
      generatedBy: listing.seller?._id || listing.seller?.id,
      generationType: 'post-listing', // Assume existing reports are post-listing
      ...aiReportData
    });

    await aiReport.save();
    console.log(`✅ Created AI report ${aiReport._id} for listing ${listing._id}`);

    // Update listing with reference
    await Listing.findByIdAndUpdate(listing._id, {
      aiReportId: aiReport._id,
      hasAIReport: true
    });

    console.log(`🔗 Linked AI report ${aiReport._id} to listing ${listing._id}`);
  }

  /**
   * Extract AI report data from listing
   */
  extractAIReportData(listing) {
    const data = {};

    // Extract vehicle info
    if (listing.aiReport?.vehicleInfo) {
      data.vehicleInfo = listing.aiReport.vehicleInfo;
    }

    // Extract exterior condition
    if (listing.aiReport?.exteriorCondition) {
      data.exteriorCondition = listing.aiReport.exteriorCondition;
    }

    // Extract interior condition
    if (listing.aiReport?.interiorCondition) {
      data.interiorCondition = listing.aiReport.interiorCondition;
    }

    // Extract condition score
    if (listing.aiReport?.conditionScore) {
      data.conditionScore = listing.aiReport.conditionScore;
    }

    // Extract price assessment
    if (listing.aiReport?.priceAssessment) {
      data.priceAssessment = listing.aiReport.priceAssessment;
    }

    // Extract OBD analysis
    if (listing.aiReport?.obdAnalysis) {
      data.obdAnalysis = listing.aiReport.obdAnalysis;
    }

    // Extract summary and metadata
    if (listing.aiReport?.summary) {
      data.summary = listing.aiReport.summary;
    }
    if (listing.aiReport?.generatedAt) {
      data.generatedAt = listing.aiReport.generatedAt;
    }
    if (listing.aiReport?.imageCount) {
      data.imageCount = listing.aiReport.imageCount;
    }
    if (listing.aiReport?.aiModel) {
      data.aiModel = listing.aiReport.aiModel;
    }


    // Check if we have any meaningful data
    const hasData = Object.keys(data).length > 0 && (
      data.vehicleInfo || 
      data.exteriorCondition || 
      data.interiorCondition || 
      data.conditionScore || 
      data.priceAssessment || 
      data.summary
    );

    return hasData ? data : null;
  }

  /**
   * Rollback the migration
   */
  async rollback() {
    try {
      console.log('🔄 Starting rollback...');

      // Find all AI reports created by this migration
      const aiReports = await AIReport.find({
        generationType: 'post-listing'
      });

      console.log(`📊 Found ${aiReports.length} AI reports to rollback`);

      for (const aiReport of aiReports) {
        try {
          // Remove aiReportId from listing
          await Listing.findByIdAndUpdate(aiReport.listing, {
            $unset: { aiReportId: 1 },
            $set: { hasAIReport: false }
          });

          // Delete AI report document
          await AIReport.findByIdAndDelete(aiReport._id);

          console.log(`✅ Rolled back AI report ${aiReport._id}`);
        } catch (error) {
          console.error(`❌ Error rolling back AI report ${aiReport._id}:`, error.message);
        }
      }

      console.log('✅ Rollback completed!');
    } catch (error) {
      console.error('💥 Rollback failed:', error);
      throw error;
    }
  }

  /**
   * Clean up old AI report fields from listings
   */
  async cleanup() {
    try {
      console.log('🧹 Starting cleanup of old AI report fields...');

      const result = await Listing.updateMany(
        {
          $or: [
            { 'aiReport': { $exists: true } },
            { 'aiPriceRange': { $exists: true } },
            { 'aiData': { $exists: true } },
            { 'priceAnalysis': { $exists: true } },
            { 'damageReport': { $exists: true } },
            { 'obdReport': { $exists: true } },
            { 'analysisTimestamp': { $exists: true } },
          ]
        },
        {
          $unset: {
            aiReport: 1,
            aiPriceRange: 1,
            aiData: 1,
            priceAnalysis: 1,
            damageReport: 1,
            obdReport: 1,
            analysisTimestamp: 1,
          }
        }
      );

      console.log(`✅ Cleaned up ${result.modifiedCount} listings`);
    } catch (error) {
      console.error('💥 Cleanup failed:', error);
      throw error;
    }
  }
}

// CLI interface
async function main() {
  const command = process.argv[2];
  const migration = new AIReportMigration();

  try {
    switch (command) {
      case 'migrate':
        await migration.migrate();
        break;
      case 'rollback':
        await migration.rollback();
        break;
      case 'cleanup':
        await migration.cleanup();
        break;
      case 'full':
        await migration.migrate();
        await migration.cleanup();
        break;
      default:
        console.log(`
Usage: node migrateAIReportsToCollection.js <command>

Commands:
  migrate  - Migrate AI reports to new collection
  rollback - Rollback the migration
  cleanup  - Clean up old AI report fields from listings
  full     - Run migration and cleanup

Examples:
  node migrateAIReportsToCollection.js migrate
  node migrateAIReportsToCollection.js rollback
  node migrateAIReportsToCollection.js full
        `);
        process.exit(1);
    }
  } catch (error) {
    console.error('💥 Script failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = AIReportMigration;
