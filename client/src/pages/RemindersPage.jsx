import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { reminderService } from '../services/api';
import { Pill } from 'lucide-react';

const FREQS = ['once_daily', 'twice_daily', 'thrice_daily', 'weekly', 'as_needed'];

const ReminderForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    medicine_name: initial?.medicine_name || '',
    dosage: initial?.dosage || '',
    frequency: initial?.frequency || 'once_daily',
    time_schedule: initial?.time_schedule?.join(', ') || '',
    notes: initial?.notes || '',
    start_date: initial?.start_date ? initial.start_date.slice(0, 10) : '',
    end_date: initial?.end_date ? initial.end_date.slice(0, 10) : '',
  });
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...f, time_schedule: f.time_schedule.split(',').map(t => t.trim()).filter(Boolean) });
  };
  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="input-group"><label className="input-label">Medicine Name *</label>
        <input className="input" value={f.medicine_name} onChange={e => setF(p => ({ ...p, medicine_name: e.target.value }))} required /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Dosage *</label>
          <input className="input" placeholder="e.g. 500mg" value={f.dosage} onChange={e => setF(p => ({ ...p, dosage: e.target.value }))} required /></div>
        <div className="input-group"><label className="input-label">Frequency</label>
          <select className="input" value={f.frequency} onChange={e => setF(p => ({ ...p, frequency: e.target.value }))}>
            {FREQS.map(f => <option key={f} value={f}>{f.replace(/_/g, ' ')}</option>)}
          </select></div>
      </div>
      <div className="input-group"><label className="input-label">Time Schedule (comma separated)</label>
        <input className="input" placeholder="08:00, 14:00, 20:00" value={f.time_schedule} onChange={e => setF(p => ({ ...p, time_schedule: e.target.value }))} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Start Date</label>
          <input className="input" type="date" value={f.start_date} onChange={e => setF(p => ({ ...p, start_date: e.target.value }))} /></div>
        <div className="input-group"><label className="input-label">End Date</label>
          <input className="input" type="date" value={f.end_date} onChange={e => setF(p => ({ ...p, end_date: e.target.value }))} /></div>
      </div>
      <div className="input-group"><label className="input-label">Notes</label>
        <textarea className="input" rows={2} value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} /></div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}</button>
      </div>
    </form>
  );
};

const COLUMNS = [
  { key: 'medicine_name', label: 'Medicine' },
  { key: 'dosage', label: 'Dosage' },
  { key: 'frequency', label: 'Frequency', render: v => <span className="badge badge-info">{v?.replace(/_/g, ' ')}</span> },
  { key: 'time_schedule', label: 'Schedule', render: v => v?.join(', ') || '—' },
  { key: 'is_active', label: 'Status', render: v => <span className={`badge ${v ? 'badge-active' : 'badge-gray'}`}>{v ? 'active' : 'paused'}</span> },
];

const RemindersPage = () => (
  <CRUDPage title="Medicine Reminders" subtitle="Never miss a dose"
    idField="reminder_id" service={reminderService} columns={COLUMNS}
    FormComponent={ReminderForm} emptyIcon={Pill} />
);
export default RemindersPage;
