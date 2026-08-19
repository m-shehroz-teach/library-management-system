// // 🚨 FORCE NODE.JS TO USE GOOGLE DNS (Bypasses ISP Blocks)
// const dns = require('dns');
// dns.setServers(['8.8.8.8', '8.8.4.4']);

// console.log("1. Starting server.js with Custom DNS Override...");

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// IMPORT YOUR NEW AUTH ROUTES HERE 👇
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/Books');
const transactionRoutes = require('./routes/transactions');
const collectionRoutes = require('./routes/collections');
const acquisitionRoutes = require('./routes/acquisitions');
const memberRoutes = require('./routes/members');
const reportingRoutes = require('./routes/reporting');

console.log("2. Packages loaded successfully.");
console.log("3. Checking Database Link:", process.env.MONGO_URI ? "Found Link!" : "MISSING LINK!");

const app = express();
app.use(cors());
app.use(express.json()); // Allows the server to read the JSON from Thunder Client

console.log("4. Attempting to connect to MongoDB Atlas...");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('5. SUCCESS: Connected to MongoDB!'))
  .catch((error) => console.error('5. ERROR: MongoDB connection failed:', error.message));

// CONNECT THE AUTH ROUTES TO THE APP HERE 👇
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/acquisitions', acquisitionRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/reporting', reportingRoutes);

// Test Route
app.get('/', (req, res) => {
  res.send('Library API is working!');
});

// Start the server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`6. SUCCESS: Server is running on http://localhost:${PORT}`);
// });
module.exports = app;