import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import {
  create,
  getAll,
  getOne,
  update,
  remove,
} from './event.controller';

const router = Router();

router.get('/', getAll);
router.get('/:id', getOne);

router.post('/', requireAuth, create);
router.put('/:id', requireAuth, update);
router.delete('/:id', requireAuth, remove);

export default router;
