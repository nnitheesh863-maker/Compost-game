import { Router } from 'express';
import { getLevels } from '../controllers/levelController.js';

const router = Router();

router.get('/levels', getLevels);

export default router;
