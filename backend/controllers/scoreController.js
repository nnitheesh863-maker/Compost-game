import { asyncHandler } from '../middleware/errorHandler.js';
import { gameService } from '../services/gameService.js';

export const submitScore = asyncHandler(async (req, res) => {
  const saved = await gameService.submitScore(req.body);
  res.status(201).json({ status: 'ok', entry: saved });
});

export const getLeaderboard = asyncHandler(async (req, res) => {
  const { level, limit } = req.query;
  const entries = await gameService.getLeaderboard({
    levelNumber: level ? Number(level) : null,
    limit: limit ? Number(limit) : 10
  });
  res.json({ status: 'ok', entries });
});
