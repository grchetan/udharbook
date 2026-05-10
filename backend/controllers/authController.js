// =============================================
// Auth Controller - Login & Signup
// =============================================

const User = require('../models/User');
const jwt = require('jsonwebtoken');

// JWT Token generate karne ka function
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// =============================================
// @desc    New user register karo
// @route   POST /api/auth/signup
// @access  Public
// =============================================
const signup = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Naam, email aur password zaroori hain'
      });
    }

    // Email already registered hai?
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Yeh email already registered hai'
      });
    }

    // User banao
    const user = await User.create({ name, email, password, phone });

    // Token generate karo
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account successfully bana!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        settings: user.settings
      }
    });

  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({
      success: false,
      message: 'Account banane mein error aaya',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// =============================================
// @desc    User login karo
// @route   POST /api/auth/login
// @access  Public
// =============================================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email aur password dono zaroori hain'
      });
    }

    // User dhundo (password bhi include karo)
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ya password galat hai'
      });
    }

    // Password verify karo
    const isPasswordCorrect = await user.comparePassword(password);
    
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Email ya password galat hai'
      });
    }

    // Token generate karo
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        settings: user.settings
      }
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Login mein error aaya'
    });
  }
};

// =============================================
// @desc    Current user ki info lo
// @route   GET /api/auth/me
// @access  Private
// =============================================
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        settings: user.settings,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error aaya' });
  }
};

// =============================================
// @desc    User settings update karo
// @route   PUT /api/auth/settings
// @access  Private
// =============================================
const updateSettings = async (req, res) => {
  try {
    const { settings, name, phone } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (settings) updateData.settings = { ...req.user.settings, ...settings };

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Settings updated!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        settings: user.settings
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Settings update mein error' });
  }
};

module.exports = { signup, login, getMe, updateSettings };
