import * as Match from '../models/matches.model.js';
import { getPaginationParams } from '../utils/pagination.js';
import * as Stand from '../models/standings.model.js';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req);
    const { league_id, category_id, team_id } = req.query;
    const [items, total] = await Promise.all([
      Match.findAll({ limit, offset, league_id, category_id, team_id }),
      Match.count({ league_id, category_id, team_id })
    ]);
    res.json({ items, total, limit, offset });
  } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    const { league_id, category_id, home_team_id, away_team_id, venue_id, starts_at, referee_name } = req.body;
    if (!league_id || !category_id || !home_team_id || !away_team_id) { res.status(400); throw new Error('league_id, category_id, home_team_id y away_team_id son requeridos'); }
    const item = await Match.create({ league_id, category_id, home_team_id, away_team_id, venue_id, starts_at, referee_name });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function getById(req, res, next) {
  try {
    const item = await Match.findById(req.params.id);
    if (!item) { res.status(404); throw new Error('Partido no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const before = await Match.findById(req.params.id);
    if (!before) { res.status(404); throw new Error('Partido no encontrado'); }

    const updated = await Match.update(req.params.id, req.body);

    // Si el partido quedó finalizado (y antes no lo estaba), recalcula
    const becameFinal =
      updated?.status === 'finalizado' && before?.status !== 'finalizado';

    if (becameFinal) {
      await Stand.recalculate({ league_id: updated.league_id, category_id: updated.category_id });
    }

    res.json(updated);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const ok = await Match.remove(req.params.id);
    if (!ok) { res.status(404); throw new Error('Partido no encontrado'); }
    res.json({ ok: true });
  } catch (e) { next(e); }
}
