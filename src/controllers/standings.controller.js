import * as Stand from '../models/standings.model.js';

export async function getByLeagueCategory(req, res, next) {
  try {
    const { league_id, category_id } = req.query;
    if (!league_id || !category_id) { res.status(400); throw new Error('league_id y category_id son requeridos'); }
    const rows = await Stand.get({ league_id, category_id });
    res.json({ items: rows });
  } catch (e) { next(e); }
}

export async function recalculate(req, res, next) {
  try {
    const { league_id, category_id } = req.body;
    if (!league_id || !category_id) { res.status(400); throw new Error('league_id y category_id son requeridos'); }
    await Stand.recalculate({ league_id, category_id });
    const rows = await Stand.get({ league_id, category_id });
    res.json({ ok: true, items: rows });
  } catch (e) { next(e); }
}
