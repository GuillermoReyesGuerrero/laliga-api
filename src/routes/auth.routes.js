import { Router } from 'express';
import * as Auth from '../controllers/auth.controller.js';
import { authRequired } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', Auth.login);
router.get('/me', authRequired, Auth.me);

export default router;
