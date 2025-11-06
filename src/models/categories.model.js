import pool from '../config/db.js';

export async function findAll({ limit = 20, offset = 0 } = {}) {
  const [rows] = await pool.query(
    'SELECT * FROM categories ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [limit, offset]
  );
  return rows;
}

export async function count() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM categories');
  return rows[0].total;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create({ league_id, name, gender = null, age_limit = null, capacity = null }) {
  const [result] = await pool.query(
    'INSERT INTO categories (league_id, name, gender, age_limit, capacity) VALUES (?, ?, ?, ?, ?)',
    [league_id, name, gender, age_limit, capacity]
  );
  return findById(result.insertId);
}

export async function update(id, { league_id, name, gender, age_limit, capacity }) {
  const current = await findById(id);
  if (!current) return null;
  await pool.query(
    'UPDATE categories SET league_id=?, name=?, gender=?, age_limit=?, capacity=? WHERE id=?',
    [
      league_id ?? current.league_id,
      name ?? current.name,
      gender ?? current.gender,
      age_limit ?? current.age_limit,
      capacity ?? current.capacity,
      id
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM categories WHERE id=?', [id]);
  return res.affectedRows > 0;
}
