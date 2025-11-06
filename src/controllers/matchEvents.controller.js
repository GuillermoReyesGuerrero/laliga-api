import * as Event from '../models/matchEvents.model.js';

export async function listByMatch(req, res, next) {
  try {
    const items = await Event.findByMatchId(req.params.id);
    res.json({ items });
  } catch (e) { next(e); }
}

export async function createForMatch(req, res, next) {
  try {
    const match_id = parseInt(req.params.id, 10);
    const { minute, type, player_name, notes } = req.body;
    if (!match_id || !minute || !type) { res.status(400); throw new Error('match_id (en la URL), minute y type son requeridos'); }
    const item = await Event.create({ match_id, minute, type, player_name, notes });
    res.status(201).json(item);
  } catch (e) { next(e); }
}
