// Creates a demo admin, store owner, normal user, one store and a rating.
const bcrypt = require('bcryptjs');
const db = require('../src/db');

async function upsertUser(name, email, password, address, role) {
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await db.query(
    `INSERT INTO users (name, email, password_hash, address, role) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (lower(email)) DO UPDATE SET role = EXCLUDED.role RETURNING id`,
    [name, email, hash, address, role]
  );
  return rows[0].id;
}

(async () => {
  await upsertUser('System Administrator', 'admin@example.com', 'Admin@1234', '1 Admin Street, Jaipur', 'ADMIN');
  const ownerId = await upsertUser('Demo Store Owner Account', 'owner@example.com', 'Owner@1234', '12 Market Road, Jaipur', 'STORE_OWNER');
  const userId = await upsertUser('Demo Normal User Account', 'user@example.com', 'User@1234', '8 Residency Lane, Jaipur', 'USER');
  const store = await db.query(
    `INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4)
     ON CONFLICT (lower(email)) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
    ['Corner Grocery Superstore', 'hello@cornergrocery.example', '12 Market Road, Jaipur', ownerId]
  );
  await db.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,4) ON CONFLICT (user_id, store_id) DO NOTHING`,
    [userId, store.rows[0].id]
  );
  console.log('Seeded. Logins: admin@example.com / Admin@1234, owner@example.com / Owner@1234, user@example.com / User@1234');
  await db.pool.end();
})().catch((e) => { console.error(e); process.exit(1); });
