import { Router } from 'express';
import * as StandController from '../controllers/standings.controller.js';

const router = Router();

// Obtener tabla por liga/categoría
router.get('/', StandController.getByLeagueCategory); // ?league_id=&category_id=

// Recalcular (útil por si editaste resultados)
router.post('/recalc', StandController.recalculate);  // { league_id, category_id }

export default router;
