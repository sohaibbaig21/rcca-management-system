const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Notification = require('../models/Notification');

// POST /auth/login
router.post('/login', async (req, res) => {
  const { id, password } = req.body;
  try {
    // Fixed admin login
    if (id === 'sohaibbaig29' && password === 'sohaibbaig29') {
      return res.json({
        success: true,
        user: {
          id: 'sohaibbaig29',
          name: 'Admin',
          email: 'sohaibbaig000@gmail.com',
          role: 'admin'
        }
      });
    }
    // Check MongoDB users
    const user = await User.findOne({ id, password });
    if (user) {
      res.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } else {
      res.json({
        success: false,
        message: 'Invalid credentials. Please check your ID and password.'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST /auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { userId } = req.body;
  
  try {
    // Check if user exists
    const user = await User.findOne({ id: userId });
    if (!user) {
      return res.json({
        success: false,
        message: 'User not found. Please check your User ID.'
      });
    }

    // Create notification for admin about forgot password request
    const notification = new Notification({
      userId: 'sohaibbaig29', // Admin's ID
      message: `User ${userId} has forgotten their password and needs a reset.`,
      type: 'info',
      read: false
    });

    await notification.save();

    res.json({
      success: true,
      message: 'Password reset request submitted. Please contact your administrator.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while processing forgot password request.',
      error: error.message
    });
  }
});

module.exports = router; 