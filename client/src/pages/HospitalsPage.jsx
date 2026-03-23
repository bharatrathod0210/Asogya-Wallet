import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { hospitalService } from '../services/api';
import { Building2 } from 'lucide-react';

const HospitalForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    hospital_name: initial?.hospital_name || '',
    doctor_name: initial?.doctor_name || '',
    visit_date: initial?.visit_date ? initial.visit_date.slice(0, 10) : '',
    specialization: initial?.specialization || '',
    address: initial?.address || '',
    phone: initial?.phone || '',
    notes: initial?.notes || '',
  });
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="input-group">
        <label className="input-label">Hospital Name *</label>
        <input className="input" value={f.hospital_name} onChange={e => setF(p => ({ ...p, hospital_name: e.target.value }))} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Doctor Name</label>
          <input className="input" value={f.doctor_name} onChange={e => setF(p => ({ ...p, doctor_name: e.target.value }))} />
        </div>
        <div className="input-group">
          <label className="input-label">Visit Date</label>
          <input className="input" type="date" value={f.visit_date} onChange={e => setF(p => ({ ...p, visit_date: e.target.value }))} />
        </div>
      </div>
      <div className="input-group">
        <label className="input-label">Specialization</label>
        <input className="input" placeholder="e.g. Cardiology" value={f.specialization} onChange={e => setF(p => ({ ...p, specialization: e.target.value }))} />
      </div>
      <div className="input-group">
        <label className="input-label">Phone</label>
        <input className="input" type="tel" value={f.phone} onChange={e => setF(p => ({ ...p, phone: e.target.value }))} />
      </div>
      <div className="input-group">
        <label className="input-label">Address</label>
        <input className="input" value={f.address} onChange={e => setF(p => ({ ...p, address: e.target.value }))} />
      </div>
      <div className="input-group">
        <label className="input-label">Notes</label>
        <textarea className="input" rows={2} value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}</button>
      </div>
    </form>
  );
};

const COLUMNS = [
  { key: 'hospital_name', label: 'Hospital' },
  { key: 'doctor_name', label: 'Doctor' },
  { key: 'specialization', label: 'Specialization', render: v => v ? <span className="badge badge-info">{v}</span> : '—' },
  { key: 'visit_date', label: 'Visit Date', render: v => v ? new Date(v).toLocaleDateString('en-IN') : '—' },
  { key: 'phone', label: 'Phone' },
];

const HospitalsPage = () => (
  <CRUDPage title="Hospitals" subtitle="Track your hospital visits and doctors"
    idField="hospital_id" service={hospitalService} columns={COLUMNS}
    FormComponent={HospitalForm} emptyIcon={Building2} />
);

export default HospitalsPage;
