import { useEffect, useState } from 'react';
import { adminService } from '../../services/api';
import { Trash2, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog';

const SECTIONS = [
  { key: 'users', label: 'Users', idField: 'user_id', nameField: 'name' },
  { key: 'hospitals', label: 'Hospitals', idField: 'hospital_id', nameField: 'hospital_name' },
  { key: 'documents', label: 'Documents', idField: 'document_id', nameField: 'file_name' },
  { key: 'expenses', label: 'Expenses', idField: 'expense_id', nameField: 'category' },
  { key: 'family', label: 'Family Members', idField: 'family_member_id', nameField: 'name' },
  { key: 'reminders', label: 'Reminders', idField: 'reminder_id', nameField: 'medicine_name' },
  { key: 'insurance', label: 'Insurance', idField: 'insurance_id', nameField: 'provider' },
  { key: 'schemes', label: 'Govt Schemes', idField: 'scheme_id', nameField: 'scheme_name' },
  { key: 'contacts', label: 'Emergency Contacts', idField: 'contact_id', nameField: 'name' },
];

const RESOURCE_MAP = {
  hospitals: 'hospitals', documents: 'documents', expenses: 'expenses',
  family: 'family', reminders: 'reminders', insurance: 'insurance',
  schemes: 'govt-schemes',
};

const AdminTrash = () => {
  const [trash, setTrash] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('users');
  const [confirmHardDelete, setConfirmHardDelete] = useState(null); // { section, id }

  const loadTrash = async () => {
    setLoading(true);
    try {
      const res = await adminService.getTrash();
      setTrash(res.data.data || {});
    } catch {
      toast.error('Failed to load trash');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTrash(); }, []);

  const handleRestore = async (section, id) => {
    try {
      if (section === 'users') {
        await adminService.restoreUser(id);
      } else {
        const resource = RESOURCE_MAP[section];
        if (resource) await adminService.restoreRecord(resource, id);
      }
      toast.success('Restored successfully');
      loadTrash();
    } catch {
      toast.error('Restore failed');
    }
  };

  const handleHardDelete = async (section, id) => {
    setConfirmHardDelete({ section, id });
  };
  const doHardDelete = async () => {
    const { section, id } = confirmHardDelete;
    try {
      const resource = RESOURCE_MAP[section];
      if (resource) await adminService.hardDeleteRecord(resource, id);
      toast.success('Permanently deleted');
      loadTrash();
    } catch {
      toast.error('Delete failed');
    } finally {
      setConfirmHardDelete(null);
    }
  };

  const currentSection = SECTIONS.find(s => s.key === activeSection);
  const items = trash[activeSection] || [];

  const totalDeleted = SECTIONS.reduce((sum, s) => sum + (trash[s.key]?.length || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trash2 size={24} color="#000000" /> Deleted Data (Trash)
          </h1>
          <p className="page-subtitle">View and restore soft-deleted records ({totalDeleted} total)</p>
        </div>
      </div>

      {/* Section tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {SECTIONS.map(s => {
          const count = trash[s.key]?.length || 0;
          return (
            <button
              key={s.key}
              className={`btn btn-sm ${activeSection === s.key ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveSection(s.key)}
            >
              {s.label}
              {count > 0 && (
                <span style={{
                  background: activeSection === s.key ? 'rgba(255,255,255,0.25)' : '#000000',
                  color: activeSection === s.key ? '#fff' : '#fff',
                  borderRadius: 99, padding: '0 6px', fontSize: '0.7rem', fontWeight: 700,
                }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading...
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name / Title</th>
                  <th>User ID</th>
                  <th>Deleted At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No deleted {currentSection?.label.toLowerCase()} found
                  </td></tr>
                )}
                {items.map(item => (
                  <tr key={item[currentSection.idField]}>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item[currentSection.idField]}</td>
                    <td style={{ fontWeight: 500 }}>{item[currentSection.nameField] || '—'}</td>
                    <td style={{ fontSize: '0.8rem' }}>{item.user_id || '—'}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {item.deleted_at ? new Date(item.deleted_at).toLocaleString() : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleRestore(activeSection, item[currentSection.idField])}>
                          <RotateCcw size={13} /> Restore
                        </button>
                        {activeSection !== 'users' && RESOURCE_MAP[activeSection] && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleHardDelete(activeSection, item[currentSection.idField])}>
                            <Trash2 size={13} /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmHardDelete}
        title="Permanently Delete"
        message="This record will be permanently deleted and cannot be recovered."
        confirmLabel="Delete Forever"
        danger
        onConfirm={doHardDelete}
        onCancel={() => setConfirmHardDelete(null)}
      />
    </div>
  );
};

export default AdminTrash;
