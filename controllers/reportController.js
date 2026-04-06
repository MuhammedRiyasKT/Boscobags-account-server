const Transaction = require('../models/Transaction');

// @desc    Get dashboard reports
// @route   GET /api/reports/dashboard
// @access  Private
const getDashboardData = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const transactions = await Transaction.find();

    let todayIncome = 0;
    let todayExpense = 0;
    let totalIncome = 0;
    let totalExpense = 0;
    let pendingCredit = 0;

    transactions.forEach((txn) => {
      // Calculate totals
      if (txn.type === 'INCOME') {
        totalIncome += txn.amount;
        
        // Calculate pending credit (Amount - PaidAmount)
        if (txn.paymentStatus === 'PENDING') {
          pendingCredit += txn.amount;
        } else if (txn.paymentStatus === 'PARTIAL') {
          const paid = txn.paidAmount || 0;
          pendingCredit += (txn.amount - paid);
        }

        // Today's specific metrics
        if (new Date(txn.date) >= today) {
          todayIncome += txn.amount;
        }
      } else if (txn.type === 'EXPENSE') {
        totalExpense += txn.amount;
        
        if (new Date(txn.date) >= today) {
          todayExpense += txn.amount;
        }
      }
    });

    const currentBalance = totalIncome - totalExpense - pendingCredit;

    res.status(200).json({
      todayIncome,
      todayExpense,
      currentBalance,
      totalIncome,
      totalExpense,
      pendingCredit
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardData
};
