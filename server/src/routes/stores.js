const router = require('express').Router();
const db = require('../db');
const { authenticate, requireRole } = require('../auth');
const { wrap, HttpError, buildWhere, buildOrder, parseId } = require('../http');
const { validRating } = require('../validators');

router.use(authenticate, requireRole('USER'));

const SORT = { name: 's.name', address: 's.address', overallRating: '"overallRating"', myRating: '"myRating"' };

async function fetchStores(userId, query, storeId) {
  const params = [userId];
  const extra = [];
  if (storeId) {
    params.push(storeId);
    extra.push(`s.id = $${params.length}`);
  }
  const { where } = buildWhere(query, { name: 's.name', address: 's.address' }, params, extra);
  const { rows } = await db.query(
    `SELECT s.id, s.name, s.address,
            ROUND(AVG(r.rating)::numeric, 1)::float8 AS "overallRating",
            COUNT(r.id)::int AS "ratingCount",
            (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = $1) AS "myRating"
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ${buildOrder(query, SORT, 'name')}`,
    params
  );
  return rows;
}

router.get('/', wrap(async (req, res) => {
  res.json(await fetchStores(req.user.id, req.query));
}));

// Submit a new rating or modify the existing one (one rating per user per store).
router.put('/:id/rating', wrap(async (req, res) => {
  const storeId = parseId(req.params.id);
  const rating = req.body && req.body.rating;
  if (!validRating(rating)) throw new HttpError(400, 'Rating must be a whole number from 1 to 5.');
  const exists = await db.query('SELECT 1 FROM stores WHERE id = $1', [storeId]);
  if (!exists.rows[0]) throw new HttpError(404, 'Store not found.');
  await db.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating, updated_at = now()`,
    [req.user.id, storeId, rating]
  );
  const [store] = await fetchStores(req.user.id, {}, storeId);
  res.json(store);
}));

module.exports = router;
