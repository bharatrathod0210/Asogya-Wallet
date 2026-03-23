const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const insuranceSchema = new mongoose.Schema(
  {
    insurance_id: {
      type: String,
      default: () => generateId('ins'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    family_member_id: { type: String, default: null },
    provider: { type: String, required: [true, 'Provider is required'], trim: true },
    policy_number: { type: String, required: [true, 'Policy number is required'], trim: true },
    policy_type: {
      type: String,
      enum: ['health', 'life', 'accident', 'critical_illness', 'other'],
      default: 'health',
    },
    coverage_amount: { type: Number },
    premium_amount: { type: Number },
    premium_frequency: { type: String, enum: ['monthly', 'quarterly', 'annually'], default: 'annually' },
    start_date: { type: Date },
    expiry_date: { type: Date },
    document_url: { type: String, default: null },
    documents: [{
      file_url: { type: String },
      file_name: { type: String },
      file_size: { type: Number },
      uploaded_at: { type: Date, default: Date.now },
    }],
    notes: { type: String },
  },
  { timestamps: true }
);

insuranceSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('Insurance', insuranceSchema);
