// Mirrors the server-side rules so people get feedback before submitting.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;
const len = (v) => (v || '').trim().length;

export const rules = {
  name: (v) => (len(v) >= 20 && len(v) <= 60 ? '' : 'Name must be 20 to 60 characters.'),
  email: (v) => (EMAIL_RE.test((v || '').trim()) ? '' : 'Enter a valid email address.'),
  address: (v) => (len(v) >= 1 && len(v) <= 400 ? '' : 'Address is required and can be at most 400 characters.'),
  password: (v) =>
    PASSWORD_RE.test(v || '')
      ? ''
      : 'Password must be 8 to 16 characters with at least one uppercase letter and one special character.',
};

export function validate(values, keys) {
  const errors = {};
  for (const k of keys) {
    const msg = rules[k](values[k]);
    if (msg) errors[k] = msg;
  }
  return errors;
}
