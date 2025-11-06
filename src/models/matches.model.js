import pool from '../config/db.js';

export async function findAll({ limit = 20, offset = 0, league_id, category_id, team_id, date_from, date_to, live_only } = {}) {
  let sql = `
    SELECT m.*,
      ht.name AS home_team_name, at.name AS away_team_name,
      v.name AS venue_name
    FROM matches m
    JOIN teams ht ON ht.id = m.home_team_id
    JOIN teams at ON at.id = m.away_team_id
    LEFT JOIN venues v ON v.id = m.venue_id
    WHERE 1=1`;
  const params = [];

  if (league_id)   { sql += ' AND m.league_id = ?'; params.push(league_id); }
  if (category_id) { sql += ' AND m.category_id = ?'; params.push(category_id); }
  if (team_id)     { sql += ' AND (m.home_team_id = ? OR m.away_team_id = ?)'; params.push(team_id, team_id); }
  if (live_only)   { sql += " AND m.status = 'en_juego'"; }
  if (date_from)   { sql += ' AND m.starts_at >= ?'; params.push(`${date_from} 00:00:00`); }
  if (date_to)     { sql += ' AND m.starts_at <= ?'; params.push(`${date_to} 23:59:59`); }

  sql += ' ORDER BY m.starts_at IS NULL, m.starts_at ASC, m.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function count({ league_id, category_id, team_id, date_from, date_to, live_only } = {}) {
  let sql = 'SELECT COUNT(*) AS total FROM matches m WHERE 1=1';
  const params = [];
  if (league_id)   { sql += ' AND m.league_id = ?'; params.push(league_id); }
  if (category_id) { sql += ' AND m.category_id = ?'; params.push(category_id); }
  if (team_id)     { sql += ' AND (m.home_team_id = ? OR m.away_team_id = ?)'; params.push(team_id, team_id); }
  if (live_only)   { sql += " AND m.status = 'en_juego'"; }
  if (date_from)   { sql += ' AND m.starts_at >= ?'; params.push(`${date_from} 00:00:00`); }
  if (date_to)     { sql += ' AND m.starts_at <= ?'; params.push(`${date_to} 23:59:59`); }

  const [rows] = await pool.query(sql, params);
  return rows[0].total;
}

export async function findById(id) {
  const [rows] = await pool.query(
    `SELECT m.*, 
      ht.name AS home_team_name, at.name AS away_team_name,
      v.name AS venue_name
     FROM matches m
     JOIN teams ht ON ht.id = m.home_team_id
     JOIN teams at ON at.id = m.away_team_id
     LEFT JOIN venues v ON v.id = m.venue_id
     WHERE m.id = ?`, [id]
  );
  return rows[0] || null;
}

export async function create({ league_id, category_id, home_team_id, away_team_id, venue_id = null, starts_at = null, referee_name = null }) {
  const [res] = await pool.query(
    `INSERT INTO matches (league_id, category_id, home_team_id, away_team_id, venue_id, starts_at, referee_name)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [league_id, category_id, home_team_id, away_team_id, venue_id, starts_at, referee_name]
  );
  return findById(res.insertId);
}

export async function update(id, { league_id, category_id, home_team_id, away_team_id, venue_id, starts_at, referee_name, status, home_score, away_score }) {
  const current = await findById(id);
  if (!current) return null;
  await pool.query(
    `UPDATE matches SET 
      league_id=?, category_id=?, home_team_id=?, away_team_id=?,
      venue_id=?, starts_at=?, referee_name=?, status=?, home_score=?, away_score=?
     WHERE id=?`,
    [
      league_id ?? current.league_id,
      category_id ?? current.category_id,
      home_team_id ?? current.home_team_id,
      away_team_id ?? current.away_team_id,
      venue_id ?? current.venue_id,
      starts_at ?? current.starts_at,
      referee_name ?? current.referee_name,
      status ?? current.status,
      home_score ?? current.home_score,
      away_score ?? current.away_score,
      id
    ]
  );
  return findById(id);
}

export async function remove(id) {
  const [res] = await pool.query('DELETE FROM matches WHERE id=?', [id]);
  return res.affectedRows > 0;
}

// export async function findAll({ limit = 20, offset = 0, league_id, category_id, team_id } = {}) {
//   let sql = `
//     SELECT m.*, 
//       ht.name AS home_team_name, at.name AS away_team_name,
//       v.name AS venue_name
//     FROM matches m
//     JOIN teams ht ON ht.id = m.home_team_id
//     JOIN teams at ON at.id = m.away_team_id
//     LEFT JOIN venues v ON v.id = m.venue_id
//     WHERE 1=1`;
//   const params = [];
//   if (league_id) { sql += ' AND m.league_id = ?'; params.push(league_id); }
//   if (category_id) { sql += ' AND m.category_id = ?'; params.push(category_id); }
//   if (team_id) { sql += ' AND (m.home_team_id = ? OR m.away_team_id = ?)'; params.push(team_id, team_id); }
//   sql += ' ORDER BY m.starts_at IS NULL, m.starts_at ASC, m.created_at DESC LIMIT ? OFFSET ?';
//   params.push(limit, offset);
//   const [rows] = await pool.query(sql, params);
//   return rows;
// }

// export async function count({ league_id, category_id, team_id } = {}) {
//   let sql = 'SELECT COUNT(*) AS total FROM matches m WHERE 1=1';
//   const params = [];
//   if (league_id) { sql += ' AND m.league_id = ?'; params.push(league_id); }
//   if (category_id) { sql += ' AND m.category_id = ?'; params.push(category_id); }
//   if (team_id) { sql += ' AND (m.home_team_id = ? OR m.away_team_id = ?)'; params.push(team_id, team_id); }
//   const [rows] = await pool.query(sql, params);
//   return rows[0].total;
// }
