import { AuthRequest } from '../../middleware/auth.middleware.js';
import { Response } from 'express';

export function getProfile(req: AuthRequest, res: Response) {
  res.json({
    message: 'Protected profile',
    user: req.user,
  });
}
