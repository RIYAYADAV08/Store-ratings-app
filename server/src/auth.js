const jwt = require('jsonwebtoken');
const { HttpError } = require('./http');

const secret = () => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
  return process.env.JWT_SECRET;
};

const signToken = (user) => jwt.sign({ id: user.id, role: user.role }, secret(), { expiresIn: '8h' });

function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Please log in to continue.'));
  try {
    const payload = jwt.verify(token, secret());
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    next(new HttpError(401, 'Your session has expired. Please log in again.'));
  }
}

const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user.role) ? next() : next(new HttpError(403, 'You do not have access to this page.'));

module.exports = { signToken, authenticate, requireRole };
