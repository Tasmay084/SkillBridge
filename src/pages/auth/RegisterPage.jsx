import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import MultiSkillSelector from '../../components/skills/MultiSkillSelector';
import { useAuth } from '../../context/useAuth';
import { registerWithEmail } from '../../services/authService';
import {
  getAuthErrorMessage,
  sanitizeRegistrationLocation,
  sanitizeRegistrationPhone,
  validateEmail,
  validatePassword,
  validateRegistrationLocation,
  validateRegistrationPhone,
} from '../../utils/authValidation';
import './AuthPages.css';

const ROLE_CHOICES = [
  {
    id: 'learner',
    title: 'I want to learn skills.',
    description: 'Discover skilled neighbours and join local learning sessions.',
    roles: ['learner'],
    icon: BookOpen,
  },
  {
    id: 'provider',
    title: 'I want to teach skills.',
    description: 'Share your practical skills with learners in your neighbourhood.',
    roles: ['provider'],
    icon: GraduationCap,
  },
  {
    id: 'both',
    title: 'I want to both learn and teach.',
    description: 'Use one account to switch between Learner Mode and Provider Mode.',
    roles: ['learner', 'provider'],
    icon: HeartHandshake,
  },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isEmailVerified, isFirebaseConfigured, refreshProfile } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    location: '',
    password: '',
    confirmPassword: '',
    roleChoice: 'both',
    selectedSkills: [],
    acceptTerms: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={isEmailVerified ? '/dashboard' : '/verify-email'} replace />;
  }

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const validateForm = () => {
    const errors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    const emailErr = validateEmail(form.email);
    if (emailErr) errors.email = emailErr;

    const phoneErr = validateRegistrationPhone(form.phoneNumber);
    if (phoneErr) errors.phoneNumber = phoneErr;

    const locationErr = validateRegistrationLocation(form.location);
    if (locationErr) errors.location = locationErr;

    const pwErr = validatePassword(form.password);
    if (pwErr) errors.password = pwErr;

    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (!form.acceptTerms) {
      errors.acceptTerms = 'You must agree to the Terms and Conditions to register.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!validateForm()) return;

    if (!isFirebaseConfigured) {
      setServerError(
        'Firebase is not configured yet. Please add your credentials in .env.local before creating accounts.'
      );
      return;
    }

    const selectedOption = ROLE_CHOICES.find((item) => item.id === form.roleChoice) || ROLE_CHOICES[0];

    setSubmitting(true);
    setServerError('');

    try {
      await registerWithEmail({
        fullName: form.fullName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        password: form.password,
        location: form.location,
        roles: selectedOption.roles,
        selectedSkills: selectedOption.roles.includes('provider') ? form.selectedSkills : [],
      });

      await refreshProfile();
      navigate('/verify-email', { replace: true });
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      wide
      eyebrow="Create Account"
      title="Join SkillBridge – Connect, Learn and Share."
      subtitle="Create one account to learn from neighbours, teach practical skills, or do both."
    >
      {serverError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={18} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-form__row">
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reg-fullName">
              Full Name
            </label>
            <div className="auth-field__input-wrap">
              <User size={17} className="auth-field__icon" />
              <input
                id="reg-fullName"
                type="text"
                className={`auth-field__input ${fieldErrors.fullName ? 'auth-field__input--error' : ''}`}
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="e.g. Meera Sharma"
                autoComplete="name"
              />
            </div>
            {fieldErrors.fullName && <span className="auth-field__error">{fieldErrors.fullName}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reg-email">
              Email Address
            </label>
            <div className="auth-field__input-wrap">
              <Mail size={17} className="auth-field__icon" />
              <input
                id="reg-email"
                type="email"
                className={`auth-field__input ${fieldErrors.email ? 'auth-field__input--error' : ''}`}
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            {fieldErrors.email && <span className="auth-field__error">{fieldErrors.email}</span>}
          </div>
        </div>

        <div className="auth-form__row">
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reg-phone">
              Phone Number
            </label>
            <div className="auth-field__input-wrap">
              <Phone size={17} className="auth-field__icon" />
              <input
                id="reg-phone"
                type="tel"
                maxLength={10}
                className={`auth-field__input ${fieldErrors.phoneNumber ? 'auth-field__input--error' : ''}`}
                value={form.phoneNumber}
                onChange={(e) => {
                  const raw = e.target.value;
                  const sanitized = sanitizeRegistrationPhone(raw);
                  updateField('phoneNumber', sanitized);
                  if (raw !== sanitized) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      phoneNumber:
                        raw.length > 10
                          ? 'Phone number cannot exceed 10 characters.'
                          : 'Only digits (0–9) and single spaces are allowed (no leading space).',
                    }));
                  }
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = e.clipboardData?.getData('text') || '';
                  const input = e.currentTarget;
                  const start = input.selectionStart ?? form.phoneNumber.length;
                  const end = input.selectionEnd ?? form.phoneNumber.length;
                  const combined =
                    form.phoneNumber.slice(0, start) + pasted + form.phoneNumber.slice(end);
                  const sanitized = sanitizeRegistrationPhone(combined);
                  updateField('phoneNumber', sanitized);
                  if (combined !== sanitized) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      phoneNumber:
                        combined.length > 10
                          ? 'Phone number cannot exceed 10 characters.'
                          : 'Only digits (0–9) and single spaces are allowed (no leading space).',
                    }));
                  }
                }}
                placeholder="e.g. 9876543210"
                autoComplete="tel"
              />
            </div>
            {fieldErrors.phoneNumber && (
              <span className="auth-field__error">{fieldErrors.phoneNumber}</span>
            )}
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reg-location">
              Location / Neighbourhood
            </label>
            <div className="auth-field__input-wrap">
              <MapPin size={17} className="auth-field__icon" />
              <input
                id="reg-location"
                type="text"
                className={`auth-field__input ${fieldErrors.location ? 'auth-field__input--error' : ''}`}
                value={form.location}
                onChange={(e) => {
                  const raw = e.target.value;
                  const sanitized = sanitizeRegistrationLocation(raw);
                  updateField('location', sanitized);
                  if (raw !== sanitized) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      location:
                        'Only English letters (A–Z, a–z) and single spaces are allowed (no leading space).',
                    }));
                  }
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = e.clipboardData?.getData('text') || '';
                  const input = e.currentTarget;
                  const start = input.selectionStart ?? form.location.length;
                  const end = input.selectionEnd ?? form.location.length;
                  const combined =
                    form.location.slice(0, start) + pasted + form.location.slice(end);
                  const sanitized = sanitizeRegistrationLocation(combined);
                  updateField('location', sanitized);
                  if (combined !== sanitized) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      location:
                        'Only English letters (A–Z, a–z) and single spaces are allowed (no leading space).',
                    }));
                  }
                }}
                placeholder="e.g. Greenwood Neighbourhood"
              />
            </div>
            {fieldErrors.location && <span className="auth-field__error">{fieldErrors.location}</span>}
          </div>
        </div>

        <div className="auth-form__row">
          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reg-password">
              Password
            </label>
            <div className="auth-field__input-wrap">
              <Lock size={17} className="auth-field__icon" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-field__input auth-field__input--password ${
                  fieldErrors.password ? 'auth-field__input--error' : ''
                }`}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Min 8 chars, letters & numbers"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="auth-field__toggle-pw"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.password && <span className="auth-field__error">{fieldErrors.password}</span>}
          </div>

          <div className="auth-field">
            <label className="auth-field__label" htmlFor="reg-confirm-password">
              Confirm Password
            </label>
            <div className="auth-field__input-wrap">
              <Lock size={17} className="auth-field__icon" />
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                className={`auth-field__input auth-field__input--password ${
                  fieldErrors.confirmPassword ? 'auth-field__input--error' : ''
                }`}
                value={form.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="auth-field__toggle-pw"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <span className="auth-field__error">{fieldErrors.confirmPassword}</span>
            )}
          </div>
        </div>

        <div className="auth-field">
          <span className="auth-field__label">How would you like to participate?</span>
          <div className="role-picker" role="radiogroup" aria-label="Account Role Selection">
            {ROLE_CHOICES.map((option) => {
              const Icon = option.icon;
              const isSelected = form.roleChoice === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`role-option ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => updateField('roleChoice', option.id)}
                >
                  <span className="role-option__icon">
                    <Icon size={18} />
                  </span>
                  <strong>{option.title}</strong>
                  <span>{option.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        {(form.roleChoice === 'provider' || form.roleChoice === 'both') && (
          <MultiSkillSelector
            selectedSkills={form.selectedSkills}
            onChange={(nextSkills) => updateField('selectedSkills', nextSkills)}
          />
        )}

        <div className="auth-field">
          <label className="auth-check">
            <input
              type="checkbox"
              checked={form.acceptTerms}
              onChange={(e) => updateField('acceptTerms', e.target.checked)}
            />
            <span>
              I agree to the <Link to="/terms">Terms and Conditions</Link> and{' '}
              <Link to="/privacy">Privacy Policy</Link>.
            </span>
          </label>
          {fieldErrors.acceptTerms && (
            <span className="auth-field__error">{fieldErrors.acceptTerms}</span>
          )}
        </div>

        <button type="submit" className="btn btn--primary auth-submit" disabled={submitting}>
          {submitting ? 'Creating Your Account...' : 'Create SkillBridge Account'}
        </button>
      </form>

      <p className="auth-footer-note">
        Already have an account?{' '}
        <Link to="/login" className="auth-link">
          Log in here
        </Link>
      </p>
    </AuthLayout>
  );
}

