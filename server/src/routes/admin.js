const router = require('express').Router();
const db = require('../db');
const { authenticate, requireRole } = require('../auth');
const { wrap, HttpError, buildWhere, buildOrder, parseId } = require('../http');
const { createUser } = require('../userService');
const { validate, ROLES } = require('../validators');

router.use(authenticate, requireRole('ADMIN'));

router.get('/stats', wrap(async (_req, res) => {
  const { rows } = await db.query(
    `SELECT (SELECT COUNT(*) FROM users)::int   AS "totalUsers",
            (SELECT COUNT(*) FROM stores)::int  AS "totalStores",
            (SELECT COUNT(*) FROM ratings)::int AS "totalRatings"`
  );
  res.json(rows[0]);
}));

const OWNER_RATING = `(SELECT ROUND(AVG(r.rating)::numeric, 1)::float8
                         FROM ratings r JOIN stores s ON s.id = r.store_id
                        WHERE s.owner_id = u.id)`;

const USER_SORT = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role::text', rating: 'rating' };

router.get('/users', wrap(async (req, res) => {
  const extra = [];
  const params = [];
  if (ROLES.includes(req.query.role)) {
    params.push(req.query.role);
    extra.push(`u.role = $${params.length}`);
  }
  const { where } = buildWhere(req.query, { name: 'u.name', email: 'u.email', address: 'u.address' }, params, extra);
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email, u.address, u.role,
            CASE WHEN u.role = 'STORE_OWNER' THEN ${OWNER_RATING} END AS rating
       FROM users u ${where}
       ${buildOrder(req.query, USER_SORT, 'name')}`,
    params
  );
  res.json(rows);
}));

router.get('/users/:id', wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email, u.address, u.role,
            CASE WHEN u.role = 'STORE_OWNER' THEN ${OWNER_RATING} END AS rating
       FROM users u WHERE u.id = $1`,
    [parseId(req.params.id)]
  );
  if (!rows[0]) throw new HttpError(404, 'User not found.');
  res.json(rows[0]);
}));

router.post('/users', wrap(async (req, res) => {
  const body = req.body || {};
  const errors = validate(body, ['role']);
  if (errors.role) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  res.status(201).json(await createUser(body, body.role));
}));

// Store owners who are not yet linked to a store (used by the "add store" form).
router.get('/store-owners', wrap(async (_req, res) => {
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email FROM users u
      WHERE u.role = 'STORE_OWNER' AND NOT EXISTS (SELECT 1 FROM stores s WHERE s.owner_id = u.id)
      ORDER BY u.name`
  );
  res.json(rows);
}));

const STORE_SORT = { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' };

router.get('/stores', wrap(async (req, res) => {
  const { where, params } = buildWhere(req.query, { name: 's.name', email: 's.email', address: 's.address' });
  const { rows } = await db.query(
    `SELECT s.id, s.name, s.email, s.address,
            ROUND(AVG(r.rating)::numeric, 1)::float8 AS rating,
            COUNT(r.id)::int AS "ratingCount"
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ${buildOrder(req.query, STORE_SORT, 'name')}`,
    params
  );
  res.json(rows);
}));

router.post('/stores', wrap(async (req, res) => {
  const body = req.body || {};
  const errors = validate(body, ['name', 'email', 'address']);
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

  let ownerId = null;
  if (body.ownerId) {
    ownerId = parseId(body.ownerId);
    const { rows } = await db.query(`SELECT 1 FROM users WHERE id = $1 AND role = 'STORE_OWNER'`, [ownerId]);
    if (!rows[0]) throw new HttpError(400, 'Choose a valid store owner.', { ownerId: 'Choose a valid store owner.' });
  }
  try {
    const { rows } = await db.query(
      `INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, address`,
      [body.name.trim(), body.email.trim(), body.address.trim(), ownerId]
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === '23505') {
      const field = String(e.constraint).includes('owner') ? 'ownerId' : 'email';
      const msg = field === 'ownerId' ? 'This owner already has a store.' : 'This email is already used by another store.';
      throw new HttpError(409, msg, { [field]: msg });
    }
    throw e;
  }
}));

module.exports = router;
