import { useEffect, useState } from 'react';
import { adminService } from '../../services/api';
import { ShieldCheck, Users, FileText, Building2, DollarSign, Pill, Shield, BookOpen, Phone, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ label, value, sub, icon: Icon, color, to }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <div className="card" style={{ cursor: 'pointer', transition: 'transform 0.15s', ':hover': { transform: 'translateY(-2px)' } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} color={color} />
        </div>
        <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{label}</span>
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 700 }}>{value ?? '—'}</div>
      {sub !== undefined && <div style={{ fontSize: '0.8rem', color: '#000000', marginTop: '0.25rem' }}>{sub} deleted</div>}
    </div>
  </Link>
);

const actionColor = (action = '') => {
  if (action.startsWith('created')) return 'var(--success)';
  if (action.startsWith('deleted')) return '#000000';
  if (action.startsWith('restored')) return 'var(--info)';
  if (action.startsWith('updated')) return 'var(--warning)';
  return 'var(--text-secondary)';
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats().then(r => {
      setStats(r.data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}><div className="spinner" /></div>;
  if (!stats) return null;

  const statCards = [
    { label: 'Total Users', value: stats.users?.active, sub: stats.users?.deleted, icon: Users, color: 'var(--info)', to: '/admin/users' },
    { label: 'Hospitals', value: stats.hospitals?.active, sub: stats.hospitals?.deleted, icon: Building2, color: 'var(--success)', to: '/admin/data/hospitals' },
    { label: 'Documents', value: stats.documents?.active, sub: stats.documents?.deleted, icon: FileText, color: 'var(--warning)', to: '/admin/data/documents' },
    { label: 'Expenses', value: stats.expenses?.total, icon: DollarSign, color: '#000000', to: '/admin/data/expenses' },
    { label: 'Family Members', value: stats.family?.total, icon: Users, color: '#a78bfa', to: '/admin/data/family' },
    { label: 'Reminders', value: stats.reminders?.total, icon: Pill, color: '#34d399', to: '/admin/data/reminders' },
    { label: 'Insurance', value: stats.insurance?.total, icon: Shield, color: '#60a5fa', to: '/admin/data/insurance' },
    { label: 'Govt Schemes', value: stats.schemes?.total, icon: BookOpen, color: '#f97316', to: '/admin/data/govt-schemes' },
    { label: 'Emergency Contacts', value: stats.contacts?.total, icon: Phone, color: '#ec4899', to: '/admin/data/emergency-contacts' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={24} color="#000000" /> Admin Dashboard
          </h1>
          <p className="page-subtitle">System management and oversight</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {statCards.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="#000000" /> Recent Activity
          </h2>
          <Link to="/admin/logs" className="btn btn-ghost btn-sm">View all logs</Link>
        </div>

        {!stats.recentLogs?.length ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <Activity size={36} />
            <p>No activity logs yet</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Details</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentLogs.map(log => (
                  <tr key={log.log_id}>
                    <td style={{ fontSize: '0.8rem' }}>{log.user_id}</td>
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
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{log.details || '—'}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
