// =============================================
// Contact Model - Frequent Contacts ke liye
// =============================================

const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  name: {
    type: String,
    required: [true, 'Contact naam zaroori hai'],
    trim: true
  },
  
  phone: {
    type: String,
    trim: true
  },
  
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  
  notes: {
    type: String,
    trim: true
  },
  
  // Kitni baar use hua hai
  usageCount: {
    type: Number,
    default: 0
  },
  
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Contact', contactSchema);
