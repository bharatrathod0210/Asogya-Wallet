/**
 * Reusable Mongoose plugin for soft delete functionality.
 * Adds is_deleted + deleted_at fields and auto-filters them in queries.
 */
const softDeletePlugin = (schema) => {
  // Add soft delete fields
  schema.add({
    is_deleted: { type: Boolean, default: false },
    deleted_at: { type: Date, default: null },
  });

  // Pre-hook: auto-filter deleted docs for all 'find' type operations
  const filterDeleted = function () {
    if (!this.getQuery().include_deleted) {
      this.where({ is_deleted: false });
    }
    // Remove special flag before query executes
    const query = this.getQuery();
    delete query.include_deleted;
  };

  schema.pre('find', filterDeleted);
  schema.pre('findOne', filterDeleted);
  schema.pre('findOneAndUpdate', filterDeleted);
  schema.pre('countDocuments', filterDeleted);

  // Instance method: soft delete
  schema.methods.softDelete = async function () {
    this.is_deleted = true;
    this.deleted_at = new Date();
    return await this.save();
  };

  // Instance method: restore
  schema.methods.restore = async function () {
    this.is_deleted = false;
    this.deleted_at = null;
    return await this.save();
  };

  // Static method: find with deleted
  schema.statics.findWithDeleted = function (query = {}) {
    return this.find({ ...query, include_deleted: true });
  };

  // Static method: find only deleted
  schema.statics.findDeleted = function (query = {}) {
    return this.find({ ...query, is_deleted: true, include_deleted: true });
  };
};

module.exports = softDeletePlugin;
