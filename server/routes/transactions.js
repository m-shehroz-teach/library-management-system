const express = require('express');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const Pusher = require('pusher');
const router = express.Router();

// Initialize Pusher
const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true
});

// GET ALL TRANSACTIONS
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find().populate('user', 'name email').populate('book');
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET TRANSACTIONS BY USER
router.get('/user/:userId', async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.params.userId }).populate('book');
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 1. BORROW A BOOK
router.post('/borrow', async (req, res) => {
  try {
    const { userId, bookId, dueDate } = req.body;

    // Check if the book exists and is available
    const book = await Book.findById(bookId);
    if (!book || book.availableCopies < 1) {
      return res.status(400).json({ message: 'Book is currently unavailable' });
    }

    // Create a new transaction record
    const newTransaction = new Transaction({ user: userId, book: bookId, dueDate });
    await newTransaction.save();

    // Decrease the available copies by 1
    book.availableCopies -= 1;
    await book.save();

    // Trigger Pusher real-time event
    pusher.trigger('library-channel', 'transaction-update', {
      type: 'borrow',
      bookId,
      userId
    });

    res.status(201).json({ message: 'Book borrowed successfully!', transaction: newTransaction });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 2. RETURN A BOOK
router.post('/return/:id', async (req, res) => {
  try {
    // Find the specific transaction using its ID
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction || transaction.status === 'Returned') {
      return res.status(400).json({ message: 'Transaction invalid or book already returned' });
    }

    // Update the transaction status
    transaction.status = 'Returned';
    transaction.returnDate = new Date();
    await transaction.save();

    // Increase the available copies of the book by 1
    const book = await Book.findById(transaction.book);
    book.availableCopies += 1;
    await book.save();

    // Trigger Pusher real-time event
    pusher.trigger('library-channel', 'transaction-update', {
      type: 'return',
      transactionId: req.params.id
    });

    res.status(200).json({ message: 'Book returned successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;