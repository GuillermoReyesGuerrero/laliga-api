import pool from '../config/db.js';

export async function findByMatchId(match_id) {
  const [rows] = await pool.query(
    'SELECT * FROM match_events WHERE match_id = ? ORDER BY minute ASC, id ASC',
    [match_id]
  );
  return rows;
}

export async function create({ match_id, minute, type, player_name = null, notes = null }) {
  const [res] = await pool.query(
    'INSERT INTO match_events (match_id, minute, type, player_name, notes) VALUES (?, ?, ?, ?, ?)',
    [match_id, minute, type, player_name, notes]
  );
  const [row] = await pool.query('SELECT * FROM match_events WHERE id=?', [res.insertId]);
  return row[0];
}
