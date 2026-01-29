/**
 * 🎠 Carousel Controller
 * 
 * Handles carousel CRUD operations
 * - Generate from text
 * - Update slides
 * - Delete carousel
 */

const carouselService = require('../services/carousel.service');
const aiService = require('../services/ai.service');

/**
 * @desc    Generate carousel from text
 * @route   POST /api/carousel/generate
 * @access  Private
 */
const generateCarousel = async (req, res, next) => {
  try {
    const { text, template, customization, useBrandKit } = req.body;

    const carousel = await carouselService.generateCarousel(
      req.user._id,
      text,
      { template, customization, useBrandKit }
    );

    res.status(201).json({
      success: true,
      message: 'Carousel generated successfully',
      data: { carousel }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's carousels
 * @route   GET /api/carousel
 * @access  Private
 */
const getCarousels = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await carouselService.getUserCarousels(
      req.user._id,
      parseInt(page),
      parseInt(limit)
    );

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single carousel
 * @route   GET /api/carousel/:id
 * @access  Private
 */
const getCarousel = async (req, res, next) => {
  try {
    const carousel = await carouselService.getCarouselById(
      req.params.id,
      req.user._id
    );

    if (!carousel) {
      return res.status(404).json({
        success: false,
        message: 'Carousel not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { carousel }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update carousel
 * @route   PUT /api/carousel/:id
 * @access  Private
 */
const updateCarousel = async (req, res, next) => {
  try {
    const carousel = await carouselService.updateCarousel(
      req.params.id,
      req.user._id,
      req.body
    );

    if (!carousel) {
      return res.status(404).json({
        success: false,
        message: 'Carousel not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Carousel updated',
      data: { carousel }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete carousel
 * @route   DELETE /api/carousel/:id
 * @access  Private
 */
const deleteCarousel = async (req, res, next) => {
  try {
    const result = await carouselService.deleteCarousel(
      req.params.id,
      req.user._id
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Carousel not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Carousel deleted'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Duplicate carousel
 * @route   POST /api/carousel/:id/duplicate
 * @access  Private
 */
const duplicateCarousel = async (req, res, next) => {
  try {
    const carousel = await carouselService.duplicateCarousel(
      req.params.id,
      req.user._id
    );

    if (!carousel) {
      return res.status(404).json({
        success: false,
        message: 'Carousel not found'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Carousel duplicated',
      data: { carousel }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate shareable link
 * @route   POST /api/carousel/:id/share
 * @access  Private
 */
const shareCarousel = async (req, res, next) => {
  try {
    const result = await carouselService.generateShareLink(
      req.params.id,
      req.user._id
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Carousel not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Share link generated',
      data: result
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI: Generate hook suggestions
 * @route   POST /api/carousel/ai/hook
 * @access  Private
 */
const generateHook = async (req, res, next) => {
  try {
    const { text, style } = req.body;

    const hooks = await aiService.generateHook(text, style);

    res.status(200).json({
      success: true,
      data: { hooks }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    AI: Suggest hashtags
 * @route   POST /api/carousel/ai/hashtags
 * @access  Private
 */
const suggestHashtags = async (req, res, next) => {
  try {
    const { text, category } = req.body;

    const hashtags = await aiService.suggestHashtags(text, category || 'general');

    res.status(200).json({
      success: true,
      data: { hashtags }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateCarousel,
  getCarousels,
  getCarousel,
  updateCarousel,
  deleteCarousel,
  duplicateCarousel,
  shareCarousel,
  generateHook,
  suggestHashtags
};
