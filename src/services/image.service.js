/**
 * 🖼️ Image Generation Service
 * 
 * Generate carousel slide images
 * - Canvas-based rendering
 * - Multiple export sizes
 * - Template styling
 */

const { createCanvas, loadImage, registerFont } = require('canvas');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

// Slide dimensions
const SIZES = {
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  landscape: { width: 1200, height: 628 }
};

/**
 * Generate all slide images for a carousel
 */
const generateSlideImages = async (carousel, options = {}) => {
  const { size = 'square', quality = 'standard' } = options;
  const dimensions = SIZES[size] || SIZES.square;
  
  const images = [];

  for (const slide of carousel.slides) {
    const imageBuffer = await generateSlideImage(slide, carousel.customization, dimensions);
    images.push({
      order: slide.order,
      buffer: imageBuffer,
      filename: `slide-${slide.order + 1}.png`
    });
  }

  return images;
};

/**
 * Generate single slide image
 */
const generateSlideImage = async (slide, customization, dimensions) => {
  const { width, height } = dimensions;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Apply background
  await drawBackground(ctx, customization, width, height);

  // Draw content based on slide type
  switch (slide.type) {
    case 'hook':
      await drawHookSlide(ctx, slide, customization, width, height);
      break;
    case 'content':
      await drawContentSlide(ctx, slide, customization, width, height);
      break;
    case 'summary':
      await drawSummarySlide(ctx, slide, customization, width, height);
      break;
    case 'cta':
      await drawCtaSlide(ctx, slide, customization, width, height);
      break;
  }

  // Convert to buffer
  const buffer = canvas.toBuffer('image/png');
  
  // Optimize with sharp
  const optimized = await sharp(buffer)
    .png({ quality: 90 })
    .toBuffer();

  return optimized;
};

/**
 * Draw background
 */
const drawBackground = async (ctx, customization, width, height) => {
  const { backgroundColor, backgroundGradient } = customization;

  if (backgroundGradient) {
    // Parse gradient (simplified)
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
  } else {
    ctx.fillStyle = backgroundColor || '#FFFFFF';
  }

  ctx.fillRect(0, 0, width, height);
};

/**
 * Draw hook/title slide
 */
const drawHookSlide = async (ctx, slide, customization, width, height) => {
  const { textColor, accentColor, fontFamily } = customization;
  const padding = 80;
  const centerY = height / 2;

  // Icon
  ctx.font = '80px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(slide.icon || '🚀', width / 2, centerY - 100);

  // Title
  ctx.fillStyle = textColor || '#1A1A1A';
  ctx.font = `bold 56px ${fontFamily || 'Arial'}`;
  wrapText(ctx, slide.title, width / 2, centerY, width - padding * 2, 70);

  // Subtitle
  if (slide.subtitle) {
    ctx.fillStyle = accentColor || '#0077B5';
    ctx.font = `32px ${fontFamily || 'Arial'}`;
    ctx.fillText(slide.subtitle, width / 2, centerY + 100);
  }

  // Swipe indicator
  ctx.fillStyle = '#888888';
  ctx.font = '24px Arial';
  ctx.fillText('Swipe →', width / 2, height - 60);
};

/**
 * Draw content slide
 */
const drawContentSlide = async (ctx, slide, customization, width, height) => {
  const { textColor, accentColor, fontFamily } = customization;
  const padding = 80;
  let y = 120;

  // Number/Icon
  ctx.fillStyle = accentColor || '#0077B5';
  ctx.font = `bold 72px ${fontFamily || 'Arial'}`;
  ctx.textAlign = 'center';
  ctx.fillText(`0${slide.order}`, width / 2, y);
  
  y += 40;

  // Divider line
  ctx.strokeStyle = accentColor || '#0077B5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 100, y);
  ctx.lineTo(width / 2 + 100, y);
  ctx.stroke();

  y += 80;

  // Title
  ctx.fillStyle = textColor || '#1A1A1A';
  ctx.font = `bold 42px ${fontFamily || 'Arial'}`;
  wrapText(ctx, slide.title, width / 2, y, width - padding * 2, 50);

  y += 100;

  // Content
  if (slide.content) {
    ctx.font = `28px ${fontFamily || 'Arial'}`;
    ctx.fillStyle = '#555555';
    wrapText(ctx, `"${slide.content}"`, width / 2, y, width - padding * 2, 40);
    y += 120;
  }

  // Bullet points
  if (slide.bulletPoints && slide.bulletPoints.length > 0) {
    ctx.textAlign = 'left';
    ctx.font = `26px ${fontFamily || 'Arial'}`;
    ctx.fillStyle = textColor || '#1A1A1A';

    slide.bulletPoints.forEach((point, i) => {
      ctx.fillText(`✓  ${point}`, padding + 100, y + (i * 50));
    });
  }
};

/**
 * Draw summary slide
 */
const drawSummarySlide = async (ctx, slide, customization, width, height) => {
  const { textColor, accentColor, fontFamily } = customization;
  const padding = 80;
  let y = 150;

  // Title
  ctx.fillStyle = accentColor || '#0077B5';
  ctx.font = `bold 48px ${fontFamily || 'Arial'}`;
  ctx.textAlign = 'center';
  ctx.fillText('📌 ' + (slide.title || 'Quick Recap'), width / 2, y);

  y += 100;

  // Bullet points
  ctx.textAlign = 'left';
  ctx.font = `30px ${fontFamily || 'Arial'}`;
  ctx.fillStyle = textColor || '#1A1A1A';

  const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];
  slide.bulletPoints?.forEach((point, i) => {
    ctx.fillText(`${emojis[i] || '•'}  ${point}`, padding + 80, y + (i * 70));
  });
};

/**
 * Draw CTA slide
 */
const drawCtaSlide = async (ctx, slide, customization, width, height) => {
  const { textColor, accentColor, fontFamily } = customization;
  const centerY = height / 2;

  // Title
  ctx.fillStyle = textColor || '#1A1A1A';
  ctx.font = `bold 42px ${fontFamily || 'Arial'}`;
  ctx.textAlign = 'center';
  ctx.fillText(slide.title || 'Found this helpful?', width / 2, centerY - 80);

  // CTA text
  ctx.fillStyle = accentColor || '#0077B5';
  ctx.font = `32px ${fontFamily || 'Arial'}`;
  const lines = (slide.content || '').split('\n');
  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, centerY + (i * 50));
  });

  // Hashtags
  if (slide.bulletPoints && slide.bulletPoints.length > 0) {
    ctx.fillStyle = '#888888';
    ctx.font = `24px ${fontFamily || 'Arial'}`;
    ctx.fillText(slide.bulletPoints.join(' '), width / 2, height - 100);
  }
};

/**
 * Text wrapping helper
 */
const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  words.forEach(word => {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && line !== '') {
      ctx.fillText(line.trim(), x, currentY);
      line = word + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  });

  ctx.fillText(line.trim(), x, currentY);
};

/**
 * Save images to disk
 */
const saveImagesToDisk = async (images, outputDir) => {
  await fs.mkdir(outputDir, { recursive: true });
  
  const savedPaths = [];
  for (const image of images) {
    const filePath = path.join(outputDir, image.filename);
    await fs.writeFile(filePath, image.buffer);
    savedPaths.push(filePath);
  }

  return savedPaths;
};

module.exports = {
  generateSlideImages,
  generateSlideImage,
  saveImagesToDisk,
  SIZES
};
