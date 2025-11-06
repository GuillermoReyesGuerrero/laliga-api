import { Router } from 'express';
import * as MatchController from '../controllers/matches.controller.js';
import * as EventController from '../controllers/matchEvents.controller.js';
import { authRequired, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// Consultas: autenticado (admin y delegados)
router.get('/', authRequired, MatchController.list);
router.get('/:id', authRequired, MatchController.getById);
router.get('/:id/events', authRequired, EventController.listByMatch);

// Operación de partidos: SOLO admin
router.post('/', authRequired, requireRole('admin'), MatchController.create);
router.patch('/:id', authRequired, requireRole('admin'), MatchController.update);
router.delete('/:id', authRequired, requireRole('admin'), MatchController.remove);

// Eventos del partido: SOLO admin (si quieres permitir delegado, cambia requireRole)
router.post('/:id/events', authRequired, requireRole('admin'), EventController.createForMatch);

export default router;
