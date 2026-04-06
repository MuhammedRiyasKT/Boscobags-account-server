const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['INCOME', 'EXPENSE'],
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Please add an amount']
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  // the following fields are required mostly for 'INCOME'
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: function() {
      return this.type === 'INCOME';
    }
  },
  customerType: {
    type: String,
    enum: ['WHOLESALE', 'RETAIL'],
    required: function() {
      return this.type === 'INCOME';
    }
  },
  paymentStatus: {
    type: String,
    enum: ['PAID', 'PARTIAL', 'PENDING'],
    default: 'PAID'
  },
  paidAmount: {
    type: Number,
    default: function() {
      // If PAID, paidAmount = amount
      // If PENDING, paidAmount = 0
      // If PARTIAL, user will set it manually.
      if (this.paymentStatus === 'PAID') return this.amount;
      if (this.paymentStatus === 'PENDING') return 0;
      return undefined;
    }
  },
  // the following are required mostly for 'EXPENSE'
  category: {
    type: String,
    enum: ['SALARY', 'TRANSPORT', 'RENT', 'PURCHASE', 'OTHER'],
    required: function() {
      return this.type === 'EXPENSE';
    }
  },
  note: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Transaction', TransactionSchema);
