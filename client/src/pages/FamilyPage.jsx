import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { familyService } from '../services/api';
import { Users } from 'lucide-react';

const RELATIONS = ['self', 'spouse', 'father', 'mother', 'son', 'daughter', 'sibling', 'other'];

const FamilyForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    name: initial?.name || '',
    relation: initial?.relation || 'self',
    age: initial?.age || '',
    blood_group: initial?.blood_group || '',
    medical_notes: initial?.medical_notes || '',
  });

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="input-group">
        <label className="input-label">Name *</label>
        <input className="input" value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Relation *</label>
          <select className="input" value={f.relation} onChange={e => setF(p => ({ ...p, relation: e.target.value }))} required>
            {RELATIONS.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="input-group">
          <label className="input-label">Age</label>
          <input className="input" type="number" min="0" max="150" value={f.age} onChange={e => setF(p => ({ ...p, age: e.target.value }))} />
        </div>
      </div>
      <div className="input-group">
        <label className="input-label">Blood Group</label>
        <input className="input" placeholder="e.g. B+" value={f.blood_group} onChange={e => setF(p => ({ ...p, blood_group: e.target.value }))} />
      </div>
      <div className="input-group">
        <label className="input-label">Medical Notes</label>
        <textarea className="input" rows={3} value={f.medical_notes} onChange={e => setF(p => ({ ...p, medical_notes: e.target.value }))} />
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}
        </button>
      </div>
    </form>
  );
};

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'relation', label: 'Relation', render: v => <span className="badge badge-gray">{v}</span> },
  { key: 'age', label: 'Age' },
  { key: 'blood_group', label: 'Blood Group' },
  { key: 'medical_notes', label: 'Notes', render: v => v ? <span title={v}>{v.slice(0, 40)}{v.length > 40 ? '…' : ''}</span> : '—' },
];

const FamilyPage = () => (
  <CRUDPage title="Family Members" subtitle="Manage your family health profiles"
    idField="family_member_id" service={familyService} columns={COLUMNS}
    FormComponent={FamilyForm} emptyIcon={Users} />
);

export default FamilyPage;
