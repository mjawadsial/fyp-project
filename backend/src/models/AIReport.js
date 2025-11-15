const mongoose = require('mongoose');

const aiReportSchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: false,
    default: null
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  generationType: {
    type: String,
    enum: ['pre-listing', 'post-listing'],
    required: true
  },
  // AI Report data fields (moved from Listing model)
  vehicleInfo: {
    brand: String,
    model: String,
    year: Number,
    color: String,
    confidence: Number
  },
  exteriorCondition: {
    overall: {
      type: String,
      enum: ['Excellent', 'Good', 'Fair', 'Poor']
    },
    paint: String,
    body: String,
    tires: String,
    glass: String,
    damage: [String]
  },
  interiorCondition: {
    overall: {
      type: String,
      enum: ['Excellent', 'Good', 'Fair', 'Poor']
    },
    seats: String,
    dashboard: String,
    steering: String,
    damage: [String]
  },
  conditionScore: {
    exterior: {
      type: Number,
      min: 1,
      max: 10
    },
    interior: {
      type: Number,
      min: 1,
      max: 10
    },
    overall: {
      type: Number,
      min: 1,
      max: 10
    }
  },
  priceAssessment: {
    marketPrice: Number,
    conditionAdjustment: Number,
    suggestedRange: {
      min: Number,
      max: Number
    },
    confidence: Number
  },
  obdAnalysis: {
    hasData: {
      type: Boolean,
      default: false
    },
    summary: String,
    issues: [String],
    recommendations: [String],
    dataPoints: Number
  },
  summary: String,
  generatedAt: {
    type: Date,
    default: Date.now
  },
  imageCount: Number,
  aiModel: String,
  odometerAnalysis: {
    imageReading: Number,
    providedReading: Number,
    match: Boolean,
    discrepancy: Number,
    confidence: Number,
    notes: String
  },
  imageIntegrity: {
    tamperingDetected: Boolean,
    tamperingConfidence: Number,
    tamperingDetails: [String],
    imageQuality: String,
    suspiciousElements: [String],
    recommendations: [String]
  },
  individualImageAnalysis: {
    frontView: String,
    backView: String,
    leftSide: String,
    rightSide: String,
    frontSeats: String,
    backSeats: String,
    dashboard: String
  },
  imageConsistencyCheck: {
    allImagesSameVehicle: Boolean,
    locationConsistency: Boolean,
    lightingConsistency: Boolean,
    discrepancies: [String],
    suspiciousContent: [String],
    imageQualityIssues: [String]
  },
  priceBreakdown: {
    baseMarketPrice: Number,
    mileagePenalty: Number,
    damagePenalty: Number,
    obdPenalty: Number,
    missingImagesPenalty: Number,
    missingOBDPenalty: Number,
    totalPenalties: Number,
    finalSuggestedPrice: Number,
    percentageBreakdown: {
      mileageImpact: Number,
      damageImpact: Number,
      obdImpact: Number,
      missingImagesImpact: Number,
      missingOBDImpact: Number,
      totalImpact: Number
    },
    missingDataInfo: {
      expectedSlots: Number,
      providedSlots: Number,
      missingSlots: Number,
      missingSlotNames: [String],
      obdProvided: Boolean
    }
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
aiReportSchema.index(
  { listing: 1 },
  {
    unique: true,
    partialFilterExpression: {
      listing: { $exists: true, $ne: null }
    }
  }
);
aiReportSchema.index({ generatedBy: 1 });
aiReportSchema.index({ generationType: 1 });
aiReportSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AIReport', aiReportSchema);
