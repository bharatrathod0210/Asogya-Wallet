const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/insurance.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const Insurance = require('../models/Insurance.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

router.use(authMiddleware);

// Search/autocomplete insurance providers
router.get('/providers', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim().toLowerCase();

    // Built-in list of major Indian insurance companies
    const BUILTIN = [
      'LIC of India', 'Star Health Insurance', 'HDFC ERGO Health Insurance',
      'ICICI Lombard', 'Bajaj Allianz', 'New India Assurance', 'United India Insurance',
      'Oriental Insurance', 'National Insurance', 'Reliance General Insurance',
      'Tata AIG', 'SBI General Insurance', 'Aditya Birla Health Insurance',
      'Niva Bupa Health Insurance', 'Care Health Insurance', 'ManipalCigna Health Insurance',
      'Kotak Mahindra General Insurance', 'Iffco Tokio', 'Cholamandalam MS',
      'Future Generali India Insurance', 'Acko General Insurance', 'Go Digit Insurance',
    ];

    // Get user's own saved providers
    const userRecords = await Insurance.find({ user_id: req.user.user_id })
      .select('provider').lean();
    const userProviders = [...new Set(userRecords.map(r => r.provider).filter(Boolean))];

    // Merge: user providers first, then built-in (deduplicated)
    const allProviders = [...new Set([...userProviders, ...BUILTIN])];

    // Filter by query
    const filtered = q
      ? allProviders.filter(p => p.toLowerCase().includes(q))
      : allProviders;

    return res.status(200).json(new ApiResponse(200, filtered.slice(0, 25)));
  } catch (error) { next(error); }
});

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.softDelete);

// Upload a document to an insurance policy
router.post('/:id/documents', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) throw new ApiError(400, 'No file uploaded.');
    const ins = await Insurance.findOne({ insurance_id: req.params.id, user_id: req.user.user_id });
    if (!ins) throw new ApiError(404, 'Insurance not found.');
    ins.documents.push({
      file_url: `/uploads/${req.file.filename}`,
      file_name: req.file.originalname,
      file_size: req.file.size,
    });
    await ins.save();
    return res.status(200).json(new ApiResponse(200, ins, 'Document uploaded.'));
  } catch (error) { next(error); }
});

// Delete a document from an insurance policy by index
router.delete('/:id/documents/:idx', async (req, res, next) => {
  try {
    const ins = await Insurance.findOne({ insurance_id: req.params.id, user_id: req.user.user_id });
    if (!ins) throw new ApiError(404, 'Insurance not found.');
    const idx = parseInt(req.params.idx);
    if (isNaN(idx) || idx < 0 || idx >= ins.documents.length) throw new ApiError(400, 'Invalid document index.');
    ins.documents.splice(idx, 1);
    await ins.save();
    return res.status(200).json(new ApiResponse(200, ins, 'Document removed.'));
  } catch (error) { next(error); }
});

module.exports = router;
