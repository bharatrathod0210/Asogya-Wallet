import { useState, useRef, useEffect, useCallback } from 'react';
import { medicalRecordService } from '../services/api';
import { hospitalService } from '../services/api';
import { X, Plus, Trash2, DollarSign, FileText, Upload, CheckCircle, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const DOC_TYPES = ['prescription', 'lab_report', 'scan', 'discharge_summary', 'bill', 'other'];
const CATEGORIES = ['consultation', 'medicine', 'test', 'surgery', 'insurance', 'other'];
const MODES = ['cash', 'card', 'upi', 'insurance', 'other'];

// ── Hospital Autocomplete ─────────────────────────────────────────────────────
const HospitalAutocomplete = ({ value, onChange }) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchSuggestions = useCallback(async (q) => {
    setLoading(true);
    try {
      // Run both in parallel — saved hospitals + OSM proxy
      const [savedRes, osmRes] = await Promise.allSettled([
        hospitalService.search(q),
        q.trim().length >= 2 ? hospitalService.osmSearch(q) : Promise.resolve({ data: { data: [] } }),
      ]);

      const saved = savedRes.status === 'fulfilled' ? (savedRes.value.data.data || []) : [];
      const osm   = osmRes.status === 'fulfilled'   ? (osmRes.value.data.data || [])   : [];

      // Merge: saved first, then OSM — deduplicated case-insensitively
      const seen = new Set(saved.map(s => s.toLowerCase()));
      const merged = [...saved];
      for (const name of osm) {
        if (!seen.has(name.toLowerCase())) {
          seen.add(name.toLowerCase());
          merged.push(name);
        }
      }

      setSuggestions(merged);
      setOpen(true);
    } catch { setSuggestions([]); }
    finally { setLoading(false); }
  }, []);

  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchSuggestions(val), 350);
  };

  const handleFocus = () => fetchSuggestions(query);

  const handleSelect = (name) => {
    setQuery(name);
    onChange(name);
    setOpen(false);
  };

  const exactMatch = suggestions.some(s => s.toLowerCase() === query.trim().toLowerCase());

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <input
          className="input"
          placeholder="e.g. Apollo Hospital"
          value={query}
          onChange={handleInput}
          onFocus={handleFocus}
          autoComplete="off"
          required
        />
        <ChevronDown size={14} style={{
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
          color: '#9ca3af', pointerEvents: 'none',
        }} />
      </div>

      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
          background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8,
          boxShadow: '0 4px 16px rgba(0,0,0,0.10)', marginTop: 2,
          maxHeight: 220, overflowY: 'auto',
        }}>
          {loading && (
            <div style={{ padding: '0.6rem 1rem', fontSize: '0.82rem', color: '#9ca3af' }}>Searching...</div>
          )}
          {/* Add custom name if no exact match */}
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
              style={{ padding: '0.65rem 1rem', fontSize: '0.875rem', cursor: 'pointer', color: '#111' }}
              onMouseDown={() => handleSelect(name)}
              onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {name}
            </div>
          ))}
          {!loading && suggestions.length === 0 && !query.trim() && (
            <div style={{ padding: '0.6rem 1rem', fontSize: '0.82rem', color: '#9ca3af' }}>Start typing to search hospitals</div>
          )}
        </div>
      )}
    </div>
  );
};

