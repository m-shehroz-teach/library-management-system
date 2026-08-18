const express = require('express');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const router = express.Router();

router.get('/', async (req, res) => {
  try { res.json(await User.find({ role: 'Member' }, '-password').sort({ createdAt: -1 })); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, role } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email registered' });

    const hashedPassword = await bcrypt.hash('LibraryMember123!', 10);
    const member = await new User({ name, email, password: hashedPassword, role: role || 'Member' }).save();
    res.status(201).json({ message: 'Registered', member });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
