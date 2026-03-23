const Expense = require('../models/Expense.model');
const createCRUDController = require('./crudFactory');
module.exports = createCRUDController(Expense, 'expense_id', 'Expense');
