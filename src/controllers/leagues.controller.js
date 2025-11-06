import * as League from '../models/leagues.model.js';
import { getPaginationParams } from '../utils/pagination.js';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req);
    const [items, total] = await Promise.all([
      League.findAll({ limit, offset }),
      League.count()
    ]);
    res.json({ items, total, limit, offset });
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { name, season, rules_url, status } = req.body;
    if (!name) { res.status(400); throw new Error('name es requerido'); }
    const league = await League.create({ name, season, rules_url, status });
    res.status(201).json(league);
  } catch (err) { next(err); }
}

export async function getById(req, res, next) {
  try {
    const league = await League.findById(req.params.id);
    if (!league) { res.status(404); throw new Error('Liga no encontrada'); }
    res.json(league);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const league = await League.update(req.params.id, req.body);
    if (!league) { res.status(404); throw new Error('Liga no encontrada'); }
    res.json(league);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    const ok = await League.remove(req.params.id);
    if (!ok) { res.status(404); throw new Error('Liga no encontrada'); }
    res.json({ ok: true });
  } catch (err) { next(err); }
}
