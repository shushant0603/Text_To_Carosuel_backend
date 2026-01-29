/**
 * 🎨 Template Routes
 * 
 * /api/templates/*
 */

const express = require('express');
const router = express.Router();
const templateController = require('../controllers/template.controller');

// Public routes (no auth required)
router.get('/', templateController.getTemplates);
router.get('/popular', templateController.getPopularTemplates);
router.get('/category/:category', templateController.getTemplatesByCategory);
router.get('/:id', templateController.getTemplate);

module.exports = router;
