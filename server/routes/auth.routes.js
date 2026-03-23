const express = require('express');
const router = express.Router();
const { register, login, getProfile, updateProfile, changePassword, createAdmin } = require('../controllers/auth.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.post('/register', register);
router.post('/login', login);
router.post('/create-admin', createAdmin);
router.get('/profile', authMiddleware, getProfile);
router.patch('/profile', authMiddleware, upload.single('profile_image'), updateProfile);
router.patch('/change-password', authMiddleware, changePassword);

module.exports = router;
