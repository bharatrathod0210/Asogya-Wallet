const mongoose = require('mongoose');
const generateId = require('../utils/generateId');

const activityLogSchema = new mongoose.Schema(
  {
    log_id: {
      type: String,
      default: () => generateId('log'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: true, index: true },
    action: { type: String, required: true }, // e.g. 'created_document', 'deleted_hospital'
    resource: { type: String }, // 'document', 'hospital', 'expense', etc.
    resource_id: { type: String },
    details: { type: String },
    ip: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);
