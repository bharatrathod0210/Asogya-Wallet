const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const govtSchemeSchema = new mongoose.Schema(
  {
    scheme_id: {
      type: String,
      default: () => generateId('scheme'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    scheme_name: { type: String, required: [true, 'Scheme name is required'], trim: true },
    issuing_authority: { type: String },
    eligibility: { type: String },
    benefits: { type: String },
    enrollment_date: { type: Date },
    expiry_date: { type: Date },
    document_url: { type: String, default: null },
    status: { type: String, enum: ['active', 'expired', 'pending'], default: 'active' },
    notes: { type: String },
  },
  { timestamps: true }
);

govtSchemeSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('GovtScheme', govtSchemeSchema);
