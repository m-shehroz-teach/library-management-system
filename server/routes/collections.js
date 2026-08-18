const express = require('express');
const Collection = require('../models/Collection');
const router = express.Router();

router.get('/', async (req, res) => {
  try { res.json(await Collection.find().sort({ createdAt: -1 })); }
  catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { title, volumes, description } = req.body;
    if (!title || !volumes || !description) return res.status(400).json({ message: 'All fields required' });
    const collection = await new Collection({ title, volumes, description }).save();
    res.status(201).json({ message: 'Created', collection });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Collection.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
