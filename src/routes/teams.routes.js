import { Router } from 'express';
import * as TeamController from '../controllers/teams.controller.js';
import { authRequired, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// Autenticado: todos pueden consultar; admin ve todos, delegate ve los suyos
router.get('/', authRequired, TeamController.list);
router.get('/:id', authRequired, TeamController.getById);

// Solo delegados pueden operar equipos
router.post('/', authRequired, requireRole('delegate'), TeamController.create);
router.patch('/:id', authRequired, requireRole('delegate'), TeamController.update);
router.delete('/:id', authRequired, requireRole('delegate'), TeamController.remove);

export default router;
