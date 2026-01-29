/**
 * 🌱 Database Seeder
 * 
 * Initial templates data populate karta hai
 * Run: node src/seeds/templates.seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Template = require('../models/Template.model');

const templates = [
  {
    name: 'minimal',
    displayName: 'Minimal Clean',
    description: 'Clean white background with simple typography',
    category: 'minimal',
    previewImage: '/templates/minimal.png',
    style: {
      backgroundColor: '#FFFFFF',
      textColor: '#1A1A1A',
      accentColor: '#0077B5',
      fontFamily: 'Inter',
      titleFontSize: 48,
      contentFontSize: 24,
      padding: 60
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'left', showNumber: true, bulletStyle: 'check' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  },
  {
    name: 'dark-mode',
    displayName: 'Dark Mode',
    description: 'Sleek dark theme for tech content',
    category: 'tech',
    previewImage: '/templates/dark-mode.png',
    style: {
      backgroundColor: '#0D1117',
      textColor: '#E6EDF3',
      accentColor: '#58A6FF',
      secondaryColor: '#238636',
      fontFamily: 'JetBrains Mono',
      titleFontSize: 44,
      contentFontSize: 22,
      padding: 50
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'left', showNumber: true, bulletStyle: 'arrow' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  },
  {
    name: 'linkedin-blue',
    displayName: 'LinkedIn Professional',
    description: 'Classic LinkedIn blue theme',
    category: 'business',
    previewImage: '/templates/linkedin-blue.png',
    style: {
      backgroundColor: '#0077B5',
      textColor: '#FFFFFF',
      accentColor: '#FFFFFF',
      fontFamily: 'Inter',
      titleFontSize: 46,
      contentFontSize: 24,
      padding: 55
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'center', showNumber: true, bulletStyle: 'check' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  },
  {
    name: 'gradient-purple',
    displayName: 'Purple Gradient',
    description: 'Modern gradient for creative content',
    category: 'creative',
    previewImage: '/templates/gradient-purple.png',
    style: {
      backgroundColor: '#667eea',
      backgroundGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      textColor: '#FFFFFF',
      accentColor: '#FFD93D',
      fontFamily: 'Poppins',
      titleFontSize: 50,
      contentFontSize: 26,
      padding: 60,
      hasGlow: true,
      glowColor: '#FFD93D'
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'card', showNumber: true, bulletStyle: 'dot' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: true
  },
  {
    name: 'leetcode-orange',
    displayName: 'LeetCode Theme',
    description: 'Perfect for DSA/coding journey posts',
    category: 'tech',
    previewImage: '/templates/leetcode.png',
    style: {
      backgroundColor: '#1A1A1A',
      textColor: '#FFFFFF',
      accentColor: '#FFA116',
      secondaryColor: '#00B8A3',
      fontFamily: 'Fira Code',
      titleFontSize: 44,
      contentFontSize: 22,
      padding: 50
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'left', showNumber: true, bulletStyle: 'check' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  },
  {
    name: 'neon-glow',
    displayName: 'Neon Glow',
    description: 'Eye-catching neon effect',
    category: 'creative',
    previewImage: '/templates/neon.png',
    style: {
      backgroundColor: '#0F0F23',
      textColor: '#FFFFFF',
      accentColor: '#00FF88',
      secondaryColor: '#FF00FF',
      fontFamily: 'Space Grotesk',
      titleFontSize: 48,
      contentFontSize: 24,
      padding: 55,
      hasGlow: true,
      glowColor: '#00FF88'
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'center', showNumber: false, bulletStyle: 'dot' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: true
  },
  {
    name: 'corporate-blue',
    displayName: 'Corporate Professional',
    description: 'Clean corporate look for business content',
    category: 'business',
    previewImage: '/templates/corporate.png',
    style: {
      backgroundColor: '#F8FAFC',
      textColor: '#1E293B',
      accentColor: '#2563EB',
      secondaryColor: '#0EA5E9',
      fontFamily: 'Plus Jakarta Sans',
      titleFontSize: 46,
      contentFontSize: 22,
      padding: 60,
      hasShadow: true
    },
    slideConfig: {
      hook: { layout: 'left', showIcon: false },
      content: { layout: 'left', showNumber: true, bulletStyle: 'number' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  },
  {
    name: 'nature-green',
    displayName: 'Nature Green',
    description: 'Fresh green theme for wellness/growth content',
    category: 'personal',
    previewImage: '/templates/nature.png',
    style: {
      backgroundColor: '#ECFDF5',
      textColor: '#064E3B',
      accentColor: '#10B981',
      fontFamily: 'DM Sans',
      titleFontSize: 44,
      contentFontSize: 22,
      padding: 55
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'left', showNumber: false, bulletStyle: 'check' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  },
  {
    name: 'sunset-warm',
    displayName: 'Warm Sunset',
    description: 'Warm orange gradient for inspirational content',
    category: 'personal',
    previewImage: '/templates/sunset.png',
    style: {
      backgroundColor: '#FFF7ED',
      backgroundGradient: 'linear-gradient(135deg, #FED7AA 0%, #FDBA74 50%, #FB923C 100%)',
      textColor: '#7C2D12',
      accentColor: '#EA580C',
      fontFamily: 'Outfit',
      titleFontSize: 48,
      contentFontSize: 24,
      padding: 60
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'center', showNumber: true, bulletStyle: 'dot' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: true
  },
  {
    name: 'education-classic',
    displayName: 'Education Classic',
    description: 'Clean layout for educational content',
    category: 'education',
    previewImage: '/templates/education.png',
    style: {
      backgroundColor: '#FFFBEB',
      textColor: '#1C1917',
      accentColor: '#D97706',
      secondaryColor: '#0369A1',
      fontFamily: 'Source Sans Pro',
      titleFontSize: 42,
      contentFontSize: 22,
      padding: 50
    },
    slideConfig: {
      hook: { layout: 'center', showIcon: true },
      content: { layout: 'left', showNumber: true, bulletStyle: 'number' },
      cta: { layout: 'center', showSocialIcons: true }
    },
    isPremium: false
  }
];

const seedTemplates = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing templates
    await Template.deleteMany({});
    console.log('Cleared existing templates');

    // Insert new templates
    await Template.insertMany(templates);
    console.log(`Inserted ${templates.length} templates`);

    await mongoose.disconnect();
    console.log('Done!');
    process.exit(0);

  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedTemplates();
