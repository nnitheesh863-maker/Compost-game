import { asyncHandler } from '../middleware/errorHandler.js';
import { gameService } from '../services/gameService.js';

export const getLevels = asyncHandler(async (_req, res) => {
  const levels = gameService.getLevels();
  res.json({ status: 'ok', levels });
});
