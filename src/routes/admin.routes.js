import { Router } from 'express';
import { register } from '../controllers/auth.controller.js';
import { authRequired, requireRole } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/users/register', authRequired, requireRole('admin'), register);

export default router;
