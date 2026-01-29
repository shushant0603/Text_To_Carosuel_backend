/**
 * 🔐 Auth Routes
 * 
 * /api/auth/*
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect, requirePlan } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validate.middleware');

// Public routes
router.post('/register', validate(schemas.register), authController.register);
router.post('/login', validate(schemas.login), authController.login);

// Protected routes
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.put('/password', protect, authController.changePassword);

// Pro routes
router.put('/brand-kit', protect, requirePlan('pro', 'enterprise'), authController.updateBrandKit);

module.exports = router;
