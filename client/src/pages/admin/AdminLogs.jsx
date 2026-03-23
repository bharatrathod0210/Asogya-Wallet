import { useEffect, useState } from 'react';
import { adminService } from '../../services/api';
import { Activity, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ user_id: '', action: '', from: '', to: '' });
  const [page, setPage] = useState(1);
  const limit = 25;

  const loadLogs = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit };
      if (filters.user_id) params.user_id = filters.user_id;
      if (filters.action) params.action = filters.action;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      const res = await adminService.getLogs(params);
      setLogs(res.data.data.logs || []);
      setTotal(res.data.data.total || 0);
    } catch {
      toast.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLogs(page); }, [page]);

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
    loadLogs(1);
  };

  const actionColor = (action) => {
    if (action.startsWith('created')) return 'var(--success)';
    if (action.startsWith('deleted')) return '#000000';
    if (action.startsWith('restored')) return 'var(--info)';
    if (action.startsWith('updated')) return 'var(--warning)';
    return 'var(--text-secondary)';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={24} color="#000000" /> Activity Logs
          </h1>
          <p className="page-subtitle">Track all user actions in the system ({total} total)</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <form onSubmit={handleFilter} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label className="input-label">User ID</label>
            <input className="input" placeholder="user_..." value={filters.user_id}
              onChange={e => setFilters(p => ({ ...p, user_id: e.target.value }))} style={{ width: 200 }} />
          </div>
          <div>
            <label className="input-label">Action</label>
            <input className="input" placeholder="e.g. created_document" value={filters.action}
              onChange={e => setFilters(p => ({ ...p, action: e.target.value }))} style={{ width: 200 }} />
          </div>
          <div>
            <label className="input-label">From</label>
            <input className="input" type="date" value={filters.from}
              onChange={e => setFilters(p => ({ ...p, from: e.target.value }))} style={{ width: 150 }} />
          </div>
          <div>
            <label className="input-label">To</label>
            <input className="input" type="date" value={filters.to}
              onChange={e => setFilters(p => ({ ...p, to: e.target.value }))} style={{ width: 150 }} />
          </div>
          <button type="submit" className="btn btn-primary">
            <Filter size={15} /> Filter
          </button>
        </form>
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
                  <th>Log ID</th>
                  <th>User ID</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Details</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No logs found</td></tr>
                )}
                {logs.map(log => (
                  <tr key={log.log_id}>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.log_id}</td>
                    <td style={{ fontSize: '0.8rem' }}>{log.user_id}</td>
                    <td>
                      <span style={{
                        display: 'inline-block', padding: '0.2rem 0.6rem', borderRadius: 99,
                        fontSize: '0.72rem', fontWeight: 600, background: `${actionColor(log.action)}18`,
                        color: actionColor(log.action),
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

      {/* Pagination */}
      {total > limit && (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1.5rem' }}>
          <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
          <span style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Page {page} of {Math.ceil(total / limit)}
          </span>
          <button className="btn btn-outline btn-sm" disabled={page >= Math.ceil(total / limit)} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
};

export default AdminLogs;
