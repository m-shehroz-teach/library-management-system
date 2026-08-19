const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const Acquisition = require('../models/Acquisition');
const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Get all acquisitions
router.get('/', async (req, res) => {
  try {
    const acquisitions = await Acquisition.find().sort({ createdAt: -1 });
    res.status(200).json(acquisitions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add new acquisition (with image upload)
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { accession, title, author } = req.body;

    if (!accession || !title || !author) {
      return res.status(400).json({ message: 'Accession, title, and author are required' });
    }

    // Check if accession code already exists
    const existing = await Acquisition.findOne({ accession });
    if (existing) {
      return res.status(400).json({ message: 'Accession code already exists' });
    }

    let imageUrl = '';

    if (req.file) {
      // Upload file to Cloudinary from memory buffer
      const uploadPromise = new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'library-management-system' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result.secure_url);
          }
        );
        stream.end(req.file.buffer);
      });

      imageUrl = await uploadPromise;
    }

    const newAcq = new Acquisition({
      accession,
      title,
      author,
      imageUrl
    });

    await newAcq.save();
    res.status(201).json({ message: 'Acquisition added successfully!', acquisition: newAcq });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete an acquisition
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Acquisition.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Acquisition not found' });
    res.status(200).json({ message: 'Acquisition deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
// Shehroz
module.exports = router;
