import { Router } from 'express';
import { getPlayer, saveProgress, getProgress } from '../controllers/playerController.js';
import { validate, saveProgressSchema } from '../middleware/validation.js';

const router = Router();

router.get('/player/:id', getPlayer);
router.post('/progress', validate(saveProgressSchema), saveProgress);
router.get('/progress/:playerId', getProgress);

export default router;
