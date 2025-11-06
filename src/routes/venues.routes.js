import { Router } from 'express';
import * as VenueController from '../controllers/venues.controller.js';

const router = Router();

router.get('/', VenueController.list);
router.post('/', VenueController.create);
router.get('/:id', VenueController.getById);
router.patch('/:id', VenueController.update);
router.delete('/:id', VenueController.remove);

export default router;
