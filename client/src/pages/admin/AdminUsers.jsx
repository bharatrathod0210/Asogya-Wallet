import { useEffect, useState } from 'react';
import { adminService } from '../../services/api';
import { Users, RotateCcw, Trash2, Eye, Search, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const navigate = useNavigate();

  const loadUsers = async (q = search) => {
    setLoading(true);
    try {
      const params = {};
      if (q) params.search = q;
      if (tab === 'deleted') params.deleted = 'true';
      const r = await adminService.getAllUsers(params);
      setUsers(r.data.data || []);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(''); setSearch(''); }, [tab]);

  const handleSearch = (e) => { e.preventDefault(); loadUsers(); };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    setConfirmId(id);
  };
  const doDelete = async () => {
    try { await adminService.deleteUser(confirmId); toast.success('User deleted'); loadUsers(); }
    catch { toast.error('Failed'); }
    finally { setConfirmId(null); }
  };

  const handleRestore = async (e, id) => {
    e.stopPropagation();
    try { await adminService.restoreUser(id); toast.success('User restored'); loadUsers(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={22} color="#000000" /> Users Management
          </h1>
          <p className="page-subtitle">Click on any user to view their full profile, hospitals, family & expenses</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.25rem', borderBottom: '1px solid #e5e7eb' }}>
          {['active', 'deleted'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                padding: '0.5rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
                fontSize: '0.875rem', fontWeight: tab === t ? 600 : 400,
                color: tab === t ? '#000000' : '#6b7280',
                borderBottom: tab === t ? '2px solid #000000' : '2px solid transparent',
                textTransform: 'capitalize',
              }}>
              {t === 'active' ? 'Active Users' : 'Deleted Users'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
            <input className="input" placeholder="Search name or email..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 30, width: 240 }} />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
        </form>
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
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Language</th>
                  <th>Joined</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: '#9ca3af' }}>
                      <Users size={28} style={{ marginBottom: 8, opacity: 0.3 }} />
                      <div>No users found</div>
                    </td>
                  </tr>
                )}
                {users.map((u, i) => (
                  <tr key={u.user_id}
                    onClick={() => navigate(`/admin/users/${u.user_id}`)}
                    style={{ cursor: 'pointer' }}
                    className="hoverable-row">
                    <td style={{ color: '#9ca3af', fontSize: '0.8rem' }}>{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                          background: u.role === 'admin' ? '#000000' : '#f3f4f6',
                          color: u.role === 'admin' ? '#fff' : '#374151',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.8rem', fontWeight: 700,
                        }}>
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.name}</div>
                          <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{u.user_id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.875rem' }}>{u.email}</td>
                    <td style={{ fontSize: '0.875rem', color: '#6b7280' }}>{u.phone || '—'}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'badge-danger' : 'badge-gray'}`}>{u.role}</span>
                    </td>
                    <td>
                      <span className="badge badge-info">{u.language?.toUpperCase()}</span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                      {new Date(u.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                        <Link to={`/admin/users/${u.user_id}`}
                          onClick={e => e.stopPropagation()}
                          className="btn btn-outline btn-sm btn-icon" title="View Full Profile">
                          <Eye size={13} />
                        </Link>
                        {tab === 'active' && u.role !== 'admin' && (
                          <button className="btn btn-danger btn-sm btn-icon"
                            onClick={(e) => handleDelete(e, u.user_id)} title="Delete">
                            <Trash2 size={13} />
                          </button>
                        )}
                        {tab === 'deleted' && (
                          <button className="btn btn-success btn-sm"
                            onClick={(e) => handleRestore(e, u.user_id)}>
                            <RotateCcw size={13} /> Restore
                          </button>
                        )}
                        <ChevronRight size={14} color="#d1d5db" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {users.length > 0 && (
        <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#9ca3af', textAlign: 'right' }}>
          {users.length} user{users.length !== 1 ? 's' : ''} shown — click any row to view full details
        </div>
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete User"
        message="This user will be soft-deleted and can be restored from Trash."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default AdminUsers;
