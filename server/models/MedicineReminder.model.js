const mongoose = require('mongoose');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const medicineReminderSchema = new mongoose.Schema(
  {
    reminder_id: {
      type: String,
      default: () => generateId('rem'),
      unique: true,
      index: true,
    },
    user_id: { type: String, required: [true, 'user_id is required'], index: true },
    family_member_id: { type: String, default: null },
    medicine_name: { type: String, required: [true, 'Medicine name is required'], trim: true },
    dosage: { type: String, required: [true, 'Dosage is required'] },
    frequency: {
      type: String,
      enum: ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed'],
      default: 'once_daily',
    },
    time_schedule: [{ type: String }], // e.g. ["08:00", "14:00", "20:00"]
    start_date: { type: Date },
    end_date: { type: Date },
    notes: { type: String },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

medicineReminderSchema.plugin(softDeletePlugin);
module.exports = mongoose.model('MedicineReminder', medicineReminderSchema);
