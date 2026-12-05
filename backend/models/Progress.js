import mongoose from 'mongoose';

const levelStatSchema = new mongoose.Schema(
  {
    completed: { type: Boolean, default: false },
    bestScore: { type: Number, default: 0, min: 0 },
    stars: { type: Number, default: 0, min: 0, max: 3 },
    bestAccuracy: { type: Number, default: 0, min: 0, max: 100 },
    lastPlayedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    playerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 64
    },
    unlockedLevel: { type: Number, default: 1, min: 1, max: 5 },
    totalScore: { type: Number, default: 0, min: 0 },
    bestScore: { type: Number, default: 0, min: 0 },
    trophyEarned: { type: Boolean, default: false },
    achievements: { type: [String], default: [] },
    levels: {
      type: Map,
      of: levelStatSchema,
      default: {}
    },
    lastPlayedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Progress = mongoose.models.Progress || mongoose.model('Progress', progressSchema);
