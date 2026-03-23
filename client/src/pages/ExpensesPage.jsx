import { useState } from 'react';
import CRUDPage from '../components/CRUDPage';
import { expenseService } from '../services/api';
import { DollarSign } from 'lucide-react';

const CATEGORIES = ['consultation', 'medicine', 'test', 'surgery', 'insurance', 'other'];
const MODES = ['cash', 'card', 'upi', 'insurance', 'other'];

const ExpenseForm = ({ initial, onSubmit, onCancel, submitting }) => {
  const [f, setF] = useState({
    amount: initial?.amount || '',
    description: initial?.description || '',
    category: initial?.category || 'other',
    payment_mode: initial?.payment_mode || 'cash',
    date: initial?.date ? initial.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
  });
  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(f); }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="input-group"><label className="input-label">Amount (₹) *</label>
        <input className="input" type="number" min="0" step="0.01" value={f.amount} onChange={e => setF(p => ({ ...p, amount: e.target.value }))} required /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="input-group"><label className="input-label">Category</label>
          <select className="input" value={f.category} onChange={e => setF(p => ({ ...p, category: e.target.value }))}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select></div>
        <div className="input-group"><label className="input-label">Payment Mode</label>
          <select className="input" value={f.payment_mode} onChange={e => setF(p => ({ ...p, payment_mode: e.target.value }))}>
            {MODES.map(m => <option key={m}>{m}</option>)}
          </select></div>
      </div>
      <div className="input-group"><label className="input-label">Date</label>
        <input className="input" type="date" value={f.date} onChange={e => setF(p => ({ ...p, date: e.target.value }))} /></div>
      <div className="input-group"><label className="input-label">Description</label>
        <textarea className="input" rows={2} value={f.description} onChange={e => setF(p => ({ ...p, description: e.target.value }))} /></div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? <div className="spinner" style={{ width: 16, height: 16 }} /> : 'Save'}</button>
      </div>
    </form>
  );
};

const COLUMNS = [
  { key: 'amount', label: 'Amount (₹)', render: v => `₹${Number(v).toLocaleString('en-IN')}` },
  { key: 'category', label: 'Category', render: v => <span className="badge badge-info">{v}</span> },
  { key: 'payment_mode', label: 'Mode', render: v => <span className="badge badge-gray">{v}</span> },
  { key: 'date', label: 'Date', render: v => v ? new Date(v).toLocaleDateString('en-IN') : '—' },
  { key: 'description', label: 'Description', render: v => v?.slice(0, 40) || '—' },
];

const ExpensesPage = () => (
  <CRUDPage title="Expenses" subtitle="Track your medical expenditure"
    idField="expense_id" service={expenseService} columns={COLUMNS}
    FormComponent={ExpenseForm} emptyIcon={DollarSign} />
);
export default ExpensesPage;
