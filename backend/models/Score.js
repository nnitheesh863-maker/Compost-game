import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    playerId: {
      type: String,
      required: true,
      index: true,
      trim: true,
      maxlength: 64
    },
    playerName: {
      type: String,
      default: 'Compost Guardian',
      trim: true,
      maxlength: 24
    },
    levelNumber: { type: Number, required: true, min: 1, max: 5 },
    score: { type: Number, required: true, min: 0 },
    baseScore: { type: Number, default: 0, min: 0 },
    timeBonus: { type: Number, default: 0, min: 0 },
    stars: { type: Number, required: true, min: 1, max: 3 },
    accuracy: { type: Number, required: true, min: 0, max: 100 },
    correctCount: { type: Number, default: 0, min: 0 },
    mistakes: { type: Number, default: 0, min: 0 },
    maxCombo: { type: Number, default: 0, min: 0 },
    completionTime: { type: Number, default: 0, min: 0 },
    validated: { type: Boolean, default: true }
  },
  { timestamps: true }
);

scoreSchema.index({ score: -1, createdAt: -1 });
scoreSchema.index({ levelNumber: 1, score: -1 });

export const Score = mongoose.models.Score || mongoose.model('Score', scoreSchema);
