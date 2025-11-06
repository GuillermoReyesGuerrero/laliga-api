import pool from '../config/db.js';

export async function findAll({ limit = 20, offset = 0, league_id, category_id, ownerUserId } = {}) {
  let sql = 'SELECT * FROM teams WHERE 1=1';
  const params = [];
  if (league_id) { sql += ' AND league_id = ?'; params.push(league_id); }
  if (category_id) { sql += ' AND category_id = ?'; params.push(category_id); }
  if (ownerUserId) { sql += ' AND coach_user_id = ?'; params.push(ownerUserId); }
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function count({ league_id, category_id, ownerUserId } = {}) {
  let sql = 'SELECT COUNT(*) AS total FROM teams WHERE 1=1';
  const params = [];
  if (league_id) { sql += ' AND league_id = ?'; params.push(league_id); }
  if (category_id) { sql += ' AND category_id = ?'; params.push(category_id); }
  if (ownerUserId) { sql += ' AND coach_user_id = ?'; params.push(ownerUserId); }
  const [rows] = await pool.query(sql, params);
  return rows[0].total;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM teams WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create({ league_id, category_id, name, coach_name = null, coach_user_id = null, status = 'preinscrito' }) {
  const [res] = await pool.query(
    'INSERT INTO teams (league_id, category_id, name, coach_name, coach_user_id, status) VALUES (?, ?, ?, ?, ?, ?)',
    [league_id, category_id, name, coach_name, coach_user_id, status]
  );
  return findById(res.insertId);
}

export async function update(id, { league_id, category_id, name, coach_name, coach_user_id, status }) {
  const current = await findById(id);
  if (!current) return null;
  await pool.query(
    'UPDATE teams SET league_id=?, category_id=?, name=?, coach_name=?, coach_user_id=?, status=? WHERE id=?',
    [
      league_id ?? current.league_id,
      category_id ?? current.category_id,
      name ?? current.name,
      coach_name ?? current.coach_name,
      coach_user_id ?? current.coach_user_id,
      status ?? current.status,
      id
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM teams WHERE id=?', [id]);
  return res.affectedRows > 0;
}
