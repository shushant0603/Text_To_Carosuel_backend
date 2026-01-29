/**
 * 🎠 Carousel Service
 * 
 * Core carousel generation logic
 * - Text to slides conversion
 * - Template application
 * - Slide management
 */

const Carousel = require('../models/Carousel.model');
const Template = require('../models/Template.model');
const aiService = require('./ai.service');
const { v4: uuidv4 } = require('uuid');

/**
 * Generate carousel from text
 */
const generateCarousel = async (userId, text, options = {}) => {
  const { template = 'minimal', customization = {}, useBrandKit = false } = options;

  // Parse text using AI
  const parsedContent = await aiService.parseTextForCarousel(text);

  // Build slides array
  const slides = buildSlides(parsedContent);

  // Get template configuration
  let templateConfig = await Template.findOne({ name: template, isActive: true });
  if (!templateConfig) {
    templateConfig = await Template.findOne({ name: 'minimal', isActive: true });
  }

  // Create carousel document
  const carousel = new Carousel({
    user: userId,
    originalText: text,
    title: parsedContent.title,
    slides,
    template: {
      name: template,
      style: templateConfig?.style?.name || 'minimal'
    },
    customization: {
      ...templateConfig?.style,
      ...customization
    },
    brandKitApplied: useBrandKit,
    tags: parsedContent.hashtags || [],
    status: 'completed'
  });

  await carousel.save();

  // Increment template usage
  if (templateConfig) {
    await Template.incrementUsage(templateConfig._id);
  }

  return carousel;
};

/**
 * Build slides from parsed content
 */
const buildSlides = (parsedContent) => {
  const slides = [];
  let order = 0;

  // Slide 1: Hook/Title
  slides.push({
    order: order++,
    type: 'hook',
    title: parsedContent.title,
    subtitle: parsedContent.hook,
    icon: '🚀'
  });

  // Content slides (main points)
  parsedContent.mainPoints.forEach((point, index) => {
    slides.push({
      order: order++,
      type: 'content',
      title: point.title,
      content: point.content,
      bulletPoints: point.bulletPoints || [],
      icon: getIconForIndex(index)
    });
  });

  // Summary slide (if we have enough content)
  if (parsedContent.mainPoints.length >= 2) {
    slides.push({
      order: order++,
      type: 'summary',
      title: 'Quick Recap',
      bulletPoints: parsedContent.mainPoints.map(p => p.title),
      content: parsedContent.summary
    });
  }

  // CTA slide
  slides.push({
    order: order++,
    type: 'cta',
    title: parsedContent.cta || 'Found this helpful?',
    content: '♻️ Repost to share\n➕ Follow for more',
    bulletPoints: parsedContent.hashtags?.slice(0, 5).map(h => `#${h}`) || []
  });

  return slides;
};

/**
 * Get icon for slide index
 */
const getIconForIndex = (index) => {
  const icons = ['💡', '🎯', '📈', '⚡', '🔥', '✨', '🚀', '💪'];
  return icons[index % icons.length];
};

/**
 * Get user's carousels
 */
const getUserCarousels = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  
  const [carousels, total] = await Promise.all([
    Carousel.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-originalText'),
    Carousel.countDocuments({ user: userId })
  ]);

  return {
    carousels,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get single carousel
 */
const getCarouselById = async (carouselId, userId) => {
  const carousel = await Carousel.findOne({ 
    _id: carouselId,
    $or: [{ user: userId }, { isPublic: true }]
  });
  
  return carousel;
};

/**
 * Update carousel
 */
const updateCarousel = async (carouselId, userId, updates) => {
  const carousel = await Carousel.findOneAndUpdate(
    { _id: carouselId, user: userId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  
  return carousel;
};

/**
 * Delete carousel
 */
const deleteCarousel = async (carouselId, userId) => {
  const result = await Carousel.findOneAndDelete({ 
    _id: carouselId, 
    user: userId 
  });
  
  return result;
};

/**
 * Duplicate carousel
 */
const duplicateCarousel = async (carouselId, userId) => {
  const original = await Carousel.findOne({ _id: carouselId, user: userId });
  
  if (!original) return null;

  const duplicate = new Carousel({
    user: userId,
    originalText: original.originalText,
    title: `${original.title} (Copy)`,
    slides: original.slides,
    template: original.template,
    customization: original.customization,
    tags: original.tags,
    status: 'draft'
  });

  await duplicate.save();
  return duplicate;
};

/**
 * Generate shareable link
 */
const generateShareLink = async (carouselId, userId) => {
  const carousel = await Carousel.findOne({ _id: carouselId, user: userId });
  
  if (!carousel) return null;

  const shareLink = carousel.generateShareableLink();
  await carousel.save();

  return {
    link: `${process.env.FRONTEND_URL}/share/${shareLink}`,
    shareableLink: shareLink
  };
};

module.exports = {
  generateCarousel,
  getUserCarousels,
  getCarouselById,
  updateCarousel,
  deleteCarousel,
  duplicateCarousel,
  generateShareLink
};
