const ActivityLog = require('../models/ActivityLog.model');

/**
 * Log a user action to the activity log.
 * @param {string} user_id
 * @param {string} action - e.g. 'created_document'
 * @param {string} resource - e.g. 'document'
 * @param {string} resource_id
 * @param {string} details
 * @param {string} ip
 */
const logActivity = async (user_id, action, resource = '', resource_id = '', details = '', ip = '') => {
  try {
    await ActivityLog.create({ user_id, action, resource, resource_id, details, ip });
  } catch (err) {
    // Non-blocking — log silently
    console.error('Activity log error:', err.message);
  }
};

module.exports = logActivity;
