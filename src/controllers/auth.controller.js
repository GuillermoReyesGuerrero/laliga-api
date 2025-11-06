import * as Users from '../models/users.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Login con username + password
 * Body: { username, password }
 */
export async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) { res.status(400); throw new Error('username y password son requeridos'); }

    const row = await Users.findByUsername(username);
    if (!row || !row.active) { res.status(401); throw new Error('Usuario no encontrado'); }

    console.log(row.password_hash);

    const ok = await bcrypt.compare(password, row.password_hash);
    if (!ok) { res.status(401); throw new Error('Credenciales inválidas'); }

    const token = signToken(row);
    res.json({ token, user: { id: row.id, username: row.username, email: row.email, role: row.role } });
  } catch (e) { next(e); }
}

/**
 * Alta de usuario (solo admin)
 * Body: { username, email?, password, role }  role in ['admin','organizer','coach','referee']
 */
export async function register(req, res, next) {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !password || !role) { res.status(400); throw new Error('username, password y role son requeridos'); }
    const exists = await Users.findByUsername(username);
    if (exists) { res.status(409); throw new Error('username ya existe'); }

    const hash = await bcrypt.hash(password, 10);
    const user = await Users.create({ username, email, password_hash: hash, role });
    res.status(201).json(user);
  } catch (e) { next(e); }
}

/** Devuelve el perfil del usuario autenticado */
export async function me(req, res, _next) {
  res.json({ id: req.user.id, username: req.user.username, role: req.user.role });
}
