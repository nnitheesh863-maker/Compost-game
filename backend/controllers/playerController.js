import { asyncHandler } from '../middleware/errorHandler.js';
import { gameService } from '../services/gameService.js';

export const getPlayer = asyncHandler(async (req, res) => {
  const player = await gameService.getPlayer(req.params.id);
  res.json({ status: 'ok', player });
});

export const saveProgress = asyncHandler(async (req, res) => {
  const progress = await gameService.saveProgress(req.body);
  res.json({ status: 'ok', progress });
});

export const getProgress = asyncHandler(async (req, res) => {
  const progress = await gameService.getProgress(req.params.playerId);
  res.json({ status: 'ok', progress });
});
