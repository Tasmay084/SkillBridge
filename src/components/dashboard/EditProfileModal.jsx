import { useEffect, useState } from 'react';
import { AlertCircle, MapPin, Phone, User, X } from 'lucide-react';
import { updateUserProfile } from '../../services/userService';
import { validatePhone } from '../../utils/authValidation';

export default function EditProfileModal({ user, profile, onClose, onSaved }) {
  const [form, setForm] = useState({
    fullName: profile?.fullName || user?.displayName || '',
    phoneNumber: profile?.phoneNumber || '',
    location: profile?.location || '',
    bio: profile?.bio || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose, saving]);

  const validate = () => {
    const errors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    const phoneErr = validatePhone(form.phoneNumber);
    if (phoneErr) errors.phoneNumber = phoneErr;
    if (!form.location.trim() || form.location.trim().length < 2) {
      errors.location = 'Please enter your neighbourhood or location.';
    }
    if (form.bio.trim().length > 500) {
      errors.bio = 'Short bio must be 500 characters or fewer.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (!validate()) return;

    setSaving(true);
    setServerError('');

    try {
      await updateUserProfile(user.uid, form, profile);
      await onSaved();
    } catch (err) {
      setServerError(err.message || 'Could not update your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="sb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Profile"
      onClick={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <div className="sb-modal">
        <button
          type="button"
          className="sb-modal__close"
          onClick={onClose}
          disabled={saving}
          aria-label="Close edit profile modal"
        >
          <X size={20} />
        </button>

        <h3 className="sb-modal__title">Edit Your Profile</h3>
        <p className="sb-modal__subtitle">
          Update your contact details, neighbourhood, and short bio. Email and phone remain private.
        </p>

        {serverError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{serverError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="edit-fullName">
              Full Name
            </label>
            <div className="auth-field__input-wrap">
              <User size={17} className="auth-field__icon" />
              <input
                id="edit-fullName"
                type="text"
                className={`auth-field__input ${fieldErrors.fullName ? 'auth-field__input--error' : ''}`}
                value={form.fullName}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, fullName: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, fullName: '' }));
                }}
              />
            </div>
            {fieldErrors.fullName && <span className="auth-field__error">{fieldErrors.fullName}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="edit-phone">
              Phone Number (Private)
            </label>
            <div className="auth-field__input-wrap">
              <Phone size={17} className="auth-field__icon" />
              <input
                id="edit-phone"
                type="tel"
                className={`auth-field__input ${fieldErrors.phoneNumber ? 'auth-field__input--error' : ''}`}
                value={form.phoneNumber}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, phoneNumber: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, phoneNumber: '' }));
                }}
              />
            </div>
            {fieldErrors.phoneNumber && (
              <span className="auth-field__error">{fieldErrors.phoneNumber}</span>
            )}
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="edit-location">
              Location / Neighbourhood
            </label>
            <div className="auth-field__input-wrap">
              <MapPin size={17} className="auth-field__icon" />
              <input
                id="edit-location"
                type="text"
                className={`auth-field__input ${fieldErrors.location ? 'auth-field__input--error' : ''}`}
                value={form.location}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, location: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, location: '' }));
                }}
              />
            </div>
            {fieldErrors.location && <span className="auth-field__error">{fieldErrors.location}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="edit-bio">
              Short Bio ({form.bio.length}/500)
            </label>
            <textarea
              id="edit-bio"
              rows={3}
              maxLength={500}
              className="edit-profile__textarea"
              value={form.bio}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, bio: e.target.value }));
                setFieldErrors((prev) => ({ ...prev, bio: '' }));
              }}
              placeholder="Share a little about your background, interests, or skills..."
            />
            {fieldErrors.bio && <span className="auth-field__error">{fieldErrors.bio}</span>}
          </div>

          <div className="ws-form__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

