import { Router } from 'express';
import * as TPController from '../controllers/teamPlayers.controller.js';
import { authRequired, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// Ver roster (autenticado)
router.get('/teams/:teamId/roster', authRequired, TPController.listByTeam);

// Operar roster (solo delegados dueños del equipo)
router.post('/teams/:teamId/roster', authRequired, requireRole('delegate'), TPController.addToTeam);
router.patch('/teams/:teamId/roster/:playerId', authRequired, requireRole('delegate'), TPController.updateMember);
router.delete('/teams/:teamId/roster/:playerId', authRequired, requireRole('delegate'), TPController.removeMember);

export default router;
