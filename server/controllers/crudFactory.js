const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const logActivity = require('../utils/logActivity');

/**
 * Creates a standard CRUD controller for a module.
 * @param {Object} Model - Mongoose model
 * @param {string} idField - Name of UUID field (e.g. 'hospital_id')
 * @param {string} label - Readable label for error messages (e.g. 'Hospital')
 * @param {string} resource - Resource name for activity log (e.g. 'hospital')
 */
const createCRUDController = (Model, idField, label, resource = '') => {
  const res_name = resource || label.toLowerCase();

  const getAll = async (req, res, next) => {
    try {
      const items = await Model.find({ user_id: req.user.user_id }).sort({ createdAt: -1 });
      return res.status(200).json(new ApiResponse(200, items));
    } catch (error) { next(error); }
  };

  const getDeleted = async (req, res, next) => {
    try {
      const items = await Model.findDeleted({ user_id: req.user.user_id });
      return res.status(200).json(new ApiResponse(200, items));
    } catch (error) { next(error); }
  };

  const getOne = async (req, res, next) => {
    try {
      const item = await Model.findOne({ [idField]: req.params.id, user_id: req.user.user_id });
      if (!item) throw new ApiError(404, `${label} not found.`);
      return res.status(200).json(new ApiResponse(200, item));
    } catch (error) { next(error); }
  };

  const create = async (req, res, next) => {
    try {
      const item = await Model.create({ ...req.body, user_id: req.user.user_id });
      logActivity(req.user.user_id, `created_${res_name}`, res_name, item[idField], `Created ${label}`, req.ip);
      return res.status(201).json(new ApiResponse(201, item, `${label} created successfully.`));
    } catch (error) { next(error); }
  };

  const update = async (req, res, next) => {
    try {
      const item = await Model.findOneAndUpdate(
        { [idField]: req.params.id, user_id: req.user.user_id },
        req.body,
        { new: true, runValidators: true }
      );
      if (!item) throw new ApiError(404, `${label} not found.`);
      logActivity(req.user.user_id, `updated_${res_name}`, res_name, req.params.id, `Updated ${label}`, req.ip);
      return res.status(200).json(new ApiResponse(200, item, `${label} updated successfully.`));
    } catch (error) { next(error); }
  };

  const softDelete = async (req, res, next) => {
    try {
      const item = await Model.findOne({ [idField]: req.params.id, user_id: req.user.user_id });
      if (!item) throw new ApiError(404, `${label} not found.`);
      await item.softDelete();
      logActivity(req.user.user_id, `deleted_${res_name}`, res_name, req.params.id, `Deleted ${label}`, req.ip);
      return res.status(200).json(new ApiResponse(200, null, `${label} deleted successfully.`));
    } catch (error) { next(error); }
  };

  const restore = async (req, res, next) => {
    try {
      const items = await Model.findDeleted({ [idField]: req.params.id, user_id: req.user.user_id });
      const item = items[0];
      if (!item) throw new ApiError(404, `Deleted ${label} not found.`);
      await item.restore();
      logActivity(req.user.user_id, `restored_${res_name}`, res_name, req.params.id, `Restored ${label}`, req.ip);
      return res.status(200).json(new ApiResponse(200, item, `${label} restored successfully.`));
    } catch (error) { next(error); }
  };

  return { getAll, getDeleted, getOne, create, update, softDelete, restore };
};

module.exports = createCRUDController;
