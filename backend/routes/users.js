const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /users - Get all users from MongoDB
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, '-_id id name email password role factory');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// POST /users/upload - Upload users from Excel (admin only, upserts all users in MongoDB)
router.post('/upload', async (req, res) => {
  try {
    const users = req.body.users; // Expecting array of {id, name, email, password, role, factory}
    if (!Array.isArray(users) || users.length === 0) {
      return res.status(400).json({ error: 'No users provided' });
    }
    // Upsert each user
    const bulkOps = users.map(user => ({
      updateOne: {
        filter: { id: user.id },
        update: { $set: user },
        upsert: true
      }
    }));
    await User.bulkWrite(bulkOps);
    res.json({ success: true, count: users.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload users', details: error.message });
  }
});

// Export a getter for the in-memory users array (legacy, not used)
module.exports = router;
module.exports.__getUploadedUsers = () => []; 