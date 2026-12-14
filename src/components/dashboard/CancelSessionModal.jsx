import { useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Calendar, Clock, User, X } from 'lucide-react';
import { cancelSessionRequest } from '../../services/requestService';

export default function CancelSessionModal({
  requestItem,
  counterpartLabel,
  counterpartName,
  onClose,
  onCancelled,
}) {
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !cancelling) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose, cancelling]);

  if (!requestItem) return null;

  const isAccepted = requestItem.status === 'Accepted';

  const handleConfirm = async () => {
    if (cancelling) return;
    setCancelling(true);
    setError('');

    try {
      await cancelSessionRequest(requestItem);
      onCancelled(requestItem);
    } catch (err) {
      setError(err.message || 'Could not cancel session. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Session Cancellation"
      onClick={(e) => e.target === e.currentTarget && !cancelling && onClose()}
    >
      <div className="sb-modal">
        <button
          type="button"
          className="sb-modal__close"
          onClick={onClose}
          disabled={cancelling}
          aria-label="Close cancellation modal"
        >
          <X size={20} />
        </button>

        <h3 className="sb-modal__title">Cancel Session?</h3>
        <p className="sb-modal__subtitle">
          {isAccepted
            ? 'Cancelling this accepted session will release the booked time slot for other learners.'
            : 'Are you sure you want to cancel this pending session request?'}
        </p>

        <div className="sb-provider-swap" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <strong>{requestItem.listingTitle}</strong>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
            <User size={14} />
            {counterpartLabel}: {counterpartName}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
            <Calendar size={14} />
            {requestItem.requestedDate}
            <Clock size={14} style={{ marginLeft: 6 }} />
            {requestItem.requestedTime}
          </span>
          <span style={{ fontSize: '0.82rem' }}>
            Current Status: <strong>{requestItem.status}</strong>
          </span>
        </div>

        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="auth-alert auth-alert--warning" style={{ marginBottom: 18 }}>
          <AlertTriangle size={18} />
          <span>This action cannot be undone, though your message history will be preserved.</span>
        </div>

        <div className="ws-form__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
            disabled={cancelling}
          >
            Keep Session
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={handleConfirm}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}

