import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { familyService, hospitalService, documentService, expenseService, reminderService, medicalRecordService } from '../services/api';
import { Users, Building2, FileText, DollarSign, Pill, FolderOpen, Hand } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ label, value, icon: Icon, color, to }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <div className="stat-card">
      <div className="stat-icon" style={{ background: `${color}18` }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div className="stat-value">{value ?? '—'}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  </Link>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [fam, hosp, docs, exp, rem, folders] = await Promise.allSettled([
          familyService.getAll(),
          hospitalService.getAll(),
          documentService.getAll(),
          expenseService.getAll(),
          reminderService.getAll(),
          medicalRecordService.getFoldersSummary(),
        ]);

        const expData = exp.value?.data?.data || [];
        setStats({
          family: fam.value?.data?.data?.length ?? 0,
          hospitals: hosp.value?.data?.data?.length ?? 0,
          documents: docs.value?.data?.data?.length ?? 0,
          expenses: expData.reduce((s, e) => s + (e.amount || 0), 0),
          folders: folders.value?.data?.data?.length ?? 0,
        });
        setReminders(rem.value?.data?.data?.slice(0, 5) ?? []);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Good morning, {user?.name?.split(' ')[0]} <Hand size={22} />
          </h1>
          <p className="page-subtitle">Here's your health wallet overview</p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Medical Folders" value={stats.folders} icon={FolderOpen} color="#8b5cf6" to="/medical-folders" />
        <StatCard label="Family Members" value={stats.family} icon={Users} color="#a78bfa" to="/family" />
        <StatCard label="Hospital Visits" value={stats.hospitals} icon={Building2} color="#60a5fa" to="/hospitals" />
        <StatCard label="Documents" value={stats.documents} icon={FileText} color="#34d399" to="/documents" />
        <StatCard label="Total Spent (₹)" value={stats.expenses?.toLocaleString('en-IN')} icon={DollarSign} color="#f59e0b" to="/expenses" />
      </div>

      {/* Reminders */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Pill size={18} />
            Active Reminders
          </h2>
          <Link to="/reminders" className="btn btn-ghost btn-sm">View all</Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto 0.5rem' }} />
            Loading...
          </div>
        ) : reminders.length === 0 ? (
          <div className="empty-state">
            <Pill size={40} />
            <p>No active medicine reminders</p>
            <Link to="/reminders" className="btn btn-outline btn-sm" style={{ marginTop: '0.75rem' }}>Add reminder</Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Schedule</th>
                </tr>
              </thead>
              <tbody>
                {reminders.map(r => (
                  <tr key={r.reminder_id}>
                    <td style={{ fontWeight: 500 }}>{r.medicine_name}</td>
                    <td>{r.dosage}</td>
                    <td><span className="badge badge-info">{r.frequency?.replace('_', ' ')}</span></td>
                    <td>{r.time_schedule?.join(', ') || '—'}</td>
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

export default Dashboard;
