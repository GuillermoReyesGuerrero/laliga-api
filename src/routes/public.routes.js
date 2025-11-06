import { Router } from 'express';
import * as Public from '../controllers/public.controller.js';

const router = Router();

/**
 * Rutas públicas (sin auth)
 * - Jornada / rol de juegos
 * - Detalle de partido
 * - Tabla de posiciones
 * - (Opcional) catálogo de ligas/categorías
 */

// Jornada (con filtros opcionales)
router.get('/matches', Public.listMatches);        // ?league_id=&category_id=&date_from=YYYY-MM-DD&date_to=YYYY-MM-DD&live_only=1
router.get('/matches/:id', Public.getMatchById);

// Tabla de posiciones
router.get('/standings', Public.getStandings);     // ?league_id=&category_id=

// Catálogos básicos (opcionales pero útiles)
router.get('/leagues', Public.listLeagues);
router.get('/leagues/:leagueId/categories', Public.listCategoriesByLeague);

export default router;
