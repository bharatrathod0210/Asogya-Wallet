const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const generateId = require('../utils/generateId');
const softDeletePlugin = require('../utils/softDeletePlugin');

const userSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      default: () => generateId('user'),
      unique: true,
      index: true,
    },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    password: { type: String, required: [true, 'Password is required'], minlength: 6 },
    profile_image: { type: String, default: null },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    language: { type: String, enum: ['en', 'hi', 'gu'], default: 'en' },

  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Apply soft delete plugin
userSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('User', userSchema);
