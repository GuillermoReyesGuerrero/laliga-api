import * as Match from '../models/matches.model.js';
import * as Stand from '../models/standings.model.js';
import pool from '../config/db.js'; // para consultas simples de catálogos

export async function listMatches(req, res, next) {
  try {
    // filtros públicos
    const { league_id, category_id, team_id, date_from, date_to, live_only } = req.query;
    const limit = Math.min(200, parseInt(req.query.limit || '100', 10)); // hard limit público
    const offset = Math.max(0, parseInt(req.query.offset || '0', 10));

    const [items, total] = await Promise.all([
      Match.findAll({ limit, offset, league_id, category_id, team_id, date_from, date_to, live_only }),
      Match.count({ league_id, category_id, team_id, date_from, date_to, live_only })
    ]);

    res.json({ items, total, limit, offset });
  } catch (e) { next(e); }
}

export async function getMatchById(req, res, next) {
  try {
    const item = await Match.findById(req.params.id);
    if (!item) { res.status(404); throw new Error('Partido no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function getStandings(req, res, next) {
  try {
    const { league_id, category_id } = req.query;
    if (!league_id || !category_id) { res.status(400); throw new Error('league_id y category_id son requeridos'); }
    const items = await Stand.get({ league_id, category_id });
    res.json({ items });
  } catch (e) { next(e); }
}

export async function listLeagues(_req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, season, status, created_at FROM leagues ORDER BY created_at DESC'
    );
    res.json({ items: rows });
  } catch (e) { next(e); }
}

export async function listCategoriesByLeague(req, res, next) {
  try {
    const { leagueId } = req.params;
    const [rows] = await pool.query(
      'SELECT id, league_id, name, gender, age_limit, capacity FROM categories WHERE league_id=? ORDER BY name ASC',
      [leagueId]
    );
    res.json({ items: rows });
  } catch (e) { next(e); }
}
