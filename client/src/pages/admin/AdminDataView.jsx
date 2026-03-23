import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api';
import {
  Filter, Trash2, RotateCcw, Eye,
  FolderOpen, Building2, FileText, DollarSign,
  Users, Pill, Shield, BookOpen, Phone,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog';

// Icon components per resource
const RESOURCE_ICONS = {
  folders: FolderOpen,
  hospitals: Building2,
  documents: FileText,
  expenses: DollarSign,
  family: Users,
  reminders: Pill,
  insurance: Shield,
  'govt-schemes': BookOpen,
  'emergency-contacts': Phone,
};

// Column configs per resource
const RESOURCE_CONFIG = {
  folders: {
    columns: [
      { key: 'folder_id', label: 'ID', muted: true },
      { key: 'disease_name', label: 'Disease / Condition', bold: true },
      { key: 'status', label: 'Status', badge: true },
      { key: 'diagnosed_date', label: 'Diagnosed', date: true },
      { key: 'user_id', label: 'User ID', muted: true },
      { key: 'createdAt', label: 'Created', date: true },
    ],
    idField: 'folder_id',
  },
  hospitals: {
    columns: [
      { key: 'hospital_id', label: 'ID', muted: true },
      { key: 'hospital_name', label: 'Hospital Name', bold: true },
      { key: 'doctor_name', label: 'Doctor' },
      { key: 'specialization', label: 'Specialization' },
      { key: 'user_id', label: 'User ID', muted: true },
      { key: 'createdAt', label: 'Date', date: true },
    ],
    idField: 'hospital_id',
  },
  documents: {
    columns: [
      { key: 'document_id', label: 'ID', muted: true },
      { key: 'file_name', label: 'File Name', bold: true },
      { key: 'document_type', label: 'Type', badge: true },
      { key: 'ocr_status', label: 'OCR Status', badge: true },
      { key: 'user_id', label: 'User ID', muted: true },
      { key: 'createdAt', label: 'Date', date: true },
    ],
    idField: 'document_id',
  },
  expenses: {
    columns: [
      { key: 'expense_id', label: 'ID', muted: true },
      { key: 'category', label: 'Category', bold: true },
      { key: 'amount', label: 'Amount (₹)', currency: true },
      { key: 'payment_mode', label: 'Payment Mode' },
      { key: 'user_id', label: 'User ID', muted: true },
      { key: 'createdAt', label: 'Date', date: true },
    ],
    idField: 'expense_id',
  },
  family: {
    columns: [
      { key: 'family_member_id', label: 'ID', muted: true },
      { key: 'name', label: 'Name', bold: true },
      { key: 'relation', label: 'Relation', badge: true },
      { key: 'age', label: 'Age' },
      { key: 'blood_group', label: 'Blood Group' },
      { key: 'user_id', label: 'User ID', muted: true },
    ],
    idField: 'family_member_id',
  },
  reminders: {
    columns: [
      { key: 'reminder_id', label: 'ID', muted: true },
      { key: 'medicine_name', label: 'Medicine', bold: true },
      { key: 'dosage', label: 'Dosage' },
      { key: 'frequency', label: 'Frequency', badge: true },
      { key: 'user_id', label: 'User ID', muted: true },
      { key: 'createdAt', label: 'Date', date: true },
    ],
    idField: 'reminder_id',
  },
  insurance: {
    columns: [
      { key: 'insurance_id', label: 'ID', muted: true },
      { key: 'provider', label: 'Provider', bold: true },
      { key: 'policy_number', label: 'Policy No.' },
      { key: 'policy_type', label: 'Type', badge: true },
      { key: 'coverage_amount', label: 'Coverage (₹)', currency: true },
      { key: 'user_id', label: 'User ID', muted: true },
    ],
    idField: 'insurance_id',
  },
  'govt-schemes': {
    columns: [
      { key: 'scheme_id', label: 'ID', muted: true },
      { key: 'scheme_name', label: 'Scheme Name', bold: true },
      { key: 'issuing_authority', label: 'Authority' },
      { key: 'status', label: 'Status', badge: true },
      { key: 'user_id', label: 'User ID', muted: true },
      { key: 'createdAt', label: 'Date', date: true },
    ],
    idField: 'scheme_id',
  },
  'emergency-contacts': {
    columns: [
      { key: 'contact_id', label: 'ID', muted: true },
      { key: 'name', label: 'Name', bold: true },
      { key: 'relation', label: 'Relation', badge: true },
      { key: 'phone', label: 'Phone' },
      { key: 'is_primary', label: 'Primary', bool: true },
      { key: 'user_id', label: 'User ID', muted: true },
    ],
    idField: 'contact_id',
  },
};

const CellValue = ({ col, value }) => {
  if (value === undefined || value === null || value === '') return <span style={{ color: 'var(--text-muted)' }}>—</span>;
  if (col.date) return <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(value).toLocaleDateString()}</span>;
  if (col.currency) return <span>₹{Number(value).toLocaleString('en-IN')}</span>;
  if (col.bool) return <span className={`badge ${value ? 'badge-active' : 'badge-gray'}`}>{value ? 'Yes' : 'No'}</span>;
  if (col.badge) return <span className="badge badge-gray">{String(value).replace(/_/g, ' ')}</span>;
  if (col.muted) return <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{value}</span>;
  if (col.bold) return <span style={{ fontWeight: 500 }}>{value}</span>;
  return <span>{value}</span>;
};

