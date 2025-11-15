const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^\+92\d{10}$/, 'Please enter a valid Pakistani phone number']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  subscriptionTier: {
    type: String,
    enum: ['free', 'basic', 'standard', 'premium', 'ultimate'],
    default: 'free'
  },
  subscriptionExpiresAt: {
    type: Date,
    default: null
  },
  subscriptionTierChangedAt: {
    type: Date,
    default: null
  },
  verificationCode: {
    type: String,
    select: false
  },
  verificationCodeExpires: {
    type: Date,
    select: false
  },
  avatar: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot be more than 500 characters'],
    default: ''
  },
  location: {
    city: {
      type: String,
      required: true
    },
    country: {
      type: String,
      default: 'Pakistan'
    }
  },
  contactPrivacy: {
    emailPublic: {
      type: Boolean,
      default: false
    },
    phonePublic: {
      type: Boolean,
      default: false
    }
  },
  stats: {
    totalListings: {
      type: Number,
      default: 0
    },
    activeListings: {
      type: Number,
      default: 0
    },
    unlistedListings: {
      type: Number,
      default: 0
    },
    soldCars: {
      type: Number,
      default: 0
    },
    totalViews: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  },
  aiReportUsage: {
    monthlyCount: {
      type: Number,
      default: 0
    },
    dailyCount: {
      type: Number,
      default: 0
    },
    lifetimeCount: {
      type: Number,
      default: 0
    },
    weeklyCount: {
      type: Number,
      default: 0
    },
    lastMonthlyReset: {
      type: Date,
      default: Date.now
    },
    lastDailyReset: {
      type: Date,
      default: Date.now
    },
    lastWeeklyReset: {
      type: Date,
      default: Date.now
    }
  }
}, {
  timestamps: true
});

// Normalize subscription tier before saving (convert 'pro' to 'premium')
userSchema.pre('save', function(next) {
  if (this.subscriptionTier === 'pro') {
    this.subscriptionTier = 'premium';
  }
  next();
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.verificationCode;
  return user;
};

module.exports = mongoose.model('User', userSchema);

