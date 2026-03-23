const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const hospitalSchema = new mongoose.Schema(
  {
    hospital_id: {
      type: String,
      default: () => generateId('hosp'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: true, index: true },
    folder_id: { type: String, default: null, index: true },  // disease folder link

    hospital_name: { type: String, required: true, trim: true },
    doctor_name: { type: String, trim: true },
    visit_date: { type: Date },
    specialization: { type: String },
    notes: { type: String },
    address: { type: String },
    phone: { type: String },

    // Linked documents from this visit
    linked_documents: [{ type: String }],  // array of document_ids
  },
  { timestamps: true }
);

hospitalSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('Hospital', hospitalSchema);
