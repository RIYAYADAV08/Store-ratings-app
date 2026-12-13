const bcrypt = require('bcryptjs');
const db = require('./db');
const { HttpError } = require('./http');
const { validate } = require('./validators');

async function createUser(body, role) {
  const errors = validate(body, ['name', 'email', 'address', 'password']);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  const hash = await bcrypt.hash(body.password, 10);
  try {
    const { rows } = await db.query(
      `INSERT INTO users (name, email, password_hash, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role`,
      [body.name.trim(), body.email.trim(), hash, body.address.trim(), role]
    );
    return rows[0];
  } catch (e) {
    if (e.code === '23505') {
      throw new HttpError(409, 'An account with this email already exists.', { email: 'This email is already registered.' });
    }
    throw e;
  }
}

module.exports = { createUser };
