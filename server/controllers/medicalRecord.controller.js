const Document = require('../models/Document.model');
const Hospital = require('../models/Hospital.model');
const Expense = require('../models/Expense.model');
const DiseaseFolder = require('../models/DiseaseFolder.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const logActivity = require('../utils/logActivity');

/**
 * POST /api/medical-records/submit
 * Direct submit — creates document (optional file), hospital record, expense (optional)
 * Accepts multipart/form-data
 */
const submitMedicalRecord = async (req, res, next) => {
  try {
    const {
      folder_id,
      document_type = 'other',
      hospital_name,
      doctor_name,
      visit_date,
      specialization,
      notes,
      medicines,        // JSON string or array
      disease = '',
      expense_amount,
      expense_category = 'consultation',
      expense_payment_mode = 'cash',
      family_member_id = null,
    } = req.body;

    if (!folder_id) throw new ApiError(400, 'folder_id is required.');
    if (!hospital_name) throw new ApiError(400, 'hospital_name is required.');

    // Verify folder belongs to user
    const folder = await DiseaseFolder.findOne({ folder_id, user_id: req.user.user_id });
    if (!folder) throw new ApiError(404, 'Disease folder not found.');

    const uid = req.user.user_id;

    // Parse medicines array (sent as JSON string from FormData)
    let medicinesArr = [];
    if (medicines) {
      try {
        medicinesArr = typeof medicines === 'string' ? JSON.parse(medicines) : medicines;
      } catch {
        medicinesArr = Array.isArray(medicines) ? medicines : [medicines];
      }
    }
    medicinesArr = medicinesArr.filter(m => m && m.trim());

    // 1. Create Hospital record
    const hospital = await Hospital.create({
      user_id: uid,
      folder_id,
      hospital_name: hospital_name.trim(),
      doctor_name: doctor_name || '',
      visit_date: visit_date ? new Date(visit_date) : new Date(),
      specialization: specialization || '',
      notes: notes || '',
      family_member_id,
    });

    // 2. Create Document record (only if file uploaded)
    let doc = null;
    if (req.file) {
      const file_url = `/uploads/${req.file.filename}`;
      doc = await Document.create({
        user_id: uid,
        folder_id,
        hospital_id: hospital.hospital_id,
        family_member_id,
        file_url,
        file_name: req.file.originalname,
        file_size: req.file.size,
        document_type,
        ocr_status: 'pending',
        extracted_data: {
          hospital_name: hospital_name || '',
          doctor_name: doctor_name || '',
          visit_date: visit_date || '',
          disease,
          medicines: medicinesArr,
          notes: notes || '',
        },
      });

      // Link document to hospital
      await Hospital.findOneAndUpdate(
        { hospital_id: hospital.hospital_id },
        { $push: { linked_documents: doc.document_id } }
      );
    }

    // 3. Create Expense (if amount provided)
    let expense = null;
    if (expense_amount && Number(expense_amount) > 0) {
      expense = await Expense.create({
        user_id: uid,
        hospital_id: hospital.hospital_id,
        family_member_id,
        amount: Number(expense_amount),
        category: expense_category,
        payment_mode: expense_payment_mode,
        date: visit_date ? new Date(visit_date) : new Date(),
        description: `${hospital_name} visit${doctor_name ? ' — ' + doctor_name : ''}`.trim(),
      });
    }

    logActivity(uid, 'created_medical_record', 'medical_record', hospital.hospital_id,
      `Added record to folder: ${folder.disease_name}`, req.ip);

    return res.status(201).json(new ApiResponse(201, {
      document: doc,
      hospital,
      expense,
      folder_id,
    }, 'Medical record saved successfully.'));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/medical-records/folder/:folder_id
 */
const getFolderTimeline = async (req, res, next) => {
  try {
    const { folder_id } = req.params;
    const uid = req.user.user_id;

    const folder = await DiseaseFolder.findOne({ folder_id, user_id: uid });
    if (!folder) throw new ApiError(404, 'Folder not found.');

    const hospitals = await Hospital.find({ folder_id, user_id: uid }).sort({ visit_date: -1 });
    const documents = await Document.find({ folder_id, user_id: uid }).sort({ createdAt: -1 });
    const hospitalIds = hospitals.map(h => h.hospital_id);
    const expenses = await Expense.find({ hospital_id: { $in: hospitalIds }, user_id: uid });

    const timeline = hospitals.map(h => {
      const visitDocs = documents.filter(d => d.hospital_id === h.hospital_id);
      const visitExpense = expenses.find(e => e.hospital_id === h.hospital_id);
      return { hospital: h, documents: visitDocs, expense: visitExpense || null };
    });

    return res.status(200).json(new ApiResponse(200, {
      folder,
      timeline,
      summary: {
        total_visits: hospitals.length,
        total_documents: documents.length,
        total_spent: expenses.reduce((s, e) => s + (e.amount || 0), 0),
      },
    }));
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/medical-records/folders-summary
 */
const getFoldersSummary = async (req, res, next) => {
  try {
    const uid = req.user.user_id;
    const folders = await DiseaseFolder.find({ user_id: uid }).sort({ createdAt: -1 });

    const summaries = await Promise.all(folders.map(async (f) => {
      const hospIds = await Hospital.find({ folder_id: f.folder_id, user_id: uid }).distinct('hospital_id');
      const [visits, docs, exps] = await Promise.all([
        Hospital.countDocuments({ folder_id: f.folder_id, user_id: uid }),
        Document.countDocuments({ folder_id: f.folder_id, user_id: uid }),
        Expense.find({ hospital_id: { $in: hospIds }, user_id: uid }),
      ]);
      return {
        ...f.toObject(),
        visits,
        docs,
        total_spent: exps.reduce((s, e) => s + (e.amount || 0), 0),
      };
    }));

    return res.status(200).json(new ApiResponse(200, summaries));
  } catch (error) {
    next(error);
  }
};

module.exports = { submitMedicalRecord, getFolderTimeline, getFoldersSummary };
