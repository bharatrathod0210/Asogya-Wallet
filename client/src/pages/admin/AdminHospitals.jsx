import { useEffect, useState } from 'react';
import { adminService } from '../../services/api';
import { Building2, Search, Eye, Trash2, RotateCcw, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog';

const AdminHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [userIdFilter, setUserIdFilter] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (userIdFilter.trim()) params.user_id = userIdFilter.trim();
      if (showDeleted) params.deleted = 'true';
      const res = await adminService.getDataView('hospitals', params);
      let data = res.data.data || [];
      if (search.trim()) {
        const q = search.toLowerCase();
        data = data.filter(h =>
          h.hospital_name?.toLowerCase().includes(q) ||
          h.doctor_name?.toLowerCase().includes(q) ||
          h.specialization?.toLowerCase().includes(q)
        );
      }
      setHospitals(data);
    } catch { toast.error('Failed to load hospitals'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [showDeleted]);

  const handleDelete = async (id) => { setConfirmId(id); };
  const doDelete = async () => {
    try { await adminService.deleteRecord('hospitals', confirmId); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
    finally { setConfirmId(null); }
  };

  const handleRestore = async (id) => {
    try { await adminService.restoreRecord('hospitals', id); toast.success('Restored'); load(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={22} color="#000000" /> All Hospitals
          </h1>
          <p className="page-subtitle">Every hospital visit across all users</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: 4 }}>Search</div>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input className="input" placeholder="Hospital, doctor, specialization..."
                value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 30, width: 240 }} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: 4 }}>User ID</div>
            <input className="input" placeholder="Filter by user_id..."
              value={userIdFilter} onChange={e => setUserIdFilter(e.target.value)}
              style={{ width: 200 }} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: 4 }}>Status</div>
            <select className="input" value={showDeleted ? 'deleted' : 'active'}
              onChange={e => setShowDeleted(e.target.value === 'deleted')} style={{ width: 130 }}>
              <option value="active">Active</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>
          <button className="btn btn-primary btn-sm" onClick={load} style={{ marginBottom: 1 }}>
            <Filter size={14} /> Apply
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
          Showing <strong style={{ color: '#111' }}>{hospitals.length}</strong> records
        </span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
            <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading...
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Hospital Name</th>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Visit Date</th>
                  <th>Docs</th>
                  <th>User ID</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hospitals.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: '#9ca3af' }}>
                      <Building2 size={28} style={{ marginBottom: 8, opacity: 0.3 }} />
                      <div>No hospital records found</div>
                    </td>
                  </tr>
                )}
                {hospitals.map((h, i) => (
                  <tr key={h.hospital_id}>
                    <td style={{ color: '#9ca3af', fontSize: '0.8rem' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{h.hospital_name}</td>
                    <td style={{ fontSize: '0.875rem' }}>{h.doctor_name || '—'}</td>
                    <td>
                      {h.specialization
                        ? <span className="badge badge-gray">{h.specialization}</span>
                        : <span style={{ color: '#9ca3af' }}>—</span>}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: '#6b7280', whiteSpace: 'nowrap' }}>
                      {h.visit_date ? new Date(h.visit_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td>
                      <span className="badge badge-gray">{h.linked_documents?.length || 0}</span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                      <Link to={`/admin/users/${h.user_id}`}
                        style={{ color: '#000000', textDecoration: 'none', fontSize: '0.78rem' }}>
                        {h.user_id}
                      </Link>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <Link to={`/admin/users/${h.user_id}`} className="btn btn-outline btn-sm btn-icon" title="View User">
                          <Eye size={13} />
                        </Link>
                        {!showDeleted ? (
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(h.hospital_id)} title="Delete">
                            <Trash2 size={13} />
                          </button>
                        ) : (
                          <button className="btn btn-success btn-sm" onClick={() => handleRestore(h.hospital_id)}>
                            <RotateCcw size={13} /> Restore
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
        open={!!confirmId}
        title="Delete Hospital Record"
        message="This hospital record will be soft-deleted."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default AdminHospitals;
