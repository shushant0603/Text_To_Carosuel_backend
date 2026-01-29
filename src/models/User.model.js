/**
 * 👤 User Model
 * 
 * User ka database schema
 * - Authentication fields
 * - Profile information
 * - Brand kit reference
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Info
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default
  },

  // Profile
  avatar: {
    type: String,
    default: null
  },
  
  linkedinHandle: {
    type: String,
    trim: true
  },

  // Subscription
  plan: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    default: 'free'
  },
  
  exportsRemaining: {
    type: Number,
    default: 3 // Free users get 3 exports/month
  },
  
  exportsResetDate: {
    type: Date,
    default: () => new Date(new Date().setMonth(new Date().getMonth() + 1))
  },

  // Brand Kit (Pro feature)
  brandKit: {
    logo: String,
    primaryColor: { type: String, default: '#0077B5' },
    secondaryColor: { type: String, default: '#00A0DC' },
    fontFamily: { type: String, default: 'Inter' }
  },

  // Settings
  preferences: {
    defaultTemplate: { type: String, default: 'minimal' },
    darkMode: { type: Boolean, default: false }
  },

  // Verification
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,

  // Timestamps
  lastLogin: Date

}, {
  timestamps: true // Adds createdAt and updatedAt
});

// ======================
// INDEXES
// ======================
userSchema.index({ email: 1 });

// ======================
// PRE-SAVE HOOKS
// ======================

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ======================
// METHODS
// ======================

// Compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check if can export (based on plan)
userSchema.methods.canExport = function() {
  if (this.plan === 'pro' || this.plan === 'enterprise') return true;
  
  // Reset exports if month has passed
  if (new Date() > this.exportsResetDate) {
    this.exportsRemaining = 3;
    this.exportsResetDate = new Date(new Date().setMonth(new Date().getMonth() + 1));
  }
  
  return this.exportsRemaining > 0;
};

// Decrement exports
userSchema.methods.decrementExports = async function() {
  if (this.plan === 'free') {
    this.exportsRemaining -= 1;
    await this.save();
  }
};

module.exports = mongoose.model('User', userSchema);
