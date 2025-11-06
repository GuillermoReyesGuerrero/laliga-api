import pool from '../config/db.js';

export async function findAll({ limit = 20, offset = 0, search } = {}) {
  let sql = 'SELECT * FROM players';
  const params = [];
  if (search) {
    sql += ' WHERE display_name LIKE ?';
    params.push(`%${search}%`);
  }
  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);
  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function count({ search } = {}) {
  let sql = 'SELECT COUNT(*) AS total FROM players';
  const params = [];
  if (search) {
    sql += ' WHERE display_name LIKE ?';
    params.push(`%${search}%`);
  }
  const [rows] = await pool.query(sql, params);
  return rows[0].total;
}

export async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM players WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function create({ display_name, birthdate = null, position = null, photo_url = null }) {
  const [res] = await pool.query(
    'INSERT INTO players (display_name, birthdate, position, photo_url) VALUES (?, ?, ?, ?)',
    [display_name, birthdate, position, photo_url]
  );
  return findById(res.insertId);
}

export async function update(id, { display_name, birthdate, position, photo_url }) {
  const current = await findById(id);
  if (!current) return null;
  await pool.query(
    'UPDATE players SET display_name=?, birthdate=?, position=?, photo_url=? WHERE id=?',
    [
      display_name ?? current.display_name,
      birthdate ?? current.birthdate,
      position ?? current.position,
      photo_url ?? current.photo_url,
      id
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM players WHERE id=?', [id]);
  return res.affectedRows > 0;
}

// export async function findAll({ limit = 20, offset = 0 } = {}) {
//   const [rows] = await pool.query(
//     'SELECT * FROM players ORDER BY created_at DESC LIMIT ? OFFSET ?', [limit, offset]
//   );
//   return rows;
// }

// export async function count() {
//   const [rows] = await pool.query('SELECT COUNT(*) AS total FROM players');
//   return rows[0].total;
// }
