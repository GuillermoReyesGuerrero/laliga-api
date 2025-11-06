import pool from '../config/db.js';

export async function findByTeam(team_id) {
  const [rows] = await pool.query(
    `SELECT tp.team_id, tp.player_id, tp.jersey, tp.status, p.display_name, p.position
     FROM team_players tp
     JOIN players p ON p.id = tp.player_id
     WHERE tp.team_id = ?
     ORDER BY tp.jersey IS NULL, tp.jersey ASC, p.display_name ASC`,
    [team_id]
  );
  return rows;
}

export async function add({ team_id, player_id, jersey = null, status = 'pendiente' }) {
  await pool.query(
    'INSERT INTO team_players (team_id, player_id, jersey, status) VALUES (?, ?, ?, ?)',
    [team_id, player_id, jersey, status]
  );
  const [rows] = await pool.query(
    `SELECT tp.team_id, tp.player_id, tp.jersey, tp.status, p.display_name, p.position
     FROM team_players tp JOIN players p ON p.id = tp.player_id
     WHERE tp.team_id=? AND tp.player_id=?`,
    [team_id, player_id]
  );
  return rows[0];
}

export async function update({ team_id, player_id, jersey, status }) {
  const [exists] = await pool.query(
    'SELECT 1 FROM team_players WHERE team_id=? AND player_id=?', [team_id, player_id]
  );
  if (!exists.length) return null;
  await pool.query(
    'UPDATE team_players SET jersey=?, status=? WHERE team_id=? AND player_id=?',
    [jersey, status, team_id, player_id]
  );
  const [rows] = await pool.query(
    `SELECT tp.team_id, tp.player_id, tp.jersey, tp.status, p.display_name, p.position
     FROM team_players tp JOIN players p ON p.id = tp.player_id
     WHERE tp.team_id=? AND tp.player_id=?`,
    [team_id, player_id]
  );
  return rows[0];
}

export async function remove({ team_id, player_id }) {
  const [res] = await pool.query('DELETE FROM team_players WHERE team_id=? AND player_id=?', [team_id, player_id]);
  return res.affectedRows > 0;
}
