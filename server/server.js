const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Route Imports
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/Books');
const transactionRoutes = require('./routes/transactions');
const collectionRoutes = require('./routes/collections');
const acquisitionRoutes = require('./routes/acquisitions');
const memberRoutes = require('./routes/members');
const reportingRoutes = require('./routes/reporting');

const app = express();

// Global Middleware
app.use(cors());
app.use(express.json());

// Cached Database Connection for Serverless Functions
let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  cachedConnection = await mongoose.connect(process.env.MONGO_URI, {
    bufferCommands: false, // Prevents queries from hanging indefinitely if connection drops
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging
  });

  console.log('SUCCESS: Connected to MongoDB Atlas');
  return cachedConnection;
};

// Database Connection Middleware (Ensures DB is ready before every route)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection error:', error.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// Route Handlers
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/collections', collectionRoutes);
app.use('/api/acquisitions', acquisitionRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/reporting', reportingRoutes);

// Health Check / Test Route
app.get('/', (req, res) => {
  res.send('Library API is working!');
});

// Export app for Vercel Serverless Functions
module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`SUCCESS: Server is running on http://localhost:${PORT}`);
  });
}