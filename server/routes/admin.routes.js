const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/admin.controller');
const { authMiddleware, adminMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware, adminMiddleware);

// Dashboard
router.get('/stats', getDashboardStats);

// Users
router.get('/users', getAllUsers);
router.get('/users/:id/profile', getUserDetail);
router.delete('/users/:id', deleteUser);
router.patch('/users/restore/:id', restoreUser);

// Data views
router.get('/data/hospitals', getAllHospitals);
router.get('/data/documents', getAllDocuments);
router.get('/data/expenses', getAllExpenses);
router.get('/data/family', getAllFamilyMembers);
router.get('/data/reminders', getAllReminders);
router.get('/data/insurance', getAllInsurance);
router.get('/data/govt-schemes', getAllGovtSchemes);
router.get('/data/emergency-contacts', getAllEmergencyContacts);
router.get('/data/folders', getAllFolders);
router.get('/data/folders/:id', getFolderDetail);

// Admin delete/restore per resource
router.delete('/data/hospitals/:id', deleteHospital);
router.patch('/data/hospitals/restore/:id', restoreHospital);
router.delete('/data/hospitals/:id/hard', hardDeleteHospital);

router.delete('/data/documents/:id', deleteDocument);
router.patch('/data/documents/restore/:id', restoreDocument);
router.delete('/data/documents/:id/hard', hardDeleteDocument);

router.delete('/data/expenses/:id', deleteExpense);
router.patch('/data/expenses/restore/:id', restoreExpense);

router.delete('/data/family/:id', deleteFamilyMember);
router.patch('/data/family/restore/:id', restoreFamilyMember);

router.delete('/data/reminders/:id', deleteReminder);
router.patch('/data/reminders/restore/:id', restoreReminder);

router.delete('/data/insurance/:id', deleteInsurance);
router.patch('/data/insurance/restore/:id', restoreInsurance);

router.delete('/data/govt-schemes/:id', deleteGovtScheme);
router.patch('/data/govt-schemes/restore/:id', restoreGovtScheme);

// Trash
router.get('/trash', getTrash);

// Activity Logs
router.get('/logs', getActivityLogs);

module.exports = router;
