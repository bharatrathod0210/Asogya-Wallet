import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { diseaseService } from '../services/api';
import { Folder } from 'lucide-react';

const DiseaseForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    disease_name: initial?.disease_name || '',
    description: initial?.description || '',
    diagnosed_date: initial?.diagnosed_date ? initial.diagnosed_date.slice(0, 10) : '',
    status: initial?.status || 'active',
  });
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="input-group"><label className="input-label">Disease Name *</label>
        <input className="input" value={f.disease_name} onChange={e => setF(p => ({ ...p, disease_name: e.target.value }))} required /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Diagnosed Date</label>
          <input className="input" type="date" value={f.diagnosed_date} onChange={e => setF(p => ({ ...p, diagnosed_date: e.target.value }))} /></div>
        <div className="input-group"><label className="input-label">Status</label>
          <select className="input" value={f.status} onChange={e => setF(p => ({ ...p, status: e.target.value }))}>
            {['active', 'recovered', 'chronic'].map(s => <option key={s}>{s}</option>)}
          </select></div>
      </div>
      <div className="input-group"><label className="input-label">Description</label>
        <textarea className="input" rows={3} value={f.description} onChange={e => setF(p => ({ ...p, description: e.target.value }))} /></div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}</button>
      </div>
    </form>
  );
};

const statusColor = { active: 'badge-deleted', recovered: 'badge-active', chronic: 'badge-pending' };
const COLUMNS = [
  { key: 'disease_name', label: 'Disease' },
  { key: 'status', label: 'Status', render: v => <span className={`badge ${statusColor[v] || 'badge-gray'}`}>{v}</span> },
  { key: 'diagnosed_date', label: 'Diagnosed', render: v => v ? new Date(v).toLocaleDateString('en-IN') : '—' },
  { key: 'description', label: 'Description', render: v => v ? v.slice(0, 50) + (v.length > 50 ? '…' : '') : '—' },
];

const DiseasesPage = () => (
  <CRUDPage title="Disease Folders" subtitle="Track health conditions for you and your family"
    idField="folder_id" service={diseaseService} columns={COLUMNS}
    FormComponent={DiseaseForm} emptyIcon={Folder} />
);
export default DiseasesPage;
