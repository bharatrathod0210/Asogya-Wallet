const Hospital = require('../models/Hospital.model');
const Document = require('../models/Document.model');
const Expense = require('../models/Expense.model');
const FamilyMember = require('../models/FamilyMember.model');
const MedicineReminder = require('../models/MedicineReminder.model');
const Insurance = require('../models/Insurance.model');
const GovtScheme = require('../models/GovtScheme.model');
const EmergencyContact = require('../models/EmergencyContact.model');
const DiseaseFolder = require('../models/DiseaseFolder.model');
const User = require('../models/User.model');
const ActivityLog = require('../models/ActivityLog.model');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

// ─── Helpers ────────────────────────────────────────────────────────────────

const buildAdminQuery = (reqQuery) => {
  const { user_id, from, to, type } = reqQuery;
  const query = { include_deleted: true, is_deleted: false };
  if (user_id) query.user_id = user_id;
  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }
  if (type) query.document_type = type;
  return query;
};

const buildDeletedQuery = (reqQuery) => {
  const q = buildAdminQuery(reqQuery);
  q.is_deleted = true;
  return q;
};

const paginate = (req) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  return { skip: (page - 1) * limit, limit, page };
};

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers, deletedUsers,
      totalHospitals, deletedHospitals,
      totalDocuments, deletedDocuments,
      totalExpenses, deletedExpenses,
      totalFamily, deletedFamily,
      totalReminders, deletedReminders,
      totalInsurance, totalSchemes, totalContacts,
    ] = await Promise.all([
      User.findWithDeleted().then(r => r.length),
      User.findDeleted().then(r => r.length),
      Hospital.findWithDeleted().then(r => r.length),
      Hospital.findDeleted().then(r => r.length),
      Document.findWithDeleted().then(r => r.length),
      Document.findDeleted().then(r => r.length),
      Expense.findWithDeleted().then(r => r.length),
      Expense.findDeleted().then(r => r.length),
      FamilyMember.findWithDeleted().then(r => r.length),
      FamilyMember.findDeleted().then(r => r.length),
      MedicineReminder.findWithDeleted().then(r => r.length),
      MedicineReminder.findDeleted().then(r => r.length),
      Insurance.findWithDeleted().then(r => r.length),
      GovtScheme.findWithDeleted().then(r => r.length),
      EmergencyContact.findWithDeleted().then(r => r.length),
    ]);

    // Recent activity logs
    const recentLogs = await ActivityLog.find().sort({ createdAt: -1 }).limit(10);

    return res.status(200).json(new ApiResponse(200, {
      users: { total: totalUsers, deleted: deletedUsers, active: totalUsers - deletedUsers },
      hospitals: { total: totalHospitals, deleted: deletedHospitals, active: totalHospitals - deletedHospitals },
      documents: { total: totalDocuments, deleted: deletedDocuments, active: totalDocuments - deletedDocuments },
      expenses: { total: totalExpenses, deleted: deletedExpenses },
      family: { total: totalFamily, deleted: deletedFamily },
      reminders: { total: totalReminders, deleted: deletedReminders },
      insurance: { total: totalInsurance },
      schemes: { total: totalSchemes },
      contacts: { total: totalContacts },
      recentLogs,
    }));
  } catch (error) { next(error); }
};

// ─── Users ───────────────────────────────────────────────────────────────────

const getAllUsers = async (req, res, next) => {
  try {
    const { include_deleted, deleted, search } = req.query;
    const { skip, limit } = paginate(req);
    let query = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    let users;
    if (deleted === 'true') {
      users = await User.findDeleted(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit);
    } else if (include_deleted === 'true') {
      users = await User.findWithDeleted(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit);
    } else {
      users = await User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit);
    }
    return res.status(200).json(new ApiResponse(200, users));
  } catch (error) { next(error); }
};

