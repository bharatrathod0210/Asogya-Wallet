import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api';
import {
  ArrowLeft, FolderOpen, User, Calendar, FileText,
  Building2, DollarSign, Pill, ExternalLink, Download,
} from 'lucide-react';
import toast from 'react-hot-toast';

const Badge = ({ text, color = 'gray' }) => {
  const colors = {
    active: { bg: '#dcfce7', color: '#166534' },
    recovered: { bg: '#dbeafe', color: '#1e40af' },
    chronic: { bg: '#fef9c3', color: '#854d0e' },
    gray: { bg: '#f3f4f6', color: '#374151' },
  };
  const s = colors[color] || colors.gray;
  return (
    <span style={{
      background: s.bg, color: s.color,
      padding: '0.2rem 0.6rem', borderRadius: 20,
      fontSize: '0.75rem', fontWeight: 600,
    }}>
      {text}
    </span>
  );
};

const AdminFolderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeVisit, setActiveVisit] = useState(null);

  useEffect(() => {
    adminService.getFolderDetail(id)
      .then(res => {
        setData(res.data.data);
        if (res.data.data.timeline?.length > 0) setActiveVisit(0);
      })
      .catch(() => toast.error('Failed to load folder'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
      <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading folder...
    </div>
  );

  if (!data) return (
    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Folder not found.</div>
  );

  const { folder, user, timeline, unlinkedDocs, summary } = data;

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FolderOpen size={22} /> {folder.disease_name}
            </h1>
            <p className="page-subtitle">
              Admin view — full folder timeline
            </p>
          </div>
        </div>
      </div>

      {/* Top info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Patient</div>
          <div style={{ fontWeight: 600 }}>{user?.name || '—'}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user?.email}</div>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Status</div>
          <Badge text={folder.status} color={folder.status} />
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Diagnosed</div>
          <div style={{ fontWeight: 600 }}>
            {folder.diagnosed_date ? new Date(folder.diagnosed_date).toLocaleDateString('en-IN') : '—'}
          </div>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Total Visits</div>
          <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{summary.total_visits}</div>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Documents</div>
          <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{summary.total_documents}</div>
        </div>
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Total Spent</div>
          <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>₹{summary.total_spent.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Description */}
      {folder.description && (
        <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Description</div>
          <div style={{ fontSize: '0.9rem' }}>{folder.description}</div>
        </div>
      )}

      {/* Timeline */}
      {timeline.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No visits recorded in this folder yet.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* Visit list */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '0.85rem' }}>
              Visits ({timeline.length})
            </div>
            {timeline.map((entry, i) => (
              <div key={entry.hospital.hospital_id}
                onClick={() => setActiveVisit(i)}
                style={{
                  padding: '0.75rem 1rem', cursor: 'pointer', borderBottom: '1px solid var(--border)',
                  background: activeVisit === i ? 'var(--bg-secondary)' : 'transparent',
                  borderLeft: activeVisit === i ? '3px solid #000' : '3px solid transparent',
                }}>
                <div style={{ fontWeight: 500, fontSize: '0.85rem', marginBottom: '0.2rem' }}>
                  {entry.hospital.hospital_name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {entry.hospital.visit_date
                    ? new Date(entry.hospital.visit_date).toLocaleDateString('en-IN')
                    : '—'}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.3rem' }}>
                  {entry.documents.length > 0 && (
                    <span style={{ fontSize: '0.7rem', background: '#f3f4f6', padding: '0.1rem 0.4rem', borderRadius: 10 }}>
                      {entry.documents.length} doc{entry.documents.length > 1 ? 's' : ''}
                    </span>
                  )}
                  {entry.expense && (
                    <span style={{ fontSize: '0.7rem', background: '#fef9c3', padding: '0.1rem 0.4rem', borderRadius: 10 }}>
                      ₹{Number(entry.expense.amount).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Visit detail */}
          {activeVisit !== null && timeline[activeVisit] && (
            <VisitDetail entry={timeline[activeVisit]} />
          )}
        </div>
      )}

      {/* Unlinked docs */}
      {unlinkedDocs?.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem', padding: 0 }}>
          <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: '0.85rem' }}>
            Other Documents ({unlinkedDocs.length})
          </div>
          <DocList docs={unlinkedDocs} />
        </div>
      )}
    </div>
  );
};

const VisitDetail = ({ entry }) => {
  const { hospital, documents, expense } = entry;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Hospital info */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '1rem' }}>
          <Building2 size={16} /> Hospital Visit
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <InfoRow label="Hospital" value={hospital.hospital_name} />
          <InfoRow label="Doctor" value={hospital.doctor_name} />
          <InfoRow label="Visit Date" value={hospital.visit_date ? new Date(hospital.visit_date).toLocaleDateString('en-IN') : '—'} />
          <InfoRow label="Specialization" value={hospital.specialization} />
        </div>
        {hospital.notes && (
          <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: 8, fontSize: '0.85rem' }}>
            <span style={{ fontWeight: 500 }}>Notes: </span>{hospital.notes}
          </div>
        )}
      </div>

      {/* Expense */}
      {expense && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '1rem' }}>
            <DollarSign size={16} /> Expense
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
            <InfoRow label="Amount" value={`₹${Number(expense.amount).toLocaleString('en-IN')}`} />
            <InfoRow label="Category" value={expense.category} />
            <InfoRow label="Payment Mode" value={expense.payment_mode} />
          </div>
          {expense.description && <InfoRow label="Description" value={expense.description} />}
        </div>
      )}

      {/* Documents */}
      {documents.length > 0 && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '1rem' }}>
            <FileText size={16} /> Documents ({documents.length})
          </div>
          <DocList docs={documents} />
        </div>
      )}

      {/* Medicines from extracted data */}
      {documents.some(d => d.extracted_data?.medicines?.length > 0) && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, marginBottom: '0.75rem' }}>
            <Pill size={16} /> Medicines
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {documents.flatMap(d => d.extracted_data?.medicines || []).map((m, i) => (
              <span key={i} style={{
                background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0',
                padding: '0.25rem 0.75rem', borderRadius: 20, fontSize: '0.8rem',
              }}>{m}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const DocList = ({ docs }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
    {docs.map(doc => (
      <div key={doc.document_id} style={{
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        padding: '0.6rem 0.75rem', background: 'var(--bg-secondary)',
        borderRadius: 8, border: '1px solid var(--border)',
      }}>
        <FileText size={15} color="var(--text-muted)" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 500, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {doc.file_name || 'Unnamed file'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {doc.document_type?.replace(/_/g, ' ')} · {doc.file_size ? `${(doc.file_size / 1024).toFixed(0)} KB` : ''}
          </div>
        </div>
        {doc.is_deleted && (
          <span style={{ fontSize: '0.7rem', background: '#fee2e2', color: '#000000', padding: '0.15rem 0.5rem', borderRadius: 10 }}>deleted</span>
        )}
        {doc.file_url && (
          <a href={doc.file_url} target="_blank" rel="noreferrer"
            className="btn btn-ghost btn-sm btn-icon" title="Open file">
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    ))}
  </div>
);

const InfoRow = ({ label, value }) => (
  <div>
    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>{label}</div>
    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{value || '—'}</div>
  </div>
);

export default AdminFolderDetail;
