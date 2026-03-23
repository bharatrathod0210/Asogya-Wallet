const EmergencyContact = require('../models/EmergencyContact.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(EmergencyContact, 'contact_id', 'Emergency Contact');
