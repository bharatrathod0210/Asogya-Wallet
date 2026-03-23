import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { diseaseService, medicalRecordService } from '../services/api';
import { Folder, Plus, FolderOpen, Activity, FileText, DollarSign, Trash2, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';

const STATUS_COLORS = { active: 'badge-deleted', recovered: 'badge-active', chronic: 'badge-pending' };

// ── Create/Edit Folder Modal ──────────────────────────────────────────────────
const FolderModal = ({ initial, onClose, onSaved }) => {
  const { t } = useTranslation();
  const [f, setF] = useState({
    disease_name: initial?.disease_name || '',
    description: initial?.description || '',
    diagnosed_date: initial?.diagnosed_date ? initial.diagnosed_date.slice(0, 10) : '',
    status: initial?.status || 'active',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (initial) {
        await diseaseService.update(initial.folder_id, f);
        toast.success('Folder updated');
      } else {
        await diseaseService.create(f);
        toast.success('Folder created');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <h2 className="modal-title">{initial ? 'Edit Folder' : 'Create Medical Folder'}</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">{t('medicalFolders.diseaseName')} *</label>
            <input className="input" placeholder="e.g. Diabetes, Heart Problem, General Checkup"
              value={f.disease_name} onChange={e => setF(p => ({ ...p, disease_name: e.target.value }))} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">{t('medicalFolders.diagnosedDate')}</label>
              <input className="input" type="date" value={f.diagnosed_date}
                onChange={e => setF(p => ({ ...p, diagnosed_date: e.target.value }))} />
            </div>
            <div className="input-group">
              <label className="input-label">{t('medicalFolders.status')}</label>
              <select className="input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value }))}>
                <option value="active">{t('medicalFolders.active')}</option>
                <option value="recovered">{t('medicalFolders.recovered')}</option>
                <option value="chronic">{t('medicalFolders.chronic')}</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">{t('common.description')} ({t('common.cancel') === 'Cancel' ? 'optional' : ''})</label>
            <textarea className="input" rows={2} value={f.description}
              onChange={e => setF(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <div className="spinner" style={{ width: 16, height: 16 }} /> : t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Folder Card ───────────────────────────────────────────────────────────────
const FolderCard = ({ folder, onOpen, onEdit, onDelete, t }) => (
  <div className="card" style={{ cursor: 'pointer', transition: 'all 0.15s', position: 'relative' }}
    onClick={() => onOpen(folder.folder_id)}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Folder size={22} color="var(--text-primary)" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>{folder.disease_name}</div>
          <span className={`badge ${STATUS_COLORS[folder.status] || 'badge-gray'}`} style={{ marginTop: 2 }}>
            {folder.status}
          </span>
        </div>
      </div>
      {/* Action buttons — stop propagation so card click doesn't fire */}
      <div style={{ display: 'flex', gap: '0.25rem' }} onClick={e => e.stopPropagation()}>
        <button className="btn btn-ghost btn-sm btn-icon" title="Edit" onClick={() => onEdit(folder)}>
          <Pencil size={14} />
        </button>
        <button className="btn btn-ghost btn-sm btn-icon" title="Delete" onClick={() => onDelete(folder.folder_id)}
          style={{ color: '#000000' }}>
          <Trash2 size={14} />
        </button>
      </div>
    </div>

    {folder.description && (
      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
        {folder.description.slice(0, 80)}{folder.description.length > 80 ? '…' : ''}
      </p>
    )}

    <div style={{ display: 'flex', gap: '1.25rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <Activity size={13} /> {folder.visits ?? 0} {t('medicalFolders.visits')}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <FileText size={13} /> {folder.docs ?? 0} {t('medicalFolders.docs')}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <DollarSign size={13} /> ₹{(folder.total_spent ?? 0).toLocaleString('en-IN')}
      </div>
    </div>

    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, borderRadius: '0 0 10px 10px',
      background: folder.status === 'active' ? '#000000' : folder.status === 'recovered' ? 'var(--success)' : 'var(--warning)',
    }} />
  </div>
);

// ── Main Page ─────────────────────────────────────────────────────────────────
const MedicalFoldersPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const loadFolders = useCallback(async () => {
    setLoading(true);
    try {
      const [activeRes, summaryRes] = await Promise.all([
        diseaseService.getAll(),
        medicalRecordService.getFoldersSummary(),
      ]);
      const summaryMap = {};
      (summaryRes.data.data || []).forEach(s => { summaryMap[s.folder_id] = s; });
      const enriched = (activeRes.data.data || []).map(f => ({
        ...f,
        visits: summaryMap[f.folder_id]?.visits ?? 0,
        docs: summaryMap[f.folder_id]?.docs ?? 0,
        total_spent: summaryMap[f.folder_id]?.total_spent ?? 0,
      }));
      setFolders(enriched);
    } catch { toast.error('Failed to load folders'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadFolders(); }, [loadFolders]);

  const handleDelete = async (id) => { setConfirmId(id); };
  const doDelete = async () => {
    try { await diseaseService.delete(confirmId); toast.success('Folder deleted'); loadFolders(); }
    catch { toast.error('Delete failed'); }
    finally { setConfirmId(null); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FolderOpen size={24} /> {t('medicalFolders.title')}
          </h1>
          <p className="page-subtitle">{t('medicalFolders.subtitle')}</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
          <Plus size={16} /> {t('medicalFolders.newFolder')}
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }} /> {t('common.loading')}
        </div>
      ) : folders.length === 0 ? (
        <div className="empty-state" style={{ padding: '4rem' }}>
          <Folder size={56} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
          <p style={{ marginBottom: '1rem' }}>{t('medicalFolders.noFolders')}</p>
          <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>
            <Plus size={16} /> {t('medicalFolders.createFirst')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {folders.map(f => (
            <FolderCard key={f.folder_id} folder={f} t={t}
              onOpen={(id) => navigate(`/medical-folders/${id}`)}
              onEdit={(folder) => { setEditing(folder); setModalOpen(true); }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <FolderModal
          initial={editing}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSaved={loadFolders}
        />
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete Folder"
        message="This folder and its data will be deleted."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default MedicalFoldersPage;
