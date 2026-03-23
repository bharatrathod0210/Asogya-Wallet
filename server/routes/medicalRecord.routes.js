const express = require('express');
const router = express.Router();
const { submitMedicalRecord, getFolderTimeline, getFoldersSummary } = require('../controllers/medicalRecord.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.use(authMiddleware);

// Submit record directly (file upload optional)
router.post('/submit', upload.single('file'), submitMedicalRecord);

// Get full timeline for a folder
router.get('/folder/:folder_id', getFolderTimeline);

// Get all folders with summary counts
router.get('/folders-summary', getFoldersSummary);

module.exports = router;
