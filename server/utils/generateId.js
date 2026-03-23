const { v4: uuidv4 } = require('uuid');

/**
 * Generate a prefixed UUID v4
 * @param {string} prefix - Prefix for the ID (e.g. 'user', 'hospital')
 * @returns {string} - e.g. "user_3f2504e0-4f89-11d3-9a0c-0305e82c3301"
 */
const generateId = (prefix) => {
  return `${prefix}_${uuidv4()}`;
};

module.exports = generateId;
