const express = require('express');
const User = require('../models/User');

const router = express.Router();

// Minimal user info by id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name email avatar role');
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json({ id: req.params.id, name: user.name || 'User', email: user.email, avatar: user.avatar, role: user.role });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;