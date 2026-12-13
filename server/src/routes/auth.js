const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { wrap, HttpError } = require('../http');
const { signToken, authenticate } = require('../auth');
const { createUser } = require('../userService');
const { validate } = require('../validators');

// Normal users sign up here. Admins and store owners are created by an administrator.
router.post('/signup', wrap(async (req, res) => {
  const user = await createUser(req.body || {}, 'USER');
  res.status(201).json({ token: signToken(user), user });
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Enter your email and password.');
  }
  const { rows } = await db.query(
    'SELECT id, name, email, address, role, password_hash FROM users WHERE lower(email) = lower($1)',
    [email.trim()]
  );
  const row = rows[0];
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  const { password_hash, ...user } = row;
  res.json({ token: signToken(user), user });
}));

router.put('/password', authenticate, wrap(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const errors = validate({ password: newPassword }, ['password']);
  if (errors.password) throw new HttpError(400, 'Please fix the highlighted fields.', { newPassword: errors.password });
  const { rows } = await db.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0] || !(await bcrypt.compare(String(currentPassword || ''), rows[0].password_hash))) {
    throw new HttpError(400, 'Your current password is incorrect.', { currentPassword: 'Current password is incorrect.' });
  }
  await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [await bcrypt.hash(newPassword, 10), req.user.id]);
  res.json({ message: 'Password updated.' });
}));

module.exports = router;
