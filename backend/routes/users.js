const express = require('express');
const router = express.Router();

// Mock users data - replace with actual database or Google Sheets integration
const mockUsers = [
  { id: 'c92001', name: 'sohaib', email: 'c92001@gmail.com', role: 'employee' },
  { id: 'c92003', name: 'zeeshan', email: 'c92003@gmail.com', role: 'employee' },
  { id: '26120081', name: 'Aqsa Khan Jadoon', email: '26120081@gmail.com', role: 'employee' },
  { id: 'sohaibbaig29', name: 'sohaibbaig29', email: 'sohaibbaig29@gmail.com', role: 'admin' }
];

// GET /users - Get all users
router.get('/', (req, res) => {
  try {
    res.json(mockUsers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router; 