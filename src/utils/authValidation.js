export function validateEmail(email) {
  const value = email.trim();
  if (!value) return 'Email address is required.';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) return 'Please enter a valid email address.';
  return '';
}

export function validatePhone(phone) {
  const value = phone.trim();
  if (!value) return 'Phone number is required.';
  const digits = value.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) {
    return 'Please enter a valid phone number (7–15 digits).';
  }
  return '';
}

export function sanitizeRegistrationPhone(value) {
  return String(value || '')
    .replace(/[^0-9 ]/g, '')
    .replace(/^ +/, '')
    .replace(/ {2,}/g, ' ')
    .slice(0, 10);
}

export function validateRegistrationPhone(phone) {
  const value = String(phone || '');
  if (!value.trim()) return 'Phone number is required.';
  if (/^ /.test(value)) return 'Phone number cannot start with a space.';
  if (/ {2,}/.test(value)) return 'Phone number cannot contain consecutive spaces.';
  if (!/^[0-9 ]+$/.test(value)) {
    return 'Phone number may contain only digits (0–9) and spaces.';
  }
  if (value.length !== 10) {
    return 'Phone number must be exactly 10 characters (digits and spaces).';
  }
  return '';
}

export function sanitizeRegistrationLocation(value) {
  return String(value || '')
    .replace(/[^A-Za-z ]/g, '')
    .replace(/^ +/, '')
    .replace(/ {2,}/g, ' ');
}

export function validateRegistrationLocation(location) {
  const value = String(location || '');
  if (!value.trim()) return 'Location / Neighbourhood is required.';
  if (/^ /.test(value)) return 'Location cannot start with a space.';
  if (/ {2,}/.test(value)) return 'Location cannot contain consecutive spaces.';
  if (!/^[A-Za-z ]+$/.test(value)) {
    return 'Location may contain only English letters (A–Z, a–z) and spaces.';
  }
  if (value.trim().length < 2) {
    return 'Please enter your neighbourhood or local area (at least 2 letters).';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

export function getAuthErrorMessage(error) {
  const code = error?.code || '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/user-not-found':
      return 'No account was found with this email address.';
    case 'auth/invalid-email':
      return 'The email address format is invalid.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Try logging in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 8 characters with letters and numbers.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact SkillBridge support.';
    case 'auth/requires-recent-login':
      return 'Please log in again before performing this action.';
    default:
      return error?.message || 'An unexpected authentication error occurred. Please try again.';
  }
}

