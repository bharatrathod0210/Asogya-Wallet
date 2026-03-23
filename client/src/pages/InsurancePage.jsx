import { useState, useEffect, useRef, useCallback } from 'react';
import { insuranceService } from '../services/api';
import {
  Shield, Plus, Pencil, Trash2, Upload, FileText,
  X, ExternalLink, ChevronDown, ChevronUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/ConfirmDialog';

const TYPES = ['health', 'life', 'accident', 'critical_illness', 'other'];
const FREQS = ['monthly', 'quarterly', 'annually'];

// ── Provider Autocomplete ─────────────────────────────────────────────────────
const ProviderAutocomplete = ({ value, onChange }) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Sync if parent resets value (e.g. edit modal opens)
  useEffect(() => { setQuery(value || ''); }, [value]);

  const fetch = useCallback(async (q) => {
    setLoading(true);
    try {
      const res = await insuranceService.searchProviders(q);
      setSuggestions(res.data.data || []);
      setOpen(true);
    } catch { setSuggestions([]); }
    finally { setLoading(false); }
  }, []);

  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetch(val), 250);
  };

  const handleFocus = () => fetch(query);

  const handleSelect = (name) => {
    setQuery(name);
    onChange(name);
    setOpen(false);
  };

  const exactMatch = suggestions.some(s => s.toLowerCase() === query.trim().toLowerCase());

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <input
        className="input"
        placeholder="e.g. LIC of India"
        value={query}
        onChange={handleInput}
        onFocus={handleFocus}
        autoComplete="off"
        required
      />
      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 200,
          background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8,
          boxShadow: '0 4px 16px rgba(0,0,0,0.10)', marginTop: 2,
          maxHeight: 220, overflowY: 'auto',
        }}>
          {loading && (
            <div style={{ padding: '0.6rem 1rem', fontSize: '0.82rem', color: '#9ca3af' }}>Searching...</div>
          )}
          {!loading && query.trim() && !exactMatch && (
            <div
              onMouseDown={() => handleSelect(query.trim())}
              style={{ padding: '0.65rem 1rem', fontSize: '0.85rem', cursor: 'pointer', color: '#374151', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #f3f4f6' }}>
              <Plus size={13} color="#dc2626" />
              Add "<strong>{query.trim()}</strong>"
            </div>
          )}
          {!loading && suggestions.map((name) => (
            <div key={name}
              onMouseDown={() => handleSelect(name)}
              onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              style={{ padding: '0.65rem 1rem', fontSize: '0.875rem', cursor: 'pointer', color: '#111' }}>
              {name}
            </div>
          ))}
          {!loading && suggestions.length === 0 && !query.trim() && (
            <div style={{ padding: '0.6rem 1rem', fontSize: '0.82rem', color: '#9ca3af' }}>No providers found</div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Insurance Form ────────────────────────────────────────────────────────────
const InsuranceForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    provider: initial?.provider || '',
    policy_number: initial?.policy_number || '',
    policy_type: initial?.policy_type || 'health',
    coverage_amount: initial?.coverage_amount || '',
    premium_amount: initial?.premium_amount || '',
    premium_frequency: initial?.premium_frequency || 'annually',
    start_date: initial?.start_date ? initial.start_date.slice(0, 10) : '',
    expiry_date: initial?.expiry_date ? initial.expiry_date.slice(0, 10) : '',
    notes: initial?.notes || '',
  });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Provider *</label>
          <ProviderAutocomplete value={f.provider} onChange={v => set('provider', v)} />
        </div>
        <div className="input-group">
          <label className="input-label">Policy Number *</label>
          <input className="input" value={f.policy_number} onChange={e => set('policy_number', e.target.value)} required />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Policy Type</label>
          <select className="input" value={f.policy_type} onChange={e => set('policy_type', e.target.value)}>
            {TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div className="input-group">
          <label className="input-label">Premium Frequency</label>
          <select className="input" value={f.premium_frequency} onChange={e => set('premium_frequency', e.target.value)}>
            {FREQS.map(fr => <option key={fr} value={fr}>{fr}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Coverage (₹)</label>
          <input className="input" type="number" value={f.coverage_amount} onChange={e => set('coverage_amount', e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Premium (₹)</label>
          <input className="input" type="number" value={f.premium_amount} onChange={e => set('premium_amount', e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Start Date</label>
          <input className="input" type="date" value={f.start_date} onChange={e => set('start_date', e.target.value)} />
        </div>
        <div className="input-group">
          <label className="input-label">Expiry Date</label>
          <input className="input" type="date" value={f.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
        </div>
      </div>
      <div className="input-group">
        <label className="input-label">Notes</label>
        <textarea className="input" rows={2} value={f.notes} onChange={e => set('notes', e.target.value)} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}
        </button>
      </div>
    </form>
  );
};

// ── Document section per insurance card ──────────────────────────────────────
const InsuranceDocs = ({ insurance, onUpdated }) => {
  const fileRef = useRef();
  const [uploading, setUploading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [confirmIdx, setConfirmIdx] = useState(null);
  const docs = insurance.documents || [];

  const handleUpload = async (file) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Max 10MB'); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await insuranceService.uploadDoc(insurance.insurance_id, fd);
      toast.success('Document uploaded');
      onUpdated(res.data.data);
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      fileRef.current.value = '';
    }
  };

  const handleDelete = async (idx) => { setConfirmIdx(idx); };
  const doDeleteDoc = async () => {
    try {
      const res = await insuranceService.deleteDoc(insurance.insurance_id, confirmIdx);
      toast.success('Removed');
      onUpdated(res.data.data);
    } catch {
      toast.error('Failed to remove');
    } finally {
      setConfirmIdx(null);
    }
  };

  return (
    <div style={{ borderTop: '1px solid var(--border)', marginTop: '0.75rem', paddingTop: '0.75rem' }}>
      <button
        type="button"
        onClick={() => setExpanded(e => !e)}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.4rem',
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', padding: 0,
        }}>
        <FileText size={14} />
        Documents ({docs.length})
        {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {expanded && (
        <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {docs.length === 0 && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.5rem 0' }}>
              No documents yet.
            </div>
          )}
          {docs.map((doc, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '0.6rem',
              padding: '0.5rem 0.75rem', background: 'var(--bg-secondary)',
              borderRadius: 8, border: '1px solid var(--border)',
            }}>
              <FileText size={14} color="var(--text-muted)" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {doc.file_name}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {doc.file_size ? `${(doc.file_size / 1024).toFixed(0)} KB` : ''} ·{' '}
                  {new Date(doc.uploaded_at).toLocaleDateString('en-IN')}
                </div>
              </div>
              <a href={doc.file_url} target="_blank" rel="noreferrer"
                className="btn btn-ghost btn-sm btn-icon" title="Open">
                <ExternalLink size={13} />
              </a>
              <button className="btn btn-ghost btn-sm btn-icon" title="Remove"
                onClick={() => handleDelete(i)}>
                <X size={13} />
              </button>
            </div>
          ))}

          {/* Upload button */}
          <input ref={fileRef} type="file" style={{ display: 'none' }}
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
            onChange={e => handleUpload(e.target.files[0])} />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ alignSelf: 'flex-start', gap: '0.4rem', marginTop: '0.25rem' }}
            disabled={uploading}
            onClick={() => fileRef.current?.click()}>
            {uploading
              ? <><div className="spinner" style={{ width: 13, height: 13 }} /> Uploading...</>
              : <><Upload size={13} /> Add Document</>}
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmIdx !== null}
        title="Remove Document"
        message="This document will be removed from the policy."
        confirmLabel="Remove"
        danger
        onConfirm={doDeleteDoc}
        onCancel={() => setConfirmIdx(null)}
      />
    </div>
  );
};

// ── Insurance Card ────────────────────────────────────────────────────────────
const InsuranceCard = ({ item, onEdit, onDelete, onUpdated }) => {
  const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>{item.provider}</span>
            <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
              {item.policy_type?.replace('_', ' ')}
            </span>
            {isExpired && (
              <span style={{ fontSize: '0.7rem', background: '#fee2e2', color: '#991b1b', padding: '0.15rem 0.5rem', borderRadius: 10 }}>
                Expired
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            Policy: {item.policy_number}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.5rem' }}>
            {item.coverage_amount && (
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Coverage</div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>₹{Number(item.coverage_amount).toLocaleString('en-IN')}</div>
              </div>
            )}
            {item.premium_amount && (
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Premium</div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                  ₹{Number(item.premium_amount).toLocaleString('en-IN')} / {item.premium_frequency}
                </div>
              </div>
            )}
            {item.start_date && (
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Start</div>
                <div style={{ fontSize: '0.875rem' }}>{new Date(item.start_date).toLocaleDateString('en-IN')}</div>
              </div>
            )}
            {item.expiry_date && (
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Expiry</div>
                <div style={{ fontSize: '0.875rem', color: isExpired ? '#dc2626' : 'inherit' }}>
                  {new Date(item.expiry_date).toLocaleDateString('en-IN')}
                </div>
              </div>
            )}
          </div>
          {item.notes && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.notes}</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => onEdit(item)}>
            <Pencil size={14} />
          </button>
          <button className="btn btn-danger btn-sm btn-icon" onClick={() => onDelete(item.insurance_id)}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <InsuranceDocs insurance={item} onUpdated={onUpdated} />
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const InsurancePage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  const load = () => {
    insuranceService.getAll()
      .then(r => setItems(r.data.data || []))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (modal === 'add') {
        await insuranceService.create(data);
        toast.success('Insurance added');
      } else {
        await insuranceService.update(modal.insurance_id, data);
        toast.success('Updated');
      }
      setModal(null);
      load();
    } catch {
      toast.error('Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => { setConfirmId(id); };
  const doDelete = async () => {
    try {
      await insuranceService.delete(confirmId);
      toast.success('Deleted');
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setConfirmId(null);
    }
  };

  // Update a single item in state after doc upload/delete (no full reload)
  const handleDocUpdated = (updated) => {
    setItems(prev => prev.map(i => i.insurance_id === updated.insurance_id ? updated : i));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={22} /> Insurance Vault
          </h1>
          <p className="page-subtitle">Manage your insurance policies and documents</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>
          <Plus size={16} /> Add Insurance
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }} /> Loading...
        </div>
      ) : items.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Shield size={40} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
          <div>No insurance policies yet.</div>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setModal('add')}>
            <Plus size={15} /> Add your first policy
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.map(item => (
            <InsuranceCard
              key={item.insurance_id}
              item={item}
              onEdit={setModal}
              onDelete={handleDelete}
              onUpdated={handleDocUpdated}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="modal-box" style={{ maxWidth: 560 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
              <h2 style={{ fontWeight: 700, fontSize: '1.05rem', margin: 0 }}>
                {modal === 'add' ? 'Add Insurance' : 'Edit Insurance'}
              </h2>
              <button className="btn btn-ghost btn-sm btn-icon" onClick={() => setModal(null)}>
                <X size={16} />
              </button>
            </div>
            <InsuranceForm
              initial={modal !== 'add' ? modal : null}
              onSubmit={handleSubmit}
              onCancel={() => setModal(null)}
              submitting={submitting}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete Insurance Policy"
        message="This insurance policy will be deleted."
        confirmLabel="Delete"
        danger
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
};

export default InsurancePage;
