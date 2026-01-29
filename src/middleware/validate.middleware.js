/**
 * ✅ Validation Middleware
 * 
 * Request body validation using Joi
 * - Validates before reaching controller
 * - Returns formatted errors
 */

const Joi = require('joi');

/**
 * Validate request body
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all errors
      stripUnknown: true // Remove unknown fields
    });

    if (error) {
      const errors = error.details.map(d => ({
        field: d.path.join('.'),
        message: d.message.replace(/"/g, '')
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    // Replace body with validated value
    req.body = value;
    next();
  };
};

// ======================
// VALIDATION SCHEMAS
// ======================

const schemas = {
  // Auth schemas
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  // Carousel schemas
  generateCarousel: Joi.object({
    text: Joi.string().min(10).max(10000).required(),
    template: Joi.string().default('minimal'),
    customization: Joi.object({
      backgroundColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
      textColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
      accentColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
      fontFamily: Joi.string(),
      fontSize: Joi.string().valid('small', 'medium', 'large')
    }),
    useBrandKit: Joi.boolean().default(false)
  }),

  updateCarousel: Joi.object({
    title: Joi.string().max(200),
    slides: Joi.array().items(Joi.object({
      order: Joi.number().required(),
      type: Joi.string().valid('hook', 'content', 'summary', 'cta').required(),
      title: Joi.string(),
      subtitle: Joi.string(),
      content: Joi.string(),
      bulletPoints: Joi.array().items(Joi.string())
    })),
    customization: Joi.object({
      backgroundColor: Joi.string(),
      textColor: Joi.string(),
      accentColor: Joi.string(),
      fontFamily: Joi.string(),
      fontSize: Joi.string().valid('small', 'medium', 'large')
    }),
    tags: Joi.array().items(Joi.string())
  }),

  // Export schema
  exportCarousel: Joi.object({
    format: Joi.string().valid('pdf', 'images', 'video').required(),
    quality: Joi.string().valid('standard', 'high').default('standard'),
    size: Joi.object({
      width: Joi.number().min(400).max(2000),
      height: Joi.number().min(400).max(2000)
    })
  }),

  // AI schemas
  generateHook: Joi.object({
    text: Joi.string().min(10).max(5000).required(),
    style: Joi.string().valid('professional', 'casual', 'witty', 'inspirational').default('professional')
  }),

  // Brand kit schema
  updateBrandKit: Joi.object({
    primaryColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
    secondaryColor: Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/),
    fontFamily: Joi.string(),
    linkedinHandle: Joi.string()
  })
};

module.exports = { validate, schemas };
