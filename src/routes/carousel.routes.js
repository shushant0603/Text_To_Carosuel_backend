/**
 * 🎠 Carousel Routes
 * 
 * /api/carousel/*
 */

const express = require('express');
const router = express.Router();
const carouselController = require('../controllers/carousel.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validate.middleware');

// All routes require authentication
router.use(protect);

// CRUD operations
router.post('/generate', validate(schemas.generateCarousel), carouselController.generateCarousel);
router.get('/', carouselController.getCarousels);
router.get('/:id', carouselController.getCarousel);
router.put('/:id', validate(schemas.updateCarousel), carouselController.updateCarousel);
router.delete('/:id', carouselController.deleteCarousel);

// Actions
router.post('/:id/duplicate', carouselController.duplicateCarousel);
router.post('/:id/share', carouselController.shareCarousel);

// AI features
router.post('/ai/hook', validate(schemas.generateHook), carouselController.generateHook);
router.post('/ai/hashtags', carouselController.suggestHashtags);

module.exports = router;
