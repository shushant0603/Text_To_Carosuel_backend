/**
 * 📥 Export Controller
 * 
 * Handles carousel exports
 * - PDF generation
 * - Image downloads
 * - ZIP creation
 */

const pdfService = require('../services/pdf.service');
const imageService = require('../services/image.service');
const carouselService = require('../services/carousel.service');
const archiver = require('archiver');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs').promises;

/**
 * @desc    Export carousel as PDF
 * @route   POST /api/export/:id/pdf
 * @access  Private
 */
const exportPDF = async (req, res, next) => {
  try {
    const { size = 'square' } = req.body;
    
    // Get carousel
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

    // Check export limit for free users
    if (req.user.plan === 'free' && !req.user.canExport()) {
      return res.status(403).json({
        success: false,
        message: 'Export limit reached. Upgrade to Pro for unlimited exports.',
        upgradeRequired: true
      });
    }

    // Generate PDF
    const pdfBuffer = await pdfService.generatePDF(carousel, { size });

    // Decrement exports for free users
    if (req.user.plan === 'free') {
      await req.user.decrementExports();
    }

    // Add export record
    await carousel.addExportRecord('pdf', null);

    // Set headers and send
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="carousel-${carousel._id}.pdf"`,
      'Content-Length': pdfBuffer.length
    });

    res.send(pdfBuffer);

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export carousel as images (ZIP)
 * @route   POST /api/export/:id/images
 * @access  Private
 */
const exportImages = async (req, res, next) => {
  try {
    const { size = 'square', format = 'png' } = req.body;

    // Get carousel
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

    // Check export limit
    if (req.user.plan === 'free' && !req.user.canExport()) {
      return res.status(403).json({
        success: false,
        message: 'Export limit reached. Upgrade to Pro for unlimited exports.',
        upgradeRequired: true
      });
    }

    // Generate images
    const images = await imageService.generateSlideImages(carousel, { size });

    // Decrement exports
    if (req.user.plan === 'free') {
      await req.user.decrementExports();
    }

    // Add export record
    await carousel.addExportRecord('images', null);

    // Create ZIP archive
    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="carousel-${carousel._id}-images.zip"`
    });

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(res);

    // Add images to archive
    images.forEach(image => {
      archive.append(image.buffer, { name: image.filename });
    });

    await archive.finalize();

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export single slide as image
 * @route   POST /api/export/:id/slide/:slideOrder
 * @access  Private
 */
const exportSlide = async (req, res, next) => {
  try {
    const { slideOrder } = req.params;
    const { size = 'square' } = req.body;

    // Get carousel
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

    // Find slide
    const slide = carousel.slides.find(s => s.order === parseInt(slideOrder));
    if (!slide) {
      return res.status(404).json({
        success: false,
        message: 'Slide not found'
      });
    }

    // Generate single slide image
    const dimensions = imageService.SIZES[size] || imageService.SIZES.square;
    const imageBuffer = await imageService.generateSlideImage(
      slide,
      carousel.customization,
      dimensions
    );

    // Send image
    res.set({
      'Content-Type': 'image/png',
      'Content-Disposition': `attachment; filename="slide-${parseInt(slideOrder) + 1}.png"`,
      'Content-Length': imageBuffer.length
    });

    res.send(imageBuffer);

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get preview (for free users)
 * @route   GET /api/export/:id/preview
 * @access  Private
 */
const getPreview = async (req, res, next) => {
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

    // Generate preview PDF (first 2 slides + watermark)
    const previewBuffer = await pdfService.generatePreviewPDF(carousel);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="preview-${carousel._id}.pdf"`,
      'Content-Length': previewBuffer.length
    });

    res.send(previewBuffer);

  } catch (error) {
    next(error);
  }
};

module.exports = {
  exportPDF,
  exportImages,
  exportSlide,
  getPreview
};