const getUserDetail = async (req, res, next) => {
  try {
    const users = await User.findWithDeleted({ user_id: req.params.id });
    const user = users[0];
    if (!user) throw new ApiError(404, 'User not found.');

    const uid = user.user_id;
    const [
      hospitalRecords, documentRecords, expenseRecords, familyRecords,
      reminders, insurance, schemes, contacts,
    ] = await Promise.all([
      Hospital.find({ user_id: uid }).sort({ visit_date: -1 }),
      Document.countDocuments({ user_id: uid }),
      Expense.find({ user_id: uid }).sort({ date: -1 }),
      FamilyMember.find({ user_id: uid }).sort({ createdAt: -1 }),
      MedicineReminder.countDocuments({ user_id: uid }),
      Insurance.countDocuments({ user_id: uid }),
      GovtScheme.countDocuments({ user_id: uid }),
      EmergencyContact.countDocuments({ user_id: uid }),
    ]);

    const recentLogs = await ActivityLog.find({ user_id: uid }).sort({ createdAt: -1 }).limit(50);

    return res.status(200).json(new ApiResponse(200, {
      user: {
        user_id: user.user_id, name: user.name, email: user.email,
        phone: user.phone, role: user.role, language: user.language,
        profile_image: user.profile_image,
        is_deleted: user.is_deleted, createdAt: user.createdAt,
      },
      dataCounts: {
        hospitals: hospitalRecords.length,
        documents: documentRecords,
        expenses: expenseRecords.length,
        family: familyRecords.length,
        reminders, insurance, schemes, contacts,
      },
      hospitals: hospitalRecords,
      expenses: expenseRecords,
      family: familyRecords,
      recentLogs,
    }));
  } catch (error) { next(error); }
};

const deleteUser = async (req, res, next) => {
  try {
    const users = await User.findWithDeleted({ user_id: req.params.id });
    const user = users[0];
    if (!user) throw new ApiError(404, 'User not found.');
    await user.softDelete();
    return res.status(200).json(new ApiResponse(200, null, 'User soft-deleted.'));
  } catch (error) { next(error); }
};

const restoreUser = async (req, res, next) => {
  try {
    const users = await User.findDeleted({ user_id: req.params.id });
    const user = users[0];
    if (!user) throw new ApiError(404, 'Deleted user not found.');
    await user.restore();
    return res.status(200).json(new ApiResponse(200, null, 'User restored.'));
  } catch (error) { next(error); }
};

// ─── Generic data view factory ───────────────────────────────────────────────

const makeDataView = (Model) => async (req, res, next) => {
  try {
    const deleted = req.query.deleted === 'true';
    const query = deleted ? buildDeletedQuery(req.query) : buildAdminQuery(req.query);
    const { skip, limit } = paginate(req);
    const items = await Model.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
    return res.status(200).json(new ApiResponse(200, items));
  } catch (error) { next(error); }
};

const getAllHospitals = makeDataView(Hospital);
const getAllDocuments = makeDataView(Document);
const getAllExpenses = makeDataView(Expense);
const getAllFamilyMembers = makeDataView(FamilyMember);
const getAllReminders = makeDataView(MedicineReminder);
const getAllInsurance = makeDataView(Insurance);
const getAllGovtSchemes = makeDataView(GovtScheme);
const getAllEmergencyContacts = makeDataView(EmergencyContact);

// ─── Admin: Folders data view ─────────────────────────────────────────────────
const getAllFolders = makeDataView(DiseaseFolder);

// ─── Admin: Single folder detail with full timeline ──────────────────────────
const getFolderDetail = async (req, res, next) => {
  try {
    const folders = await DiseaseFolder.findWithDeleted({ folder_id: req.params.id });
    const folder = folders[0];
    if (!folder) throw new ApiError(404, 'Folder not found.');

    const user = await User.findOne({ user_id: folder.user_id }).select('name email phone');

    const hospitals = await Hospital.findWithDeleted({ folder_id: folder.folder_id }).sort({ visit_date: -1 });
    const documents = await Document.findWithDeleted({ folder_id: folder.folder_id }).sort({ createdAt: -1 });
    const hospitalIds = hospitals.map(h => h.hospital_id);
    const expenses = await Expense.findWithDeleted({ hospital_id: { $in: hospitalIds } });

    const timeline = hospitals.map(h => {
      const visitDocs = documents.filter(d => d.hospital_id === h.hospital_id);
      const visitExpense = expenses.find(e => e.hospital_id === h.hospital_id);
      return { hospital: h, documents: visitDocs, expense: visitExpense || null };
    });

    // Docs not linked to any hospital visit
    const linkedDocIds = timeline.flatMap(t => t.documents.map(d => d.document_id));
    const unlinkedDocs = documents.filter(d => !linkedDocIds.includes(d.document_id));

    return res.status(200).json(new ApiResponse(200, {
      folder,
      user,
      timeline,
      unlinkedDocs,
      summary: {
        total_visits: hospitals.length,
        total_documents: documents.length,
        total_spent: expenses.reduce((s, e) => s + (e.amount || 0), 0),
      },
    }));
  } catch (error) { next(error); }
};

// ─── Admin soft-delete / restore any resource ────────────────────────────────

const makeAdminDelete = (Model, idField) => async (req, res, next) => {
  try {
    const items = await Model.findWithDeleted({ [idField]: req.params.id });
    const item = items[0];
    if (!item) throw new ApiError(404, 'Record not found.');
    await item.softDelete();
    return res.status(200).json(new ApiResponse(200, null, 'Record soft-deleted.'));
  } catch (error) { next(error); }
};

