const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
  shopName: {
    type: String,
    required: [true, 'Please add a shop or customer name'],
    trim: true
  },
  phoneNumber: {
    type: String,
    required: [true, 'Please add a phone number'],
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Customer', CustomerSchema);
