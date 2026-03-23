import { AlertTriangle, Trash2 } from 'lucide-react';

/**
 * Usage:
 * <ConfirmDialog
 *   open={!!confirmId}
 *   title="Delete Record"
 *   message="This will be soft-deleted. Continue?"
 *   confirmLabel="Delete"
 *   danger
 *   onConfirm={() => { doDelete(confirmId); setConfirmId(null); }}
 *   onCancel={() => setConfirmId(null)}
 * />
 */
const ConfirmDialog = ({
  open,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="modal-overlay"
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
      style={{ zIndex: 1000 }}
    >
      <div className="modal-box" style={{ maxWidth: 420, padding: '1.75rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, flexShrink: 0,
            background: danger ? '#fee2e2' : '#fef9c3',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {danger
              ? <Trash2 size={18} color="#dc2626" />
              : <AlertTriangle size={18} color="#d97706" />}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.35rem' }}>{title}</div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{message}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={onCancel}>{cancelLabel}</button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
