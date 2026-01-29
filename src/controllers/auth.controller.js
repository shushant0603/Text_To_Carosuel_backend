/**
 * 🔐 Auth Controller
 * 
 * Handles authentication requests
 * - Register
 * - Login
 * - Logout
 * - Profile
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

/**
 * Generate JWT Token
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          exportsRemaining: user.exportsRemaining
        },
        token
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user with password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          exportsRemaining: user.exportsRemaining,
          brandKit: user.brandKit,
          preferences: user.preferences
        },
        token
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          linkedinHandle: user.linkedinHandle,
          plan: user.plan,
          exportsRemaining: user.exportsRemaining,
          exportsResetDate: user.exportsResetDate,
          brandKit: user.brandKit,
          preferences: user.preferences,
          createdAt: user.createdAt
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, linkedinHandle, preferences } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { 
        name, 
        linkedinHandle,
        preferences: { ...req.user.preferences, ...preferences }
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: { user }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update brand kit
 * @route   PUT /api/auth/brand-kit
 * @access  Private (Pro)
 */
const updateBrandKit = async (req, res, next) => {
  try {
    const { primaryColor, secondaryColor, fontFamily } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        brandKit: {
          ...req.user.brandKit,
          primaryColor,
          secondaryColor,
          fontFamily
        }
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Brand kit updated',
      data: { brandKit: user.brandKit }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password
 * @route   PUT /api/auth/password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  updateBrandKit,
  changePassword
};
