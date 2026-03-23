const MedicineReminder = require('../models/MedicineReminder.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(MedicineReminder, 'reminder_id', 'Medicine Reminder');
