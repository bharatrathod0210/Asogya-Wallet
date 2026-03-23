require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./config/db');
const errorMiddleware = require('./middleware/error.middleware');

// Route imports
const authRoutes = require('./routes/auth.routes');
const familyRoutes = require('./routes/family.routes');
const hospitalRoutes = require('./routes/hospital.routes');
const documentRoutes = require('./routes/document.routes');
const expenseRoutes = require('./routes/expense.routes');
const insuranceRoutes = require('./routes/insurance.routes');
const diseaseFolderRoutes = require('./routes/diseaseFolder.routes');
const medicineReminderRoutes = require('./routes/medicineReminder.routes');
const govtSchemeRoutes = require('./routes/govtScheme.routes');
const emergencyContactRoutes = require('./routes/emergencyContact.routes');
const adminRoutes = require('./routes/admin.routes');
const medicalRecordRoutes = require('./routes/medicalRecord.routes');

// Ensure ActivityLog model is registered
require('./models/ActivityLog.model');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, process.env.UPLOAD_PATH || 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Asogya Wallet API is running 🚀', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/family', familyRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/diseases', diseaseFolderRoutes);
app.use('/api/reminders', medicineReminderRoutes);
app.use('/api/govt-schemes', govtSchemeRoutes);
app.use('/api/emergency-contacts', emergencyContactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/medical-records', medicalRecordRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Global error handler
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Asogya Wallet Server running on port ${PORT}`);
  console.log(`📋 Health: http://localhost:${PORT}/api/health`);
});

module.exports = app;
