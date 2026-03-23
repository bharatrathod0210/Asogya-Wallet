const DiseaseFolder = require('../models/DiseaseFolder.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(DiseaseFolder, 'folder_id', 'Disease Folder');
