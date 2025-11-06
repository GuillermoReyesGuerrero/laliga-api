import pool from '../config/db.js';

/**
 * Recalcula standings desde cero con base en matches FINALIZADOS.
 * Reglas: 3 puntos victoria, 1 empate, 0 derrota.
 */
export async function recalculate({ league_id, category_id }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Vacía standings de esa liga/categoría
    await conn.query(
      'DELETE FROM standings WHERE league_id=? AND category_id=?', [league_id, category_id]
    );

    // Construye agregados por equipo con partidos finalizados
    const [rows] = await conn.query(
      `SELECT
         t.id AS team_id,
         SUM(CASE WHEN (m.home_team_id = t.id OR m.away_team_id = t.id) THEN 1 ELSE 0 END) AS pj,
         SUM(CASE 
               WHEN (m.home_team_id = t.id AND m.home_score > m.away_score) OR
                    (m.away_team_id = t.id AND m.away_score > m.home_score)
               THEN 1 ELSE 0 END) AS g,
         SUM(CASE WHEN m.home_score = m.away_score THEN 1 ELSE 0 END) AS e,
         SUM(CASE 
               WHEN (m.home_team_id = t.id AND m.home_score < m.away_score) OR
                    (m.away_team_id = t.id AND m.away_score < m.home_score)
               THEN 1 ELSE 0 END) AS p,
         SUM(CASE WHEN m.home_team_id = t.id THEN m.home_score
                  WHEN m.away_team_id = t.id THEN m.away_score ELSE 0 END) AS gf,
         SUM(CASE WHEN m.home_team_id = t.id THEN m.away_score
                  WHEN m.away_team_id = t.id THEN m.home_score ELSE 0 END) AS gc
       FROM teams t
       JOIN matches m
         ON (m.league_id = ? AND m.category_id = ? AND m.status = 'finalizado'
             AND (m.home_team_id = t.id OR m.away_team_id = t.id))
       WHERE t.league_id = ? AND t.category_id = ?
       GROUP BY t.id`,
      [league_id, category_id, league_id, category_id]
    );

    // Inserta registros
    for (const r of rows) {
      const dg = (r.gf || 0) - (r.gc || 0);
      const pts = (r.g || 0) * 3 + (r.e || 0) * 1;
      await conn.query(
        `INSERT INTO standings
         (league_id, category_id, team_id, pj, g, e, p, gf, gc, dg, pts)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [league_id, category_id, r.team_id, r.pj||0, r.g||0, r.e||0, r.p||0, r.gf||0, r.gc||0, dg, pts]
      );
    }

    // Asegura filas para equipos sin partidos (pj=0)
    await conn.query(
      `INSERT IGNORE INTO standings (league_id, category_id, team_id, pj, g, e, p, gf, gc, dg, pts)
       SELECT ?, ?, t.id, 0,0,0,0,0,0,0,0
       FROM teams t
       WHERE t.league_id=? AND t.category_id=?`,
      [league_id, category_id, league_id, category_id]
    );

    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

export async function get({ league_id, category_id }) {
  const [rows] = await pool.query(
    `SELECT s.*, t.name AS team_name
     FROM standings s
     JOIN teams t ON t.id = s.team_id
     WHERE s.league_id=? AND s.category_id=?
     ORDER BY s.pts DESC, s.dg DESC, s.gf DESC, t.name ASC`,
    [league_id, category_id]
  );
  return rows;
}
