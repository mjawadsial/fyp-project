const mongoose = require('mongoose');

const carPriceSchema = new mongoose.Schema({
  brand: {
    type: String,
    required: true,
    lowercase: true
  },
  model: {
    type: String,
    required: true,
    lowercase: true
  },
  year: {
    type: Number,
    required: true
  },
  averagePrice: {
    type: Number,
    required: true
  },
  priceRange: {
    min: Number,
    max: Number,
    median: Number
  },
  sourcePrices: [{
    source: String,
    price: Number,
    url: String,
    scrapedAt: {
      type: Date,
      default: Date.now
    }
  }],
  listingCount: {
    type: Number,
    default: 0
  },
  dataSource: {
    type: String,
    enum: ['pakwheels', 'olx', 'google', 'carmax', 'aggregated', 'fallback'],
    default: 'aggregated'
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  nextUpdate: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
  },
  isStale: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
carPriceSchema.index({ brand: 1, model: 1, year: 1 }, { unique: true });
carPriceSchema.index({ lastUpdated: 1 });
carPriceSchema.index({ nextUpdate: 1 });

// Static method to find or create car price
carPriceSchema.statics.findOrCreate = async function(brand, model, year) {
  const carPrice = await this.findOne({ brand, model, year });
  if (carPrice) {
    return carPrice;
  }
  
  return new this({
    brand: brand.toLowerCase(),
    model: model.toLowerCase(),
    year: parseInt(year),
    averagePrice: 0,
    priceRange: { min: 0, max: 0, median: 0 },
    sourcePrices: [],
    dataSource: 'fallback'
  });
};

// Method to check if price data needs updating
carPriceSchema.methods.needsUpdate = function() {
  return Date.now() > this.nextUpdate || this.isStale;
};

// Method to update price data
carPriceSchema.methods.updatePriceData = function(newData) {
  this.averagePrice = newData.averagePrice;
  this.priceRange = newData.priceRange;
  this.sourcePrices = newData.sourcePrices || this.sourcePrices;
  this.listingCount = newData.listingCount || this.listingCount;
  this.dataSource = newData.dataSource || this.dataSource;
  this.lastUpdated = new Date();
  this.nextUpdate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Next week
  this.isStale = false;
  return this.save();
};

module.exports = mongoose.model('CarPrice', carPriceSchema);
