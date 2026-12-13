const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;
const ROLES = ['ADMIN', 'USER', 'STORE_OWNER'];

const len = (v) => (typeof v === 'string' ? v.trim().length : 0);

const rules = {
  name: (v) => (len(v) >= 20 && len(v) <= 60 ? null : 'Name must be 20 to 60 characters.'),
  email: (v) => (typeof v === 'string' && v.length <= 255 && EMAIL_RE.test(v.trim()) ? null : 'Enter a valid email address.'),
  address: (v) => (len(v) >= 1 && len(v) <= 400 ? null : 'Address is required and can be at most 400 characters.'),
  password: (v) =>
    typeof v === 'string' && PASSWORD_RE.test(v)
      ? null
      : 'Password must be 8 to 16 characters with at least one uppercase letter and one special character.',
  role: (v) => (ROLES.includes(v) ? null : 'Choose a valid role.'),
};

function validate(body, fields) {
  const errors = {};
  for (const f of fields) {
    const msg = rules[f](body[f]);
    if (msg) errors[f] = msg;
  }
  return errors;
}

const validRating = (v) => Number.isInteger(v) && v >= 1 && v <= 5;

module.exports = { validate, validRating, ROLES, PASSWORD_RE };
