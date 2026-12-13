# Shelf Ratings: store rating web app

Stack: **Express** + **PostgreSQL** (backend), **React (Vite)** (frontend). One login for all roles; the UI and API change by role.

## Setup

1. Create a PostgreSQL database:  `createdb store_ratings`
2. Backend:
   ```bash
   cd server
   cp .env.example .env        # edit DATABASE_URL and JWT_SECRET
   npm install
   npm run db:init             # creates tables
   npm run db:seed             # optional: demo admin, owner, user, store
   npm run dev                 # http://localhost:4000
   ```
3. Frontend (second terminal):
   ```bash
   cd client
   npm install
   npm run dev                 # http://localhost:5173 (proxies /api to :4000)
   ```

## Demo logins (after `db:seed`)

| Role | Email | Password |
|---|---|---|
| System Administrator | admin@example.com | Admin@1234 |
| Store Owner | owner@example.com | Owner@1234 |
| Normal User | user@example.com | User@1234 |

## What each role can do

- **System Administrator**: dashboard (total users, stores, ratings); add users (any role), add stores (optionally linked to a store owner); list/filter/sort users and stores; open a user's details (store owners show their store rating); change password; log out.
- **Normal User**: sign up, log in, change password, list stores, search by name and address, see overall rating and their own rating, submit or modify a 1-5 rating; log out.
- **Store Owner**: log in, change password, see the average rating and the list of users who rated their store; log out.

## Validation (client and server)

- Name: 20-60 characters. Address: max 400. Email: standard format.
- Password: 8-16 characters, at least one uppercase letter and one special character.
- The Name rule is applied to store names too. To relax it for stores, change `rules.name` usage in `server/src/routes/admin.js` and the `CHECK` on `stores.name` in `schema.sql`.

## Design notes

- Passwords hashed with bcrypt; JWT auth (8h); role checks on every protected route; parameterised SQL only; sort columns whitelisted; LIKE wildcards escaped.
- Schema: `users`, `stores`, `ratings`. `ratings` has `UNIQUE(user_id, store_id)` so each user has one rating per store (modifying it updates the row). Emails are unique case-insensitively. A store owner owns at most one store.
- All tables sort ascending/descending by clicking a column header. Filters apply on Name, Email, Address and Role.

## API summary

`POST /api/auth/signup|login`, `PUT /api/auth/password`,
`GET /api/admin/stats|users|users/:id|stores|store-owners`, `POST /api/admin/users|stores`,
`GET /api/stores`, `PUT /api/stores/:id/rating`, `GET /api/owner/dashboard`.
