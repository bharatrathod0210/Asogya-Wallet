import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { govtSchemeService } from '../services/api';
import { BookOpen } from 'lucide-react';

const GovtSchemeForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    scheme_name: initial?.scheme_name || '',
    issuing_authority: initial?.issuing_authority || '',
    eligibility: initial?.eligibility || '',
    benefits: initial?.benefits || '',
    status: initial?.status || 'active',
    enrollment_date: initial?.enrollment_date ? initial.enrollment_date.slice(0, 10) : '',
    expiry_date: initial?.expiry_date ? initial.expiry_date.slice(0, 10) : '',
  });
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="input-group"><label className="input-label">Scheme Name *</label>
        <input className="input" value={f.scheme_name} onChange={e => setF(p => ({ ...p, scheme_name: e.target.value }))} required /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Issuing Authority</label>
          <input className="input" placeholder="e.g. Ministry of Health" value={f.issuing_authority} onChange={e => setF(p => ({ ...p, issuing_authority: e.target.value }))} /></div>
        <div className="input-group"><label className="input-label">Status</label>
          <select className="input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value }))}>
            {['active', 'expired', 'pending'].map(s => <option key={s}>{s}</option>)}
          </select></div>
      </div>
      <div className="input-group"><label className="input-label">Eligibility</label>
        <textarea className="input" rows={2} value={f.eligibility} onChange={e => setF(p => ({ ...p, eligibility: e.target.value }))} /></div>
      <div className="input-group"><label className="input-label">Benefits</label>
        <textarea className="input" rows={2} value={f.benefits} onChange={e => setF(p => ({ ...p, benefits: e.target.value }))} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Enrollment Date</label>
          <input className="input" type="date" value={f.enrollment_date} onChange={e => setF(p => ({ ...p, enrollment_date: e.target.value }))} /></div>
        <div className="input-group"><label className="input-label">Expiry Date</label>
          <input className="input" type="date" value={f.expiry_date} onChange={e => setF(p => ({ ...p, expiry_date: e.target.value }))} /></div>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}</button>
      </div>
    </form>
  );
};

const statusColor = { active: 'badge-active', expired: 'badge-deleted', pending: 'badge-pending' };
const COLUMNS = [
  { key: 'scheme_name', label: 'Scheme' },
  { key: 'issuing_authority', label: 'Authority' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${statusColor[v] || 'badge-gray'}`}>{v}</span> },
  { key: 'expiry_date', label: 'Expiry', render: v => v ? new Date(v).toLocaleDateString('en-IN') : '—' },
];

const GovtSchemesPage = () => (
  <CRUDPage title="Govt Schemes" subtitle="Track government health scheme benefits"
    idField="scheme_id" service={govtSchemeService} columns={COLUMNS}
    FormComponent={GovtSchemeForm} emptyIcon={BookOpen} />
);
export default GovtSchemesPage;
