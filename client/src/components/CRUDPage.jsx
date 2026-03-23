import { useState, useEffect } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from './ConfirmDialog';

const CRUDPage = ({ title, subtitle, idField, service, columns, FormComponent, emptyIcon: EmptyIcon }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await service.getAll();
      setItems(res.data.data || []);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    setConfirmId(id);
  };

  const doDelete = async () => {
    try {
      await service.delete(confirmId);
      toast.success('Deleted successfully');
      fetchData();
    } catch {
      toast.error('Delete failed');
    } finally {
      setConfirmId(null);
    }
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editing) {
        await service.update(editing[idField], formData);
        toast.success('Updated successfully');
      } else {
        await service.create(formData);
        toast.success('Created successfully');
      }
      setModalOpen(false);
      setEditing(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus size={16} /> Add new
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading...
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state" style={{ padding: '3rem' }}>
            {EmptyIcon && <EmptyIcon size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />}
            <p>No {title.toLowerCase()} found</p>
            <button className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }}
              onClick={() => { setEditing(null); setModalOpen(true); }}>
              + Add first record
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map(c => <th key={c.key}>{c.label}</th>)}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item[idField]}>
                    {columns.map(c => (
                      <td key={c.key}>
                        {c.render ? c.render(item[c.key], item) : (item[c.key] ?? '—')}
                      </td>
                    ))}
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button className="btn btn-ghost btn-sm btn-icon" title="Edit"
                          onClick={() => { setEditing(item); setModalOpen(true); }}>
                          <Pencil size={15} />
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete"
                          onClick={() => handleDelete(item[idField])}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <div className="modal-box">
            <h2 className="modal-title">{editing ? `Edit ${title.slice(0, -1)}` : `Add ${title.slice(0, -1)}`}</h2>
            <FormComponent
              initial={editing}
              onSubmit={handleSubmit}
              onCancel={() => { setModalOpen(false); setEditing(null); }}
              submitting={submitting}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete Record"
        message="This record will be deleted. Continue?"
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default CRUDPage;
