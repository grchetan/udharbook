// =============================================
// User Model - Authentication ke liye
// =============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic user info
  name: {
    type: String,
    required: [true, 'Naam zaroori hai'],
    trim: true,
    maxlength: [50, 'Naam 50 characters se zyada nahi ho sakta']
  },
  
  email: {
    type: String,
    required: [true, 'Email zaroori hai'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Valid email dalo']
  },
  
  password: {
    type: String,
    required: [true, 'Password zaroori hai'],
    minlength: [6, 'Password 6 characters se kam nahi hona chahiye'],
    select: false // By default password return mat karo
  },

  phone: {
    type: String,
    trim: true
  },

  // User preferences
  settings: {
    defaultReminderTime: { type: String, default: '10:00' },
    currency: { type: String, default: '₹' },
    language: { type: String, default: 'hi' },
    darkMode: { type: Boolean, default: true },
    notificationsEnabled: { type: Boolean, default: true }
  },

  // Account status
  isActive: { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// =============================================
// PASSWORD HASH KARO SAVE KARNE SE PEHLE
// =============================================
userSchema.pre('save', async function(next) {
  // Sirf tab hash karo jab password change ho
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// =============================================
// PASSWORD VERIFY KARNE KA METHOD
// =============================================
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
