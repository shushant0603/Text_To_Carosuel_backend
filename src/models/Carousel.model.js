/**
 * 🎠 Carousel Model
 * 
 * Generated carousel ka database schema
 * - Original text
 * - Generated slides
 * - Template settings
 * - Export history
 */

const mongoose = require('mongoose');

// Individual slide schema
const slideSchema = new mongoose.Schema({
  order: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['hook', 'content', 'summary', 'cta'],
    required: true
  },
  title: String,
  subtitle: String,
  content: String,
  bulletPoints: [String],
  icon: String,
  imageUrl: String
}, { _id: false });

// Main carousel schema
const carouselSchema = new mongoose.Schema({
  // Owner
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },

  // Original input
  originalText: {
    type: String,
    required: true
  },

  // AI processed title
  title: {
    type: String,
    required: true
  },

  // Generated slides
  slides: [slideSchema],

  // Template settings
  template: {
    name: {
      type: String,
      default: 'minimal'
    },
    style: {
      type: String,
      enum: ['minimal', 'dark', 'gradient', 'neon', 'corporate', 'creative'],
      default: 'minimal'
    }
  },

  // Customization
  customization: {
    backgroundColor: { type: String, default: '#FFFFFF' },
    textColor: { type: String, default: '#1A1A1A' },
    accentColor: { type: String, default: '#0077B5' },
    fontFamily: { type: String, default: 'Inter' },
    fontSize: { type: String, enum: ['small', 'medium', 'large'], default: 'medium' }
  },

  // Brand kit applied
  brandKitApplied: {
    type: Boolean,
    default: false
  },

  // Export info
  exports: [{
    format: { type: String, enum: ['pdf', 'images', 'video'] },
    exportedAt: { type: Date, default: Date.now },
    fileUrl: String
  }],

  // Status
  status: {
    type: String,
    enum: ['draft', 'completed', 'archived'],
    default: 'draft'
  },

  // Analytics
  views: { type: Number, default: 0 },
  
  // Tags for categorization
  tags: [String],

  // Public sharing
  isPublic: { type: Boolean, default: false },
  shareableLink: String

}, {
  timestamps: true
});

// ======================
// INDEXES
// ======================
carouselSchema.index({ user: 1, createdAt: -1 });
carouselSchema.index({ shareableLink: 1 });

// ======================
// VIRTUALS
// ======================

// Get slide count
carouselSchema.virtual('slideCount').get(function() {
  return this.slides.length;
});

// ======================
// METHODS
// ======================

// Generate shareable link
carouselSchema.methods.generateShareableLink = function() {
  const { v4: uuidv4 } = require('uuid');
  this.shareableLink = uuidv4();
  this.isPublic = true;
  return this.shareableLink;
};

// Add export record
carouselSchema.methods.addExportRecord = function(format, fileUrl) {
  this.exports.push({ format, fileUrl });
  return this.save();
};

// Ensure virtuals are included in JSON
carouselSchema.set('toJSON', { virtuals: true });
carouselSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Carousel', carouselSchema);
