import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { getProfile } from './user.controller';

const router = Router();

router.get('/profile', requireAuth, getProfile);

export default router;
