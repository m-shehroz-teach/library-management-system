const express = require('express');
const Book = require('../models/Book');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const [totalBooks, totalMembers, activeLoans, returnedLoans, overdueLoans] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments({ role: 'Member' }),
      Transaction.countDocuments({ status: 'Issued' }),
      Transaction.countDocuments({ status: 'Returned' }),
      Transaction.countDocuments({ status: 'Issued', dueDate: { $lt: new Date() } })
    ]);
    res.json({ totalBooks, totalMembers, activeLoans, returnedLoans, overdueLoans, digitalAccess: '100%' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
