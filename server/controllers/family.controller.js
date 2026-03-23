const FamilyMember = require('../models/FamilyMember.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(FamilyMember, 'family_member_id', 'Family Member');
