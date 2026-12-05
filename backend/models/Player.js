import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    playerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 64
    },
    name: {
      type: String,
      default: 'Compost Guardian',
      trim: true,
      maxlength: 24
    },
    totalScore: { type: Number, default: 0, min: 0 },
    bestScore: { type: Number, default: 0, min: 0 },
    trophyEarned: { type: Boolean, default: false },
    achievements: { type: [String], default: [] },
    lastPlayedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export const Player = mongoose.models.Player || mongoose.model('Player', playerSchema);
