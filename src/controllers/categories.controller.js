import * as Category from '../models/categories.model.js';
import { getPaginationParams } from '../utils/pagination.js';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req);
    const [items, total] = await Promise.all([
      Category.findAll({ limit, offset }),
      Category.count()
    ]);
    res.json({ items, total, limit, offset });
  } catch (err) { next(err); }
}

export async function create(req, res, next) {
  try {
    const { league_id, name, gender, age_limit, capacity } = req.body;
    if (!league_id || !name) { res.status(400); throw new Error('league_id y name son requeridos'); }
    const category = await Category.create({ league_id, name, gender, age_limit, capacity });
    res.status(201).json(category);
  } catch (err) { next(err); }
}

export async function getById(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) { res.status(404); throw new Error('Categoría no encontrada'); }
    res.json(category);
  } catch (err) { next(err); }
}

export async function update(req, res, next) {
  try {
    const category = await Category.update(req.params.id, req.body);
    if (!category) { res.status(404); throw new Error('Categoría no encontrada'); }
    res.json(category);
  } catch (err) { next(err); }
}

export async function remove(req, res, next) {
  try {
    const ok = await Category.remove(req.params.id);
    if (!ok) { res.status(404); throw new Error('Categoría no encontrada'); }
    res.json({ ok: true });
  } catch (err) { next(err); }
}