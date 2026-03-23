const path = require('path');
const Tesseract = require('tesseract.js');
const Document = require('../models/Document.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const createCRUDController = require('./crudFactory');
const logActivity = require('../utils/logActivity');

// Base CRUD operations
const base = createCRUDController(Document, 'document_id', 'Document');

// Override CREATE to handle file upload + OCR
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ApiError(400, 'No file uploaded.');
    }

    const file_url = `/uploads/${req.file.filename}`;
    const { hospital_id, family_member_id, document_type, tags } = req.body;

    // Create document record first with pending OCR
    const doc = await Document.create({
      user_id: req.user.user_id,
      hospital_id: hospital_id || null,
      family_member_id: family_member_id || null,
      file_url,
      file_name: req.file.originalname,
      file_size: req.file.size,
      document_type: document_type || 'other',
      tags: tags ? JSON.parse(tags) : [],
      ocr_status: 'processing',
    });

    logActivity(req.user.user_id, 'uploaded_document', 'document', doc.document_id, `Uploaded ${req.file.originalname}`, req.ip);

    // Return immediately — do OCR in background
    res.status(201).json(
      new ApiResponse(201, doc, 'Document uploaded. OCR is processing in background.')
    );

    // Background OCR
    const ext = path.extname(req.file.filename).toLowerCase();
    const imageTypes = ['.jpg', '.jpeg', '.png', '.gif'];

    if (imageTypes.includes(ext)) {
      try {
        const result = await Tesseract.recognize(req.file.path, 'eng');
        await Document.findOneAndUpdate(
          { document_id: doc.document_id },
          { extracted_text: result.data.text, ocr_status: 'completed' }
        );
      } catch (ocrError) {
        await Document.findOneAndUpdate(
          { document_id: doc.document_id },
          { ocr_status: 'failed' }
        );
      }
    } else {
      // Non-image files (PDF, docs) — mark as skipped
      await Document.findOneAndUpdate(
        { document_id: doc.document_id },
        { ocr_status: 'completed', extracted_text: 'OCR not supported for this file type.' }
      );
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/documents/:id/ocr — get OCR result
const getOCRResult = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ document_id: req.params.id, user_id: req.user.user_id });
    if (!doc) throw new ApiError(404, 'Document not found.');
    return res.status(200).json(
      new ApiResponse(200, {
        document_id: doc.document_id,
        ocr_status: doc.ocr_status,
        extracted_text: doc.extracted_text,
      })
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll: base.getAll,
  getDeleted: base.getDeleted,
  getOne: base.getOne,
  update: base.update,
  softDelete: base.softDelete,
  restore: base.restore,
  uploadDocument,
  getOCRResult,
};
