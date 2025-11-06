import * as Player from '../models/players.model.js';
import { getPaginationParams } from '../utils/pagination.js';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req, 20, 100);
    const { search } = req.query; // <-- NUEVO
    const [items, total] = await Promise.all([
      Player.findAll({ limit, offset, search }),
      Player.count({ search })
    ]);
    res.json({ items, total, limit, offset });
  } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    const { display_name, birthdate, position, photo_url } = req.body;
    if (!display_name) { res.status(400); throw new Error('display_name es requerido'); }
    const item = await Player.create({ display_name, birthdate, position, photo_url });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function getById(req, res, next) {
  try {
    const item = await Player.findById(req.params.id);
    if (!item) { res.status(404); throw new Error('Jugador no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const item = await Player.update(req.params.id, req.body);
    if (!item) { res.status(404); throw new Error('Jugador no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const ok = await Player.remove(req.params.id);
    if (!ok) { res.status(404); throw new Error('Jugador no encontrado'); }
    res.json({ ok: true });
  } catch (e) { next(e); }
}


// export async function list(req, res, next) {
//   try {
//     const { limit, offset } = getPaginationParams(req);
//     const [items, total] = await Promise.all([Player.findAll({ limit, offset }), Player.count()]);
//     res.json({ items, total, limit, offset });
//   } catch (e) { next(e); }
// }