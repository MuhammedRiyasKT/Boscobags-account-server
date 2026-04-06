const Transaction = require('../models/Transaction');

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const filters = {};
    if (req.query.type) {
      filters.type = req.query.type;
    }
    if (req.query.customerId) {
      filters.customerId = req.query.customerId;
    }

    const transactions = await Transaction.find(filters)
      .populate('customerId', 'shopName phoneNumber')
      .sort({ date: -1 });
      
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
  try {
    const { type, amount, date, customerId, customerType, paymentStatus, paidAmount, category, note } = req.body;

    if (!type || !amount) {
      return res.status(400).json({ message: 'Please add type and amount' });
    }

    if (type === 'INCOME') {
      if (!customerId || !customerType) {
        return res.status(400).json({ message: 'Please add customer details for INCOME' });
      }
    } else if (type === 'EXPENSE') {
      if (!category) {
        return res.status(400).json({ message: 'Please add a category for EXPENSE' });
      }
    }

    let finalPaidAmount = paidAmount;
    if (type === 'INCOME') {
      if (paymentStatus === 'PAID') finalPaidAmount = amount;
      else if (paymentStatus === 'PENDING') finalPaidAmount = 0;
    }

    const transaction = await Transaction.create({
      type,
      amount,
      date: date || Date.now(),
      customerId: type === 'INCOME' ? customerId : undefined,
      customerType: type === 'INCOME' ? customerType : undefined,
      paymentStatus: type === 'INCOME' ? paymentStatus : undefined,
      paidAmount: type === 'INCOME' ? finalPaidAmount : undefined,
      category: type === 'EXPENSE' ? category : undefined,
      note
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a transaction (e.g. paying credit)
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    let updatedData = { ...req.body };
    const currentType = updatedData.type || transaction.type;
    const currentAmount = updatedData.amount !== undefined ? updatedData.amount : transaction.amount;
    const currentStatus = updatedData.paymentStatus || transaction.paymentStatus;
    
    if (currentType === 'INCOME') {
      if (currentStatus === 'PAID') updatedData.paidAmount = currentAmount;
      else if (currentStatus === 'PENDING') updatedData.paidAmount = 0;
    }

    const updatedTransaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true }
    );

    res.status(200).json(updatedTransaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    await transaction.deleteOne();

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
