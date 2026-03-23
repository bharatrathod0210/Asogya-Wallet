const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const emergencyContactSchema = new mongoose.Schema(
  {
    contact_id: {
      type: String,
      default: () => generateId('contact'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    relation: { type: String, required: [true, 'Relation is required'] },
    phone: { type: String, required: [true, 'Phone is required'] },
    alternate_phone: { type: String },
    email: { type: String },
    address: { type: String },
    blood_group: { type: String },
    is_primary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

emergencyContactSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('EmergencyContact', emergencyContactSchema);
