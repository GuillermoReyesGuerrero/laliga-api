import { Router } from 'express';
import * as CategoryController from '../controllers/categories.controller.js';

const router = Router();

router.get('/', CategoryController.list);
router.post('/', CategoryController.create);
router.get('/:id', CategoryController.getById);
router.patch('/:id', CategoryController.update);
router.delete('/:id', CategoryController.remove);

export default router;
