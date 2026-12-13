const router = require('express').Router();
const db = require('../db');
const { authenticate, requireRole } = require('../auth');
const { wrap, HttpError } = require('../http');

router.use(authenticate, requireRole('STORE_OWNER'));

router.get('/dashboard', wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT s.id, s.name, s.address,
            ROUND(AVG(r.rating)::numeric, 1)::float8 AS "averageRating",
            COUNT(r.id)::int AS "ratingCount"
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
      WHERE s.owner_id = $1
      GROUP BY s.id`,
    [req.user.id]
  );
  const store = rows[0];
  if (!store) throw new HttpError(404, 'No store is linked to your account yet. Ask an administrator to link one.');
  const raters = await db.query(
    `SELECT u.id, u.name, u.email, r.rating, r.updated_at AS "ratedAt"
       FROM ratings r JOIN users u ON u.id = r.user_id
      WHERE r.store_id = $1
      ORDER BY r.updated_at DESC`,
    [store.id]
  );
  res.json({ store, raters: raters.rows });
}));

module.exports = router;
