import * as Users from '../models/users.model.js';
import { getPaginationParams } from '../utils/pagination.js';
import bcrypt from 'bcryptjs';

export async function list(req, res, next) {
  try {
    const { limit, offset } = getPaginationParams(req);
    const [items, total] = await Promise.all([Users.findAll({ limit, offset }), Users.count()]);
    res.json({ items, total, limit, offset });
  } catch (e) { next(e); }
}

export async function getById(req, res, next) {
  try {
    const item = await Users.findById(req.params.id);
    if (!item) { res.status(404); throw new Error('Usuario no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function create(req, res, next) {
  try {
    // Solo admin entra aquí por router.use(authRequired, requireRole('admin'))
    const { username, email, password, role = 'delegate', active = 1 } = req.body;
    if (!username || !password) { res.status(400); throw new Error('username y password son requeridos'); }

    // Política: si ya hay admin en BD, NO permitir crear otro
    if (role === 'admin' && await existsAdmin()) {
      res.status(400);
      throw new Error('Ya existe un admin. Solo se permiten delegados.');
    }

    const hash = await bcrypt.hash(password, 10);
    const item = await Users.create({ username, email, password_hash: hash, role, active });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function update(req, res, next) {
  try {
    const { password, ...rest } = req.body;
    let payload = { ...rest };
    if (password) {
      payload.password_hash = await bcrypt.hash(password, 10);
    }
    const item = await Users.update(req.params.id, payload);
    if (!item) { res.status(404); throw new Error('Usuario no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function remove(req, res, next) {
  try {
    const ok = await Users.remove(req.params.id);
    if (!ok) { res.status(404); throw new Error('Usuario no encontrado'); }
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function existsAdmin() {
  const countAdmin = await Users.countByRole('admin');
  return countAdmin > 0;
}
