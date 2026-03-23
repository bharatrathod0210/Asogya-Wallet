const Hospital = require('../models/Hospital.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(Hospital, 'hospital_id', 'Hospital');
