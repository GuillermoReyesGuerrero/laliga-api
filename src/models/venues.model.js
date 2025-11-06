import pool from '../config/db.js';

export async function findAll({ limit = 20, offset = 0 } = {}) {
  const [rows] = await pool.query(
    'SELECT * FROM venues ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]
  );
  return rows;
}

export async function count() {
  const [rows] = await pool.query('SELECT COUNT(*) AS total FROM venues');
  return rows[0].total;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM venues WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create({ name, address = null, lat = null, lng = null }) {
  const [res] = await pool.query(
    'INSERT INTO venues (name, address, lat, lng) VALUES (?, ?, ?, ?)',
    [name, address, lat, lng]
  );
  return findById(res.insertId);
}

export async function update(id, { name, address, lat, lng }) {
  const current = await findById(id);
  if (!current) return null;
  await pool.query(
    'UPDATE venues SET name=?, address=?, lat=?, lng=? WHERE id=?',
    [
      name ?? current.name,
      address ?? current.address,
      lat ?? current.lat,
      lng ?? current.lng,
      id
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM venues WHERE id=?', [id]);
  return res.affectedRows > 0;
}
