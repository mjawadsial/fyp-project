const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: [true, 'Listing reference is required']
  },
  contactMethod: {
    type: String,
    enum: ['email', 'phone'],
    required: [true, 'Contact method is required']
  },
  sellerContact: {
    type: String,
    required: [true, 'Seller contact info is required']
  }
}, {
  timestamps: true
});

inquirySchema.index({ user: 1, listing: 1 }, { unique: true });

inquirySchema.index({ listing: 1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
