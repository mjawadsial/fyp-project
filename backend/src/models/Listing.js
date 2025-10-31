const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: [1990, 'Year must be 1990 or later'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  mileage: {
    type: Number,
    required: [true, 'Mileage is required'],
    min: [0, 'Mileage cannot be negative']
  },
  fuelType: {
    type: String,
    required: [true, 'Fuel type is required'],
    enum: ['Gasoline', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'LPG']
  },
  transmission: {
    type: String,
    required: [true, 'Transmission is required'],
    enum: ['Automatic', 'Manual', 'CVT', 'Semi-Automatic']
  },
  color: {
    type: String,
    enum: ['', 'White', 'Black', 'Silver', 'Gray', 'Red', 'Blue', 'Green', 'Brown', 'Beige', 'Yellow', 'Orange', 'Custom'],
    default: ''
  },
  askingPrice: {
    type: Number,
    required: [true, 'Asking price is required'],
    min: [10000, 'Price must be at least 10,000 PKR']
  },
  videoLink: {
    type: String,
    default: ''
  },
  priceReason: {
    type: String,
    maxlength: [500, 'Price reason cannot be more than 500 characters'],
    default: ''
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  location: {
    city: {
      type: String,
      required: [true, 'City is required']
    },
    country: {
      type: String,
      default: 'Pakistan'
    },
    coordinates: {
      lat: {
        type: Number,
        default: 0
      },
      lng: {
        type: Number,
        default: 0
      }
    }
  },
  images: {
    exterior: {
      front: { type: String, default: null },
      back: { type: String, default: null },
      left: { type: String, default: null },
      right: { type: String, default: null }
    },
    interior: {
      frontToBack: { type: String, default: null },
      backToFront: { type: String, default: null }
    },
    dashboard: { type: String, default: null }
  },
  obdData: {
    type: String,
    default: null
  },
  odometerReading: {
    detected: {
      type: Number,
      default: null
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null
    },
    source: {
      type: String,
      enum: ['vision_api', 'manual', 'none', 'openrouter', 'ai_analysis'],
      default: 'none'
    }
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'sold', 'unlisted', 'pending', 'draft'],
    default: 'active'
  },
  views: {
    type: Number,
    default: 0
  },
  inquiries: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    contactMethod: {
      type: String,
      enum: ['email', 'phone']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  featured: {
    type: Boolean,
    default: false
  },
  featuredUntil: {
    type: Date,
    default: null
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  },
  hasAIReport: {
    type: Boolean,
    default: false
  },
  aiReportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AIReport',
    default: null
  },
}, {
  timestamps: true
});

// Index for search functionality
listingSchema.index({ 
  title: 'text', 
  brand: 'text', 
  model: 'text', 
  description: 'text' 
});

// Index for filtering
listingSchema.index({ brand: 1, model: 1, year: 1, fuelType: 1, transmission: 1 });
listingSchema.index({ askingPrice: 1 });
listingSchema.index({ location: 1 });
listingSchema.index({ status: 1, featured: 1 });

// Virtual for total images
listingSchema.virtual('totalImages').get(function() {
  const exteriorCount = Object.values(this.images.exterior).filter(img => img).length;
  const interiorCount = Object.values(this.images.interior).filter(img => img).length;
  return exteriorCount + interiorCount;
});

// Method to increment views
listingSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to add inquiry
listingSchema.methods.addInquiry = function(userId, message, contactMethod) {
  this.inquiries.push({
    user: userId,
    message,
    contactMethod,
    createdAt: new Date()
  });
  return this.save();
};

module.exports = mongoose.model('Listing', listingSchema);