const MedicalRecordUpload = ({ folderId, onClose, onSaved }) => {
  const fileRef = useRef();
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    hospital_name: '',
    doctor_name: '',
    visit_date: new Date().toISOString().slice(0, 10),
    specialization: '',
    notes: '',
    disease: '',
    document_type: 'prescription',
    medicines: [''],
    expense_amount: '',
    expense_category: 'consultation',
    expense_payment_mode: 'cash',
  });

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const updateMed = (i, val) => {
    const arr = [...form.medicines];
    arr[i] = val;
    set('medicines', arr);
  };

  const handleFile = (f) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return; }
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.hospital_name.trim()) return toast.error('Hospital name is required');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('folder_id', folderId);
      fd.append('hospital_name', form.hospital_name.trim());
      fd.append('doctor_name', form.doctor_name);
      fd.append('visit_date', form.visit_date);
      fd.append('specialization', form.specialization);
      fd.append('notes', form.notes);
      fd.append('disease', form.disease);
      fd.append('document_type', form.document_type);
      fd.append('expense_amount', form.expense_amount || '');
      fd.append('expense_category', form.expense_category);
      fd.append('expense_payment_mode', form.expense_payment_mode);

      const meds = form.medicines.filter(m => m.trim());
      fd.append('medicines', JSON.stringify(meds));

      if (file) fd.append('file', file);

      await medicalRecordService.submit(fd);
      toast.success('Medical record saved!');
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
      <div className="modal-box" style={{ maxWidth: 580 }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1.05rem', margin: 0 }}>Add Medical Record</h2>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose}><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Hospital + Doctor */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Hospital Name *</label>
              <HospitalAutocomplete
                value={form.hospital_name}
                onChange={(val) => set('hospital_name', val)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Doctor Name</label>
              <input className="input" placeholder="e.g. Dr. Sharma"
                value={form.doctor_name} onChange={e => set('doctor_name', e.target.value)} />
            </div>
          </div>

          {/* Date + Specialization */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Visit Date</label>
              <input className="input" type="date" value={form.visit_date}
                onChange={e => set('visit_date', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Specialization</label>
              <input className="input" placeholder="e.g. Cardiology"
                value={form.specialization} onChange={e => set('specialization', e.target.value)} />
            </div>
          </div>

          {/* Disease + Doc Type */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Disease / Diagnosis</label>
              <input className="input" placeholder="e.g. Hypertension"
                value={form.disease} onChange={e => set('disease', e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Document Type</label>
              <select className="input" value={form.document_type} onChange={e => set('document_type', e.target.value)}>
                {DOC_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
          </div>

          {/* Medicines */}
          <div className="input-group">
            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Medicines
              <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '0 0.5rem', fontSize: '0.75rem' }}
                onClick={() => set('medicines', [...form.medicines, ''])}>
                <Plus size={12} /> Add
              </button>
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {form.medicines.map((m, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input className="input" placeholder={`Medicine ${i + 1}`} value={m}
                    onChange={e => updateMed(i, e.target.value)} />
                  {form.medicines.length > 1 && (
                    <button type="button" className="btn btn-ghost btn-sm btn-icon"
                      onClick={() => set('medicines', form.medicines.filter((_, idx) => idx !== i))}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="input-group">
            <label className="input-label">Notes</label>
            <textarea className="input" rows={2} placeholder="Any additional notes..."
              value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>

          {/* Document Upload (optional) */}
          <div className="input-group">
            <label className="input-label">Attach Document (optional)</label>
            <input ref={fileRef} type="file" style={{ display: 'none' }}
              accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
              onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0.75rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <CheckCircle size={15} color="var(--success)" />
                <span style={{ flex: 1, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(0)} KB</span>
                <button type="button" className="btn btn-ghost btn-sm btn-icon" onClick={() => setFile(null)}>
                  <X size={13} />
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-outline btn-sm"
                style={{ justifyContent: 'flex-start', gap: '0.5rem' }}
                onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Choose file (JPG, PNG, PDF, DOC — max 10MB)
              </button>
            )}
          </div>

          {/* Expense */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.75rem' }}>
              <DollarSign size={16} color="var(--warning)" /> Expense (optional)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
              <div className="input-group">
                <label className="input-label">Amount (₹)</label>
                <input className="input" type="number" min="0" placeholder="0"
                  value={form.expense_amount} onChange={e => set('expense_amount', e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Category</label>
                <select className="input" value={form.expense_category}
                  onChange={e => set('expense_category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Payment Mode</label>
                <select className="input" value={form.expense_payment_mode}
                  onChange={e => set('expense_payment_mode', e.target.value)}>
                  {MODES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.25rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving
                ? <><div className="spinner" style={{ width: 15, height: 15 }} /> Saving...</>
                : <><FileText size={15} /> Save Record</>}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default MedicalRecordUpload;
