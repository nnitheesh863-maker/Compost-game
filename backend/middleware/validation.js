import { z } from 'zod';
import { ValidationError } from './errorHandler.js';

export const validate = (schema) => async (req, _res, next) => {
  try {
    await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params
    });
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      const errors = err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message
      }));
      return next(new ValidationError('Validation failed', errors));
    }
    next(err);
  }
};

export const submitScoreSchema = z.object({
  body: z.object({
    playerId: z.string().min(2).max(64),
    playerName: z.string().min(1).max(24).optional(),
    levelNumber: z.number().int().min(1).max(5),
    score: z.number().min(0).max(50000),
    baseScore: z.number().min(0).max(50000).optional(),
    timeBonus: z.number().min(0).max(5000).optional(),
    stars: z.number().int().min(1).max(3).optional(),
    accuracy: z.number().min(0).max(100).optional(),
    correctCount: z.number().int().min(0).max(500).optional(),
    mistakes: z.number().int().min(0).max(50).optional(),
    maxCombo: z.number().int().min(0).max(500).optional(),
    completionTime: z.number().min(0).max(3600).optional()
  })
});

export const saveProgressSchema = z.object({
  body: z.object({
    playerId: z.string().min(2).max(64),
    playerName: z.string().min(1).max(24).optional(),
    unlockedLevel: z.number().int().min(1).max(5).optional(),
    totalScore: z.number().min(0).optional(),
    bestScore: z.number().min(0).optional(),
    trophyEarned: z.boolean().optional(),
    achievements: z.array(z.string().max(64)).max(32).optional(),
    levels: z.record(z.any()).optional()
  })
});
