/**
 * 🎨 Template Controller
 * 
 * Handles template operations
 * - List templates
 * - Get template details
 */

const Template = require('../models/Template.model');
const { cacheGet, cacheSet } = require('../config/redis');

/**
 * @desc    Get all templates
 * @route   GET /api/templates
 * @access  Public
 */
const getTemplates = async (req, res, next) => {
  try {
    const { category } = req.query;

    // Try cache first
    const cacheKey = `templates:${category || 'all'}`;
    const cached = await cacheGet(cacheKey);
    
    if (cached) {
      return res.status(200).json({
        success: true,
        data: { templates: cached },
        fromCache: true
      });
    }

    // Query database
    let query = { isActive: true };
    if (category) {
      query.category = category;
    }

    const templates = await Template.find(query)
      .sort({ usageCount: -1 })
      .select('-__v');

    // Cache for 1 hour
    await cacheSet(cacheKey, templates, 3600);

    res.status(200).json({
      success: true,
      data: { templates }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single template
 * @route   GET /api/templates/:id
 * @access  Public
 */
const getTemplate = async (req, res, next) => {
  try {
    const template = await Template.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    res.status(200).json({
      success: true,
      data: { template }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get popular templates
 * @route   GET /api/templates/popular
 * @access  Public
 */
const getPopularTemplates = async (req, res, next) => {
  try {
    const { limit = 6 } = req.query;

    const templates = await Template.getPopular(parseInt(limit));

    res.status(200).json({
      success: true,
      data: { templates }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get templates by category
 * @route   GET /api/templates/category/:category
 * @access  Public
 */
const getTemplatesByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    const templates = await Template.getByCategory(category);

    res.status(200).json({
      success: true,
      data: { templates }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTemplates,
  getTemplate,
  getPopularTemplates,
  getTemplatesByCategory
};
