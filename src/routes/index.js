/**
 * 🛣️ Routes Index
 * 
 * All API routes aggregated here
 */

const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const carouselRoutes = require('./carousel.routes');
const templateRoutes = require('./template.routes');
const exportRoutes = require('./export.routes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/carousel', carouselRoutes);
router.use('/templates', templateRoutes);
router.use('/export', exportRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Text to Carousel API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      carousel: '/api/carousel',
      templates: '/api/templates',
      export: '/api/export'
    }
  });
});

module.exports = router;
