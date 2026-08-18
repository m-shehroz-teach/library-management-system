const mongoose = require('mongoose');

const acquisitionSchema = new mongoose.Schema({
  accession: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  imageUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Acquisition', acquisitionSchema);
