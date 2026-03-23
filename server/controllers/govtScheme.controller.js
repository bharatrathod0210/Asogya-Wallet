const GovtScheme = require('../models/GovtScheme.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(GovtScheme, 'scheme_id', 'Govt Scheme');
