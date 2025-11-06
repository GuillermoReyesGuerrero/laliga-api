import * as Venue from '../models/venues.model.js';
import { getPaginationParams } from '../utils/pagination.js';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req);
    const [items, total] = await Promise.all([Venue.findAll({ limit, offset }), Venue.count()]);
    res.json({ items, total, limit, offset });
  } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    const { name, address, lat, lng } = req.body;
    if (!name) { res.status(400); throw new Error('name es requerido'); }
    const item = await Venue.create({ name, address, lat, lng });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function getById(req, res, next) {
  try {
    const item = await Venue.findById(req.params.id);
    if (!item) { res.status(404); throw new Error('Sede no encontrada'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const item = await Venue.update(req.params.id, req.body);
    if (!item) { res.status(404); throw new Error('Sede no encontrada'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const ok = await Venue.remove(req.params.id);
    if (!ok) { res.status(404); throw new Error('Sede no encontrada'); }
    res.json({ ok: true });
  } catch (e) { next(e); }
}
