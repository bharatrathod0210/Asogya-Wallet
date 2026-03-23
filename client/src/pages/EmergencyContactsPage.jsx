import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { emergencyContactService } from '../services/api';
import { Phone } from 'lucide-react';

const EmergencyForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    name: initial?.name || '', relation: initial?.relation || '',
    phone: initial?.phone || '', alternate_phone: initial?.alternate_phone || '',
    email: initial?.email || '', blood_group: initial?.blood_group || '',
    address: initial?.address || '', is_primary: initial?.is_primary || false,
  });
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Name *</label>
          <input className="input" value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} required /></div>
        <div className="input-group"><label className="input-label">Relation *</label>
          <input className="input" placeholder="e.g. Brother" value={f.relation} onChange={e => setF(p => ({ ...p, relation: e.target.value }))} required /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Phone *</label>
          <input className="input" type="tel" value={f.phone} onChange={e => setF(p => ({ ...p, phone: e.target.value }))} required /></div>
        <div className="input-group"><label className="input-label">Alternate Phone</label>
          <input className="input" type="tel" value={f.alternate_phone} onChange={e => setF(p => ({ ...p, alternate_phone: e.target.value }))} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Blood Group</label>
          <input className="input" placeholder="e.g. O+" value={f.blood_group} onChange={e => setF(p => ({ ...p, blood_group: e.target.value }))} /></div>
        <div className="input-group"><label className="input-label">Email</label>
          <input className="input" type="email" value={f.email} onChange={e => setF(p => ({ ...p, email: e.target.value }))} /></div>
      </div>
      <div className="input-group"><label className="input-label">Address</label>
        <input className="input" value={f.address} onChange={e => setF(p => ({ ...p, address: e.target.value }))} /></div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
        <input type="checkbox" checked={f.is_primary} onChange={e => setF(p => ({ ...p, is_primary: e.target.checked }))} />
        Mark as Primary Contact
      </label>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}</button>
      </div>
    </form>
  );
};

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'relation', label: 'Relation', render: v => <span className="badge badge-gray">{v}</span> },
  { key: 'phone', label: 'Phone' },
  { key: 'blood_group', label: 'Blood Group' },
  { key: 'is_primary', label: 'Primary', render: v => v ? <span className="badge badge-active">yes</span> : '—' },
];

const EmergencyContactsPage = () => (
  <CRUDPage title="Emergency Contacts" subtitle="People to call in an emergency"
    idField="contact_id" service={emergencyContactService} columns={COLUMNS}
    FormComponent={EmergencyForm} emptyIcon={Phone} />
);
export default EmergencyContactsPage;