const AdminDataView = ({ resource, title }) => {
  const config = RESOURCE_CONFIG[resource] || {};
  const columns = config.columns || [];
  const idField = config.idField || '_id';
  const navigate = useNavigate();
  const TitleIcon = RESOURCE_ICONS[resource];

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userIdFilter, setUserIdFilter] = useState('');
  const [deletedFilter, setDeletedFilter] = useState('false');
  const [confirmId, setConfirmId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (userIdFilter) params.user_id = userIdFilter;
      if (deletedFilter === 'true') params.deleted = 'true';
      const res = await adminService.getDataView(resource, params);
      setData(res.data.data || []);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [resource]);

  const handleFilter = (e) => {
    e.preventDefault();
    loadData();
  };

  const handleDelete = async (id) => { setConfirmId(id); };
  const doDelete = async () => {
    try {
      await adminService.deleteRecord(resource, confirmId);
      toast.success('Deleted');
      loadData();
    } catch { toast.error('Delete failed'); }
    finally { setConfirmId(null); }
  };

  const handleRestore = async (id) => {
    try {
      await adminService.restoreRecord(resource, id);
      toast.success('Restored');
      loadData();
    } catch { toast.error('Restore failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {TitleIcon && <TitleIcon size={22} />} {title}
          </h1>
          <p className="page-subtitle">Admin view — all users' data</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <form onSubmit={handleFilter} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <label className="input-label">User ID Filter</label>
            <input type="text" className="input" placeholder="Exact User ID..."
              value={userIdFilter} onChange={e => setUserIdFilter(e.target.value)} style={{ width: 250 }} />
          </div>
          <div>
            <label className="input-label">Status</label>
            <select className="input" value={deletedFilter} onChange={e => setDeletedFilter(e.target.value)} style={{ width: 150 }}>
              <option value="false">Active</option>
              <option value="true">Deleted</option>
            </select>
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
                  {columns.map(c => <th key={c.key}>{c.label}</th>)}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr><td colSpan={columns.length + 1} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No records found</td></tr>
                )}
                {data.map(item => (
                  <tr key={item[idField] || item._id}>
                    {columns.map(col => (
                      <td key={col.key}>
                        <CellValue col={col} value={item[col.key]} />
                      </td>
                    ))}
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {resource === 'folders' && (
                          <button className="btn btn-ghost btn-sm btn-icon" title="View detail"
                            onClick={() => navigate(`/admin/data/folders/${item[idField]}`)}>
                            <Eye size={13} />
                          </button>
                        )}
                        {deletedFilter === 'false' ? (
                          <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(item[idField])}>
                            <Trash2 size={13} />
                          </button>
                        ) : (
                          <button className="btn btn-success btn-sm" onClick={() => handleRestore(item[idField])}>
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
        title="Delete Record"
        message="This record will be soft-deleted and can be restored from Trash."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default AdminDataView;
