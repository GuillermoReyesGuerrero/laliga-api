import * as TP from '../models/teamPlayers.model.js';
import * as Team from '../models/teams.model.js';

async function assertOwnership(req) {
  if (req.user?.role !== 'delegate') return; // admin ya está bloqueado por rutas para operar
  const team = await Team.findById(req.params.teamId);
  if (!team) { const err = new Error('Equipo no encontrado'); err.status = 404; throw err; }
  if (team.coach_user_id !== req.user.id) { const err = new Error('No autorizado'); err.status = 403; throw err; }
}

export async function listByTeam(req, res, next) {
  try {
    // Delegado solo puede ver si es suyo; admin también puede ver (authRequired en ruta)
    if (req.user?.role === 'delegate') await assertOwnership(req);
    const items = await TP.findByTeam(parseInt(req.params.teamId, 10));
    res.json({ items });
  } catch (e) { next(e); }
}

export async function addToTeam(req, res, next) {
  try {
    await assertOwnership(req);
    const teamId = parseInt(req.params.teamId, 10);
    const { player_id, jersey, status } = req.body;
    if (!player_id) { res.status(400); throw new Error('player_id es requerido'); }
    const item = await TP.add({ team_id: teamId, player_id, jersey, status });
    res.status(201).json(item);
  } catch (e) { next(e); }
}

export async function updateMember(req, res, next) {
  try {
    await assertOwnership(req);
    const teamId = parseInt(req.params.teamId, 10);
    const playerId = parseInt(req.params.playerId, 10);
    const item = await TP.update({ team_id: teamId, player_id: playerId, ...req.body });
    if (!item) { res.status(404); throw new Error('Miembro no encontrado'); }
    res.json(item);
  } catch (e) { next(e); }
}

export async function removeMember(req, res, next) {
  try {
    await assertOwnership(req);
    const teamId = parseInt(req.params.teamId, 10);
    const playerId = parseInt(req.params.playerId, 10);
    const ok = await TP.remove({ team_id: teamId, player_id: playerId });
    if (!ok) { res.status(404); throw new Error('Miembro no encontrado'); }
    res.json({ ok });
  } catch (e) { next(e); }
}
