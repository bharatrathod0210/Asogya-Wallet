const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const expenseSchema = new mongoose.Schema(
  {
    expense_id: {
      type: String,
      default: () => generateId('exp'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    hospital_id: { type: String, default: null },
    family_member_id: { type: String, default: null },
    amount: { type: Number, required: [true, 'Amount is required'], min: 0 },
    currency: { type: String, default: 'INR' },
    description: { type: String },
    category: {
      type: String,
      enum: ['consultation', 'medicine', 'test', 'surgery', 'insurance', 'other'],
      default: 'other',
    },
    date: { type: Date, default: Date.now },
    payment_mode: { type: String, enum: ['cash', 'card', 'upi', 'insurance', 'other'], default: 'cash' },
    receipt_url: { type: String, default: null },
  },
  { timestamps: true }
);

expenseSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('Expense', expenseSchema);
