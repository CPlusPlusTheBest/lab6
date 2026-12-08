// All SQL queries to the links table. Values are passed as parameters ($1, $2),
// pg-promise escapes them, so SQL injection is impossible.
const { db } = require('./db');

const COLUMNS = 'code, url, clicks, created_at, updated_at';

// PostgreSQL error code for a UNIQUE / PRIMARY KEY violation
const UNIQUE_VIOLATION = '23505';

function create(code, url) {
  return db.one(`INSERT INTO links (code, url) VALUES ($1, $2) RETURNING ${COLUMNS}`, [code, url]);
}

function findByCode(code) {
  return db.oneOrNone(`SELECT ${COLUMNS} FROM links WHERE code = $1`, [code]);
}

// Both queries run on one connection (task)
function list(limit, offset) {
  return db.task(async (t) => {
    const total = await t.one('SELECT count(*)::int AS total FROM links', [], (row) => row.total);
    const rows = await t.any(
      `SELECT ${COLUMNS} FROM links ORDER BY created_at DESC, code LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return { rows, total };
  });
}

function updateUrl(code, url) {
  return db.oneOrNone(
    `UPDATE links SET url = $2, updated_at = now() WHERE code = $1 RETURNING ${COLUMNS}`,
    [code, url],
  );
}

// Returns the number of deleted rows (0 or 1)
function remove(code) {
  return db.result('DELETE FROM links WHERE code = $1', [code], (r) => r.rowCount);
}

// One atomic query: increments the counter and returns the target URL.
// Parallel clicks are not lost, because the row is locked by UPDATE.
function registerClick(code) {
  return db.oneOrNone('UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING url', [code]);
}

module.exports = { create, findByCode, list, updateUrl, remove, registerClick, UNIQUE_VIOLATION };
