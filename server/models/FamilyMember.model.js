const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const familyMemberSchema = new mongoose.Schema(
  {
    family_member_id: {
      type: String,
      default: () => generateId('fam'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    relation: {
      type: String,
      required: [true, 'Relation is required'],
      enum: ['self', 'spouse', 'father', 'mother', 'son', 'daughter', 'sibling', 'other'],
    },
    age: { type: Number, min: 0, max: 150 },
    blood_group: { type: String },
    medical_notes: { type: String },
  },
  { timestamps: true }
);

familyMemberSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('FamilyMember', familyMemberSchema);
