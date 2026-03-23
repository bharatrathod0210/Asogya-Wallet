const Insurance = require('../models/Insurance.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(Insurance, 'insurance_id', 'Insurance');
