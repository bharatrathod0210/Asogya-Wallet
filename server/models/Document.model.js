const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const documentSchema = new mongoose.Schema(
  {
    document_id: {
      type: String,
      default: () => generateId('doc'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: true, index: true },
    folder_id: { type: String, default: null, index: true },   // disease folder link
    hospital_id: { type: String, default: null },
    family_member_id: { type: String, default: null },

    // File info
    file_url: { type: String, required: true },
    file_name: { type: String },
    file_size: { type: Number },
    document_type: {
      type: String,
      enum: ['prescription', 'lab_report', 'scan', 'insurance', 'discharge_summary', 'bill', 'other'],
      default: 'other',
    },

    // OCR raw
    extracted_text: { type: String, default: '' },
    ocr_status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },

    // Structured OCR data (parsed from raw text)
    extracted_data: {
      hospital_name: { type: String, default: '' },
      doctor_name: { type: String, default: '' },
      visit_date: { type: String, default: '' },
      disease: { type: String, default: '' },
      medicines: [{ type: String }],
      test_reports: [{ type: String }],
      notes: { type: String, default: '' },
    },

    tags: [{ type: String }],
  },
  { timestamps: true }
);

documentSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('Document', documentSchema);
