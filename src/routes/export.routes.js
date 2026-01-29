/**
 * 📥 Export Routes
 * 
 * /api/export/*
 */

const express = require('express');
const router = express.Router();
const exportController = require('../controllers/export.controller');
const { protect, canExport } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validate.middleware');

// All routes require authentication
router.use(protect);

// Export routes
router.post('/:id/pdf', canExport, validate(schemas.exportCarousel), exportController.exportPDF);
router.post('/:id/images', canExport, validate(schemas.exportCarousel), exportController.exportImages);
router.post('/:id/slide/:slideOrder', exportController.exportSlide);

// Preview (no export limit)
router.get('/:id/preview', exportController.getPreview);

module.exports = router;
