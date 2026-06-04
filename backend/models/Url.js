const mongoose = require('mongoose');

const UrlSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  originalUrl: {
    type: String,
    required: [true, 'Please provide the original URL'],
    trim: true,
  },
  shortCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  customAlias: {
    type: String,
    unique: true,
    sparse: true, // Allows null/missing values to not violate unique index
    trim: true,
  },
  clickCount: {
    type: Number,
    default: 0,
  },
  qrCodeUrl: {
    type: String,
  },
  expiryDate: {
    type: Date,
  },
}, {
  timestamps: true // Automatically handles createdAt and updatedAt
});

// Indexes for fast lookups
UrlSchema.index({ shortCode: 1 });
UrlSchema.index({ customAlias: 1 });
UrlSchema.index({ userId: 1 });

module.exports = mongoose.model('Url', UrlSchema);