const makeAdminRestore = (Model, idField) => async (req, res, next) => {
  try {
    const items = await Model.findDeleted({ [idField]: req.params.id });
    const item = items[0];
    if (!item) throw new ApiError(404, 'Deleted record not found.');
    await item.restore();
    return res.status(200).json(new ApiResponse(200, null, 'Record restored.'));
  } catch (error) { next(error); }
};

const makeAdminHardDelete = (Model, idField) => async (req, res, next) => {
  try {
    await Model.deleteOne({ [idField]: req.params.id, include_deleted: true });
    return res.status(200).json(new ApiResponse(200, null, 'Record permanently deleted.'));
  } catch (error) { next(error); }
};

// Hospital
const deleteHospital = makeAdminDelete(Hospital, 'hospital_id');
const restoreHospital = makeAdminRestore(Hospital, 'hospital_id');
const hardDeleteHospital = makeAdminHardDelete(Hospital, 'hospital_id');

// Document
const deleteDocument = makeAdminDelete(Document, 'document_id');
const restoreDocument = makeAdminRestore(Document, 'document_id');
const hardDeleteDocument = makeAdminHardDelete(Document, 'document_id');

// Expense
const deleteExpense = makeAdminDelete(Expense, 'expense_id');
const restoreExpense = makeAdminRestore(Expense, 'expense_id');

// Family
const deleteFamilyMember = makeAdminDelete(FamilyMember, 'family_member_id');
const restoreFamilyMember = makeAdminRestore(FamilyMember, 'family_member_id');

// Reminder
const deleteReminder = makeAdminDelete(MedicineReminder, 'reminder_id');
const restoreReminder = makeAdminRestore(MedicineReminder, 'reminder_id');

// Insurance
const deleteInsurance = makeAdminDelete(Insurance, 'insurance_id');
const restoreInsurance = makeAdminRestore(Insurance, 'insurance_id');

// GovtScheme
const deleteGovtScheme = makeAdminDelete(GovtScheme, 'scheme_id');
const restoreGovtScheme = makeAdminRestore(GovtScheme, 'scheme_id');

// ─── Trash (all soft-deleted records) ────────────────────────────────────────

const getTrash = async (req, res, next) => {
  try {
    const [users, hospitals, documents, expenses, family, reminders, insurance, schemes, contacts] = await Promise.all([
      User.findDeleted().select('-password').sort({ deleted_at: -1 }),
      Hospital.findDeleted().sort({ deleted_at: -1 }),
      Document.findDeleted().sort({ deleted_at: -1 }),
      Expense.findDeleted().sort({ deleted_at: -1 }),
      FamilyMember.findDeleted().sort({ deleted_at: -1 }),
      MedicineReminder.findDeleted().sort({ deleted_at: -1 }),
      Insurance.findDeleted().sort({ deleted_at: -1 }),
      GovtScheme.findDeleted().sort({ deleted_at: -1 }),
      EmergencyContact.findDeleted().sort({ deleted_at: -1 }),
    ]);

    return res.status(200).json(new ApiResponse(200, {
      users, hospitals, documents, expenses, family, reminders, insurance, schemes, contacts,
    }));
  } catch (error) { next(error); }
};

// ─── Activity Logs ────────────────────────────────────────────────────────────

const getActivityLogs = async (req, res, next) => {
  try {
    const { user_id, action, from, to } = req.query;
    const { skip, limit } = paginate(req);
    const query = {};
    if (user_id) query.user_id = user_id;
    if (action) query.action = { $regex: action, $options: 'i' };
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }
    const logs = await ActivityLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total = await ActivityLog.countDocuments(query);
    return res.status(200).json(new ApiResponse(200, { logs, total }));
  } catch (error) { next(error); }
};

module.exports = {
  getDashboardStats,
  getAllUsers, getUserDetail, deleteUser, restoreUser,
  getAllHospitals, getAllDocuments, getAllExpenses, getAllFamilyMembers,
  getAllReminders, getAllInsurance, getAllGovtSchemes, getAllEmergencyContacts,
  getAllFolders, getFolderDetail,
  deleteHospital, restoreHospital, hardDeleteHospital,
  deleteDocument, restoreDocument, hardDeleteDocument,
  deleteExpense, restoreExpense,
  deleteFamilyMember, restoreFamilyMember,
  deleteReminder, restoreReminder,
  deleteInsurance, restoreInsurance,
  deleteGovtScheme, restoreGovtScheme,
  getTrash,
  getActivityLogs,
};
