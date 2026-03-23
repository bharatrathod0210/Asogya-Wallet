import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminService } from '../../services/api';
import {
  ArrowLeft, Activity, Calendar, Mail, Phone, Globe,
  Building2, Users, Receipt, User, ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

const actionColor = (action = '') => {
  if (action.startsWith('created')) return '#16a34a';
  if (action.startsWith('deleted')) return '#000000';
  if (action.startsWith('restored')) return '#2563eb';
  if (action.startsWith('updated')) return '#d97706';
  return '#6b7280';
};

const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const TABS = [
  { key: 'profile',  label: 'Profile',        icon: User },
  { key: 'hospitals',label: 'Hospitals',       icon: Building2 },
  { key: 'family',   label: 'Family Members',  icon: Users },
  { key: 'expenses', label: 'Expenses',        icon: Receipt },
  { key: 'activity', label: 'Activity',        icon: Activity },
];

const AdminUserDetail = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('profile');

  useEffect(() => {
    adminService.getUserDetail(id)
      .then(res => { setData(res.data.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load user profile'); setLoading(false); });
  }, [id]);

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}><div className="spinner" /></div>;
  if (!data) return <div style={{ padding: '2rem' }}>User not found</div>;

  const { user, dataCounts, hospitals = [], expenses = [], family = [], recentLogs = [] } = data;

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <Link to="/admin/users" className="btn btn-ghost btn-sm"
            style={{ marginBottom: '1rem', paddingLeft: 0, color: '#6b7280' }}>
            <ArrowLeft size={16} /> Back to Users
          </Link>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'linear-gradient(135deg, #000000, #000000)',
              color: 'white', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700, flexShrink: 0,
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            {user.name}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span className={`badge ${user.is_deleted ? 'badge-deleted' : 'badge-active'}`}>
              {user.is_deleted ? 'Deleted' : 'Active'}
            </span>
            <span className={`badge ${user.role === 'admin' ? 'badge-danger' : 'badge-gray'}`}>{user.role}</span>
            <span style={{ fontSize: '0.875rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Mail size={13} /> {user.email}
            </span>
            {user.phone && (
              <span style={{ fontSize: '0.875rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Phone size={13} /> {user.phone}
              </span>
            )}
            <span style={{ fontSize: '0.875rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Globe size={13} /> {user.language?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Hospitals',    val: dataCounts.hospitals },
          { label: 'Documents',    val: dataCounts.documents },
          { label: 'Expenses',     val: dataCounts.expenses },
          { label: 'Family',       val: dataCounts.family },
          { label: 'Reminders',    val: dataCounts.reminders },
          { label: 'Insurance',    val: dataCounts.insurance },
        ].map(({ label, val }) => (
          <div key={label} className="card" style={{ padding: '1rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{val}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', borderBottom: '1px solid #e5e7eb', marginBottom: '1.5rem', overflowX: 'auto' }}>
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.6rem 1rem', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: '0.875rem', fontWeight: tab === key ? 600 : 400,
              color: tab === key ? '#000000' : '#6b7280',
              borderBottom: tab === key ? '2px solid #000000' : '2px solid transparent',
              whiteSpace: 'nowrap',
            }}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Tab: Profile */}
      {tab === 'profile' && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={16} color="#000000" /> User Profile
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
            {[
              { label: 'Full Name',   value: user.name },
              { label: 'Email',       value: user.email },
              { label: 'Phone',       value: user.phone || '—' },
              { label: 'Role',        value: user.role },
              { label: 'Language',    value: user.language?.toUpperCase() },
              { label: 'Status',      value: user.is_deleted ? 'Deleted' : 'Active' },
              { label: 'User ID',     value: user.user_id },
              { label: 'Joined',      value: new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Hospitals */}
      {tab === 'hospitals' && (
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, padding: '1rem 1.25rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={16} color="#000000" /> Hospital Visits ({hospitals.length})
          </h3>
          {hospitals.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af' }}>
              <Building2 size={32} style={{ marginBottom: '0.5rem', opacity: 0.4 }} />
              <p>No hospital records found</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hospital</th>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Visit Date</th>
                    <th>Docs Linked</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {hospitals.map(h => (
                    <tr key={h.hospital_id}>
                      <td style={{ fontWeight: 500 }}>{h.hospital_name}</td>
                      <td>{h.doctor_name || '—'}</td>
                      <td>{h.specialization || '—'}</td>
                      <td style={{ whiteSpace: 'nowrap', fontSize: '0.85rem', color: '#6b7280' }}>
                        {h.visit_date ? new Date(h.visit_date).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td>
                        <span className="badge badge-gray">{h.linked_documents?.length || 0}</span>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: '#6b7280', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.notes || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Family Members */}
      {tab === 'family' && (
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, padding: '1rem 1.25rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={16} color="#000000" /> Family Members ({family.length})
          </h3>
          {family.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af' }}>
              <Users size={32} style={{ marginBottom: '0.5rem', opacity: 0.4 }} />
              <p>No family members found</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Relation</th>
                    <th>Age</th>
                    <th>Blood Group</th>
                    <th>Medical Notes</th>
                    <th>Added</th>
                  </tr>
                </thead>
                <tbody>
                  {family.map(f => (
                    <tr key={f.family_member_id}>
                      <td style={{ fontWeight: 500 }}>{f.name}</td>
                      <td>
                        <span className="badge badge-gray" style={{ textTransform: 'capitalize' }}>{f.relation}</span>
                      </td>
                      <td>{f.age ?? '—'}</td>
                      <td>{f.blood_group || '—'}</td>
                      <td style={{ fontSize: '0.82rem', color: '#6b7280', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {f.medical_notes || '—'}
                      </td>
                      <td style={{ fontSize: '0.82rem', color: '#6b7280', whiteSpace: 'nowrap' }}>
                        {new Date(f.createdAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Expenses */}
      {tab === 'expenses' && (
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, padding: '1rem 1.25rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Receipt size={16} color="#000000" /> Expenses ({expenses.length})
            {expenses.length > 0 && (
              <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: '#6b7280', fontWeight: 400 }}>
                Total: <strong style={{ color: '#111' }}>{fmt(expenses.reduce((s, e) => s + (e.amount || 0), 0))}</strong>
              </span>
            )}
          </h3>
          {expenses.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af' }}>
              <Receipt size={32} style={{ marginBottom: '0.5rem', opacity: 0.4 }} />
              <p>No expenses found</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Amount</th>
                    <th>Category</th>
                    <th>Payment Mode</th>
                    <th>Description</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map(e => (
                    <tr key={e.expense_id}>
                      <td style={{ fontWeight: 600 }}>{fmt(e.amount)}</td>
                      <td>
                        <span className="badge badge-gray" style={{ textTransform: 'capitalize' }}>{e.category}</span>
                      </td>
                      <td style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{e.payment_mode}</td>
                      <td style={{ fontSize: '0.82rem', color: '#6b7280', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {e.description || '—'}
                      </td>
                      <td style={{ fontSize: '0.82rem', color: '#6b7280', whiteSpace: 'nowrap' }}>
                        {new Date(e.date).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Activity */}
      {tab === 'activity' && (
        <div className="card">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, padding: '1rem 1.25rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={16} color="#000000" /> Activity Log ({recentLogs.length})
          </h3>
          {recentLogs.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#9ca3af' }}>
              <Activity size={32} style={{ marginBottom: '0.5rem', opacity: 0.4 }} />
              <p>No activity recorded yet</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>Details</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.map(log => (
                    <tr key={log.log_id}>
                      <td>
                        <span style={{
                          display: 'inline-block', padding: '0.2rem 0.6rem', borderRadius: 99,
                          fontSize: '0.72rem', fontWeight: 600,
                          background: `${actionColor(log.action)}18`, color: actionColor(log.action),
                        }}>
                          {log.action}
                        </span>
                      </td>
                      <td><span className="badge badge-gray">{log.resource || '—'}</span></td>
                      <td style={{ fontSize: '0.85rem', color: '#6b7280' }}>{log.details || '—'}</td>
                      <td style={{ fontSize: '0.8rem', color: '#9ca3af', whiteSpace: 'nowrap' }}>
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Calendar size={16} color="#9ca3af" />
        <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
          Account created: <strong style={{ color: '#111' }}>
            {new Date(user.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </strong>
        </span>
      </div>
    </div>
  );
};

export default AdminUserDetail;
