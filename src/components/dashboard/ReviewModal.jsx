import { useEffect, useState } from 'react';
import { AlertCircle, Star, X } from 'lucide-react';
import { submitSessionReview } from '../../services/reviewService';

export default function ReviewModal({
  requestItem,
  learnerUid,
  learnerName,
  providerName,
  onClose,
  onSubmitted,
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose, submitting]);

  if (!requestItem) return null;

  const activeStars = hoverRating || rating;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (comment.trim().length > 500) {
      setError('Written review must be 500 characters or fewer.');
      return;
    }

    setSubmitting(true);
    try {
      await submitSessionReview({
        requestItem,
        learnerUid,
        learnerName,
        rating,
        comment,
      });
      onSubmitted(requestItem.id, rating);
    } catch (err) {
      setError(err.message || 'Unable to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Leave a Provider Review"
      onClick={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <div className="sb-modal">
        <button
          type="button"
          className="sb-modal__close"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close review modal"
        >
          <X size={20} />
        </button>

        <h3 className="sb-modal__title">Rate Your Completed Session</h3>
        <p className="sb-modal__subtitle">
          <strong>{requestItem.listingTitle}</strong> with {providerName} ({requestItem.requestedDate})
        </p>

        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <span className="auth-field__label">Rating ({rating} out of 5)</span>
            <div style={{ display: 'flex', gap: 8, padding: '4px 0' }} role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const isFilled = starValue <= activeStars;
                return (
                  <button
                    key={starValue}
                    type="button"
                    role="radio"
                    aria-checked={rating === starValue}
                    aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(starValue)}
                    style={{
                      padding: 6,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: isFilled ? 'var(--color-forest-50)' : 'transparent',
                      color: isFilled ? 'var(--color-forest-900)' : 'var(--color-beige-300)',
                      border: '1px solid var(--color-beige-200)',
                    }}
                  >
                    <Star size={22} fill={isFilled ? 'currentColor' : 'none'} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="review-comment">
              Optional Written Review ({comment.length}/500)
            </label>
            <textarea
              id="review-comment"
              rows={4}
              maxLength={500}
              className="edit-profile__textarea"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what you learned and how the session went..."
            />
          </div>

          <div className="ws-form__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Submitting Review...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

