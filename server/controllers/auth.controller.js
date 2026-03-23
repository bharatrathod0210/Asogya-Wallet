const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

const generateToken = (user_id) => {
  return jwt.sign({ user_id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, language } = req.body;

    if (!name || !email || !password) {
      throw new ApiError(400, 'Name, email, and password are required.');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(409, 'User with this email already exists.');
    }

    const user = await User.create({ name, email, phone, password, language: language || 'en' });
    const token = generateToken(user.user_id);

    return res.status(201).json(
      new ApiResponse(201, {
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          language: user.language,
          profile_image: user.profile_image,
        },
      }, 'Registered successfully.')
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }

    // Bypass soft delete for auth — user may need to login even if soft-deleted (admin restore scenario)
    const user = await User.findOne({ email, include_deleted: true });
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    if (user.is_deleted) {
      throw new ApiError(403, 'Your account has been deactivated. Contact support.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const token = generateToken(user.user_id);

    return res.status(200).json(
      new ApiResponse(200, {
        token,
        user: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          language: user.language,
          profile_image: user.profile_image,
        },
      }, 'Logged in successfully.')
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/profile
const getProfile = async (req, res, next) => {
  try {
    const user = req.user;
    return res.status(200).json(
      new ApiResponse(200, {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        language: user.language,
        profile_image: user.profile_image,
        createdAt: user.createdAt,
      })
    );
  } catch (error) {
    next(error);
  }
};

// PATCH /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, language } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (language && ['en', 'hi', 'gu'].includes(language)) updateData.language = language;
    if (req.file) updateData.profile_image = `/uploads/${req.file.filename}`;

    const user = await User.findOneAndUpdate(
      { user_id: req.user.user_id },
      updateData,
      { new: true, runValidators: true }
    );

    return res.status(200).json(
      new ApiResponse(200, {
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        language: user.language,
        profile_image: user.profile_image,
      }, 'Profile updated.')
    );
  } catch (error) {
    next(error);
  }
};

// PATCH /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      throw new ApiError(400, 'Both current and new passwords are required.');
    }

    const user = await User.findOne({ user_id: req.user.user_id });
    const isMatch = await user.comparePassword(current_password);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect.');
    }

    user.password = new_password;
    await user.save();

    return res.status(200).json(new ApiResponse(200, null, 'Password changed successfully.'));
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/create-admin
// Body: { name, email, phone, password, admin_secret }
// admin_secret must match ADMIN_CREATE_SECRET in .env
const createAdmin = async (req, res, next) => {
  try {
    const { name, email, phone, password, admin_secret } = req.body;

    if (!admin_secret || admin_secret !== process.env.ADMIN_CREATE_SECRET) {
      throw new ApiError(403, 'Invalid admin secret.');
    }

    if (!name || !email || !password) {
      throw new ApiError(400, 'Name, email, and password are required.');
    }

    const existing = await User.findOne({ email });
    if (existing) throw new ApiError(409, 'User with this email already exists.');

    const user = await User.create({ name, email, phone, password, role: 'admin', language: 'en' });
    const token = generateToken(user.user_id);

    return res.status(201).json(
      new ApiResponse(201, {
        token,
        user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role },
      }, 'Admin created successfully.')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, updateProfile, changePassword, createAdmin };
