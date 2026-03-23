import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { medicalRecordService } from '../services/api';
import MedicalRecordUpload from '../components/MedicalRecordUpload';
import {
  ArrowLeft, Plus, Building2, User, Calendar, FileText,
  DollarSign, Pill, Activity, ChevronDown, ChevronUp, ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_COLORS = { active: '#ef4444', recovered: '#10b981', chronic: '#f59e0b' };

// ── Single Visit Card (timeline entry) ───────────────────────────────────────
const VisitCard = ({ entry, index }) => {
  const [expanded, setExpanded] = useState(index === 0); // first entry open by default
  const { hospital, documents, expense } = entry;
  const medicines = hospital.linked_documents?.length
    ? documents.flatMap(d => d.extracted_data?.medicines || []).filter(Boolean)
    : [];
  const uniqueMeds = [...new Set(medicines)];

  return (
    <div style={{ display: 'flex', gap: '1rem' }}>
      {/* Timeline line */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'var(--bg-secondary)', border: '2px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1,
        }}>
          <Building2 size={16} color="var(--text-secondary)" />
        </div>
        <div style={{ width: 2, flex: 1, background: 'var(--border)', marginTop: 4 }} />
      </div>

      {/* Card */}
      <div className="card" style={{ flex: 1, marginBottom: '1rem', padding: '1.25rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', cursor: 'pointer' }}
          onClick={() => setExpanded(e => !e)}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.35rem' }}>
              {hospital.hospital_name}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {hospital.doctor_name && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <User size={12} /> {hospital.doctor_name}
                </span>
              )}
              {hospital.visit_date && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} /> {new Date(hospital.visit_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              )}
              {hospital.specialization && (
                <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>{hospital.specialization}</span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {expense && (
              <span style={{ fontWeight: 700, color: 'var(--warning)', fontSize: '0.9rem' }}>
                ₹{expense.amount.toLocaleString('en-IN')}
              </span>
            )}
            {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
          </div>
        </div>

        {/* Expanded content */}
        {expanded && (
          <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Medicines */}
            {uniqueMeds.length > 0 && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Pill size={12} /> Medicines
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {uniqueMeds.map((m, i) => (
                    <span key={i} className="badge badge-gray">{m}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {hospital.notes && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>Notes</div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>{hospital.notes}</p>
              </div>
            )}

            {/* Documents */}
            {documents.length > 0 && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <FileText size={12} /> Documents ({documents.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {documents.map(doc => (
                    <div key={doc.document_id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '0.5rem 0.75rem', background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={14} color="var(--text-secondary)" />
                        <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                          {doc.file_name || 'Document'}
                        </span>
                        <span className="badge badge-gray" style={{ fontSize: '0.68rem' }}>
                          {doc.document_type?.replace(/_/g, ' ')}
                        </span>
                        <span className={`badge ${doc.ocr_status === 'completed' ? 'badge-active' : 'badge-pending'}`} style={{ fontSize: '0.68rem' }}>
                          OCR: {doc.ocr_status}
                        </span>
                      </div>
                      <a href={doc.file_url} target="_blank" rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm btn-icon" title="View file">
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Expense */}
            {expense && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.6rem 0.875rem', background: 'rgba(245,158,11,0.06)',
                border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-sm)',
              }}>
                <DollarSign size={15} color="var(--warning)" />
                <span style={{ fontSize: '0.875rem' }}>
                  <strong>₹{expense.amount.toLocaleString('en-IN')}</strong>
                  <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>
                    {expense.category} · {expense.payment_mode}
                  </span>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const FolderDetailPage = () => {
  const { folder_id } = useParams();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);

  const loadTimeline = useCallback(async () => {
    setLoading(true);
    try {
      const res = await medicalRecordService.getFolderTimeline(folder_id);
      setData(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load folder');
    } finally {
      setLoading(false);
    }
  }, [folder_id]);

  useEffect(() => { loadTimeline(); }, [loadTimeline]);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
      <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading medical history...
    </div>
  );

  if (!data) return (
    <div style={{ padding: '2rem' }}>
      <Link to="/medical-folders" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
        <ArrowLeft size={16} /> Back to Folders
      </Link>
      <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Folder not found.</p>
    </div>
  );

  const { folder, timeline, summary } = data;
  const statusColor = STATUS_COLORS[folder.status] || '#9ca3af';

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/medical-folders" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, color: 'var(--text-secondary)', marginBottom: '0.75rem', display: 'inline-flex' }}>
          <ArrowLeft size={16} /> All Folders
        </Link>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: `${statusColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${statusColor}30`,
            }}>
              <Activity size={22} color={statusColor} />
            </div>
            <div>
              <h1 className="page-title" style={{ margin: 0 }}>{folder.disease_name}</h1>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem', alignItems: 'center' }}>
                <span style={{
                  display: 'inline-block', padding: '0.15rem 0.6rem', borderRadius: 99,
                  fontSize: '0.72rem', fontWeight: 600, background: `${statusColor}18`, color: statusColor,
                }}>
                  {folder.status}
                </span>
                {folder.description && (
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{folder.description}</span>
                )}
              </div>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
            <Plus size={16} /> {t('medicalFolders.addRecord')}
          </button>
        </div>
      </div>

      {/* Summary stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: t('medicalFolders.totalVisits'), value: summary.total_visits, icon: Building2, color: 'var(--info)' },
          { label: t('medicalFolders.totalDocuments'), value: summary.total_documents, icon: FileText, color: 'var(--success)' },
          { label: t('medicalFolders.totalSpent'), value: `₹${summary.total_spent.toLocaleString('en-IN')}`, icon: DollarSign, color: 'var(--warning)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <s.icon size={18} color={s.color} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      {timeline.length === 0 ? (
        <div className="empty-state" style={{ padding: '4rem' }}>
          <Building2 size={52} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
          <p style={{ marginBottom: '1rem' }}>No medical records yet. Add your first visit.</p>
          <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
            <Plus size={16} /> {t('medicalFolders.addRecord')}
          </button>
        </div>
      ) : (
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1.25rem' }}>
            {t('medicalFolders.timeline')}
          </div>
          {timeline.map((entry, i) => (
            <VisitCard key={entry.hospital.hospital_id} entry={entry} index={i} />
          ))}
          {/* End of timeline */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-secondary)', border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Plus size={14} color="var(--text-muted)" />
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => setUploadOpen(true)}>
              Add another visit
            </button>
          </div>
        </div>
      )}

      {uploadOpen && (
        <MedicalRecordUpload
          folderId={folder_id}
          onClose={() => setUploadOpen(false)}
          onSaved={loadTimeline}
        />
      )}
    </div>
  );
};

export default FolderDetailPage;
