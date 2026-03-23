const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const diseaseFolderSchema = new mongoose.Schema(
  {
    folder_id: {
      type: String,
      default: () => generateId('folder'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    disease_name: { type: String, required: [true, 'Disease name is required'], trim: true },
    description: { type: String },
    diagnosed_date: { type: Date },
    status: { type: String, enum: ['active', 'recovered', 'chronic'], default: 'active' },
    family_member_id: { type: String, default: null },
  },
  { timestamps: true }
);

diseaseFolderSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('DiseaseFolder', diseaseFolderSchema);
