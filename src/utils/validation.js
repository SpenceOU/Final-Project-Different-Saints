// Form validation rules shared by the login, register, and checkout forms.
// Each function returns an error message, or '' when the value is valid.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  if (!email.trim()) return 'Email is required.';
  if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

export function validateName(name, label = 'Name') {
  const trimmed = name.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < 2) return `${label} must be at least 2 characters.`;
  if (!/^[A-Za-z][A-Za-z\s'.-]*$/.test(trimmed)) return `${label} can only use letters, spaces, ' . and -`;
  return '';
}

export function validateRequired(value, label) {
  return value.trim() ? '' : `${label} is required.`;
}

export function validateZip(zip) {
  if (!zip.trim()) return 'ZIP / postal code is required.';
  if (!/^[A-Za-z0-9\s-]{3,10}$/.test(zip.trim())) return 'Enter a valid ZIP / postal code.';
  return '';
}

// Run a set of rules and return { field: message } for every field that failed
export function collectErrors(rules) {
  return Object.fromEntries(Object.entries(rules).filter(([, message]) => message));
}
