import { Router } from 'express';
import * as PlayerController from '../controllers/players.controller.js';

const router = Router();

router.get('/', PlayerController.list);
router.post('/', PlayerController.create);
router.get('/:id', PlayerController.getById);
router.patch('/:id', PlayerController.update);
router.delete('/:id', PlayerController.remove);

export default router;
