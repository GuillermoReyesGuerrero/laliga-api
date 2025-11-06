import { Router } from 'express';
import * as Users from '../controllers/users.controller.js';
import { authRequired, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

// Solo admin puede gestionar usuarios
router.use(authRequired, requireRole('admin'));

router.get('/', Users.list);
router.post('/', Users.create);
router.get('/:id', Users.getById);
router.patch('/:id', Users.update);
router.delete('/:id', Users.remove);

export default router;
