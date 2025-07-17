const express = require('express');
const router = express.Router();

// For now, let's use a simple hardcoded approach until we get the Google Sheets working
const UNIVERSAL_PASSWORD = 'sohaibbaig29';

// Mock users - replace this with actual Google Sheets API call
const mockUsers = [
  { id: 'c92001', name: 'sohaib', email: 'c92001@gmail.com' },
  { id: 'c92003', name: 'zeeshan', email: 'c92003@gmail.com' },
  { id: '26120081', name: 'Aqsa Khan Jadoon', email: '26120081@gmail.com' },
  { id: 'sohaibbaig29', name: 'sohaibbaig29', email: 'sohaibbaig29@gmail.com' }
];

router.post('/login', async (req, res) => {
  const { id, password } = req.body;
  try {
    // Find user by ID
    const user = mockUsers.find(u => u.id === id);
    if (user && password === UNIVERSAL_PASSWORD) {
      res.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email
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

module.exports = router; 