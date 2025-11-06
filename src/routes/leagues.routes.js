import { Router } from 'express';
import * as LeagueController from '../controllers/leagues.controller.js';

const router = Router();

router.get('/', LeagueController.list);
router.post('/', LeagueController.create);
router.get('/:id', LeagueController.getById);
router.patch('/:id', LeagueController.update);
router.delete('/:id', LeagueController.remove);

export default router;
