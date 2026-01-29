/**
 * 📄 PDF Generation Service
 * 
 * Generate PDF carousel files
 * - Multi-page PDF
 * - Image embedding
 * - LinkedIn compatible
 */

const PDFDocument = require('pdfkit');
const imageService = require('./image.service');

/**
 * Generate PDF from carousel
 */
const generatePDF = async (carousel, options = {}) => {
  const { size = 'square' } = options;
  
  // Generate slide images first
  const images = await imageService.generateSlideImages(carousel, { size });

  // Create PDF
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        autoFirstPage: false,
        size: [1080, 1080], // Square for LinkedIn
        margin: 0
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Add each slide as a page
      images.forEach((image, index) => {
        doc.addPage({ size: [1080, 1080], margin: 0 });
        doc.image(image.buffer, 0, 0, { width: 1080, height: 1080 });
      });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate PDF with custom dimensions
 */
const generateCustomPDF = async (carousel, width, height) => {
  const images = await imageService.generateSlideImages(carousel, { 
    size: 'custom',
    dimensions: { width, height }
  });

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        autoFirstPage: false,
        size: [width, height],
        margin: 0
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      images.forEach(image => {
        doc.addPage({ size: [width, height], margin: 0 });
        doc.image(image.buffer, 0, 0, { width, height });
      });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate PDF preview (first 2 pages for free users)
 */
const generatePreviewPDF = async (carousel) => {
  const images = await imageService.generateSlideImages(carousel, { size: 'square' });
  const previewImages = images.slice(0, 2); // Only first 2 slides

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        autoFirstPage: false,
        size: [1080, 1080],
        margin: 0
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      previewImages.forEach(image => {
        doc.addPage({ size: [1080, 1080], margin: 0 });
        doc.image(image.buffer, 0, 0, { width: 1080, height: 1080 });
      });

      // Add watermark page
      doc.addPage({ size: [1080, 1080], margin: 0 });
      doc.fillColor('#f0f0f0').rect(0, 0, 1080, 1080).fill();
      doc.fillColor('#333333')
        .fontSize(40)
        .text('Upgrade to Pro', 0, 450, { align: 'center' })
        .fontSize(24)
        .text('for full carousel export', 0, 520, { align: 'center' });

      doc.end();

    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generatePDF,
  generateCustomPDF,
  generatePreviewPDF
};
