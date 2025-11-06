import { Router } from 'express';
import leagueRoutes from './leagues.routes.js';
import categoryRoutes from './categories.routes.js';
import venueRoutes from './venues.routes.js';
import teamRoutes from './teams.routes.js';
import matchRoutes from './matches.routes.js';
import playerRoutes from './players.routes.js';
import teamPlayersRoutes from './teamPlayers.routes.js';
import standingsRoutes from './standings.routes.js';
import authRoutes from './auth.routes.js';
import usersRoutes from './users.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

// Público (sin auth)
router.use('/public', publicRoutes);

// Privado (con auth)
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);

router.use('/leagues', leagueRoutes);
router.use('/categories', categoryRoutes);
router.use('/venues', venueRoutes);
router.use('/teams', teamRoutes);
router.use('/matches', matchRoutes);
router.use('/players', playerRoutes);
router.use('/', teamPlayersRoutes);          // /teams/:teamId/roster
router.use('/standings', standingsRoutes);

export default router;
