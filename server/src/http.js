class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Escape LIKE wildcards so user input is matched literally.
const like = (v) => `%${String(v).replace(/[\\%_]/g, '\\$&')}%`;

// Builds a WHERE clause of ILIKE filters. `cols` maps query keys to SQL columns.
function buildWhere(q, cols, params = [], extra = []) {
  const conds = [...extra];
  for (const [key, col] of Object.entries(cols)) {
    if (q[key]) {
      params.push(like(q[key]));
      conds.push(`${col} ILIKE $${params.length}`);
    }
  }
  return { where: conds.length ? `WHERE ${conds.join(' AND ')}` : '', params };
}

function buildOrder(q, allowed, fallback) {
  const col = allowed[q.sortBy] || allowed[fallback];
  const dir = q.order === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${col} ${dir} NULLS LAST, 1 ASC`;
}

const parseId = (v) => {
  if (!/^\d+$/.test(String(v))) throw new HttpError(400, 'Invalid id.');
  return Number(v);
};

module.exports = { HttpError, wrap, buildWhere, buildOrder, parseId };
