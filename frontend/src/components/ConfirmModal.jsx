import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ open, title, message, confirmText = 'Confirm', onConfirm, onCancel, loading }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="glass-card modal-panel" style={{ maxWidth: '420px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <AlertTriangle color="#f59e0b" size={22} />
          <h3>{title}</h3>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>{message}</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
