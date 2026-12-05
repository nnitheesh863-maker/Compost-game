import { Router } from 'express';
import { submitScore, getLeaderboard } from '../controllers/scoreController.js';
import { validate, submitScoreSchema } from '../middleware/validation.js';

const router = Router();

router.post('/scores', validate(submitScoreSchema), submitScore);
router.get('/leaderboard', getLeaderboard);

export default router;
