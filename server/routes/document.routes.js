const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/document.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

router.use(authMiddleware);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.get('/:id/ocr', ctrl.getOCRResult);
router.post('/', upload.single('file'), ctrl.uploadDocument);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.softDelete);

module.exports = router;
