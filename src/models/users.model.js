import pool from '../config/db.js';

export async function findById(id) {
  const [rows] = await pool.query('SELECT id, username, email, role, active, created_at FROM users WHERE id=?', [id]);
  return rows[0] || null;
}

export async function findByUsername(username) {
  const [rows] = await pool.query('SELECT * FROM users WHERE username=?', [username]);
  return rows[0] || null;
}

export async function findAll({ limit = 50, offset = 0 } = {}) {
  const [rows] = await pool.query(
    'SELECT id, username, email, role, active, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [limit, offset]
  );
  return rows;
}

export async function count() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM users');
  return rows[0].total;
}

export async function create({ username, email = null, password_hash, role = 'organizer', active = 1 }) {
  const [res] = await pool.query(
    'INSERT INTO users (username, email, password_hash, role, active) VALUES (?, ?, ?, ?, ?)',
    [username, email, password_hash, role, active]
  );
  return findById(res.insertId);
}

export async function update(id, { username, email, role, active, password_hash }) {
  const current = await findById(id);
  if (!current) return null;

  // Si no se manda password_hash, no se toca
  const fields = [];
  const params = [];

  if (username !== undefined) { fields.push('username=?'); params.push(username); }
  if (email !== undefined)    { fields.push('email=?'); params.push(email); }
  if (role !== undefined)     { fields.push('role=?'); params.push(role); }
  if (active !== undefined)   { fields.push('active=?'); params.push(active); }
  if (password_hash)          { fields.push('password_hash=?'); params.push(password_hash); }

  if (!fields.length) return current;

  params.push(id);
  await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id=?`, params);
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM users WHERE id=?', [id]);
  return res.affectedRows > 0;
}

export async function countByRole(role) {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM users WHERE role=?', [role]);
  return rows[0]?.total || 0;
}
