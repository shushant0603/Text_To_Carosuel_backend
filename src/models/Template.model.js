/**
 * 🎨 Template Model
 * 
 * Pre-made carousel templates
 * - Style configurations
 * - Layout options
 * - Color schemes
 */

const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  // Basic info
  name: {
    type: String,
    required: true,
    unique: true
  },
  
  displayName: {
    type: String,
    required: true
  },
  
  description: String,
  
  // Preview image
  previewImage: String,
  
  // Category
  category: {
    type: String,
    enum: ['tech', 'business', 'personal', 'education', 'creative', 'minimal'],
    default: 'minimal'
  },

  // Style configuration
  style: {
    // Colors
    backgroundColor: { type: String, default: '#FFFFFF' },
    backgroundGradient: String, // e.g., 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    textColor: { type: String, default: '#1A1A1A' },
    accentColor: { type: String, default: '#0077B5' },
    secondaryColor: String,
    
    // Typography
    fontFamily: { type: String, default: 'Inter' },
    titleFontSize: { type: Number, default: 32 },
    contentFontSize: { type: Number, default: 18 },
    
    // Layout
    padding: { type: Number, default: 40 },
    borderRadius: { type: Number, default: 0 },
    
    // Effects
    hasShadow: { type: Boolean, default: false },
    hasGlow: { type: Boolean, default: false },
    glowColor: String
  },

  // Slide-specific configurations
  slideConfig: {
    hook: {
      layout: { type: String, enum: ['center', 'left', 'right'], default: 'center' },
      showIcon: { type: Boolean, default: true },
      iconStyle: String
    },
    content: {
      layout: { type: String, enum: ['center', 'left', 'card'], default: 'left' },
      showNumber: { type: Boolean, default: true },
      showBullets: { type: Boolean, default: true },
      bulletStyle: { type: String, enum: ['dot', 'check', 'arrow', 'number'], default: 'check' }
    },
    cta: {
      layout: { type: String, enum: ['center', 'left', 'card'], default: 'center' },
      showSocialIcons: { type: Boolean, default: true }
    }
  },

  // Premium flag
  isPremium: {
    type: Boolean,
    default: false
  },

  // Popularity
  usageCount: {
    type: Number,
    default: 0
  },

  // Status
  isActive: {
    type: Boolean,
    default: true
  }

}, {
  timestamps: true
});

// ======================
// INDEXES
// ======================
templateSchema.index({ category: 1, isActive: 1 });
templateSchema.index({ usageCount: -1 });

// ======================
// STATICS
// ======================

// Get popular templates
templateSchema.statics.getPopular = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ usageCount: -1 })
    .limit(limit);
};

// Get by category
templateSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true });
};

// Increment usage
templateSchema.statics.incrementUsage = function(templateId) {
  return this.findByIdAndUpdate(templateId, { $inc: { usageCount: 1 } });
};

module.exports = mongoose.model('Template', templateSchema);
