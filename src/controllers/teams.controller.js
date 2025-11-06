import * as Team from '../models/teams.model.js';
import { getPaginationParams } from '../utils/pagination.js';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req);
    const { league_id, category_id } = req.query;

    // Delegado solo ve sus equipos
    let ownerUserId = null;
    if (req.user?.role === 'delegate') ownerUserId = req.user.id;

    const [items, total] = await Promise.all([
      Team.findAll({ limit, offset, league_id, category_id, ownerUserId }),
      Team.count({ league_id, category_id, ownerUserId })
    ]);

    res.json({ items, total, limit, offset });
  } catch (e) { next(e); }
}

export async function getById(req, res, next) {
  try {
    const item = await Team.findById(req.params.id);
    if (!item) { res.status(404); throw new Error('Equipo no encontrado'); }

    if (req.user?.role === 'delegate' && item.coach_user_id !== req.user.id) {
      res.status(403); throw new Error('No autorizado');
    }

    res.json(item);
  } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    const { league_id, category_id, name, coach_name, status } = req.body;
    if (!league_id || !category_id || !name) { res.status(400); throw new Error('league_id, category_id y name son requeridos'); }

    // En modo delegado, el dueño es el usuario que crea
    const coach_user_id = req.user?.role === 'delegate' ? req.user.id : req.body.coach_user_id ?? null;

    const item = await Team.create({ league_id, category_id, name, coach_name, coach_user_id, status });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) { res.status(404); throw new Error('Equipo no encontrado'); }

    if (req.user?.role === 'delegate' && team.coach_user_id !== req.user.id) {
      res.status(403); throw new Error('No autorizado');
    }

    const item = await Team.update(req.params.id, req.body);
    res.json(item);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) { res.status(404); throw new Error('Equipo no encontrado'); }

    if (req.user?.role === 'delegate' && team.coach_user_id !== req.user.id) {
      res.status(403); throw new Error('No autorizado');
    }

    const ok = await Team.remove(req.params.id);
    res.json({ ok });
  } catch (e) { next(e); }
}
