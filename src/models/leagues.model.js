import pool from '../config/db.js';

export async function findAll({ limit = 20, offset = 0 } = {}) {
  const [rows] = await pool.query(
    'SELECT * FROM leagues ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [limit, offset]
  );
  return rows;
}

export async function count() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM leagues');
  return rows[0].total;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM leagues WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create({ name, season = null, rules_url = null, status = 'draft' }) {
  const [result] = await pool.query(
    'INSERT INTO leagues (name, season, rules_url, status) VALUES (?, ?, ?, ?)',
    [name, season, rules_url, status]
  );
  return findById(result.insertId);
}

export async function update(id, { name, season, rules_url, status }) {
  const current = await findById(id);
  if (!current) return null;
  await pool.query(
    'UPDATE leagues SET name=?, season=?, rules_url=?, status=? WHERE id=?',
    [
      name ?? current.name,
      season ?? current.season,
      rules_url ?? current.rules_url,
      status ?? current.status,
      id
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM leagues WHERE id=?', [id]);
  return res.affectedRows > 0;
}
