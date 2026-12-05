import { connectDatabase, isDatabaseConnected } from '../config/database.js';
import { Player } from '../models/Player.js';
import { Score } from '../models/Score.js';
import { Progress } from '../models/Progress.js';
import { LEVEL_METADATA, validateSubmittedScore } from '../utils/scoring.js';
import { ValidationError } from '../middleware/errorHandler.js';

// Fallback in-memory stores used ONLY when MONGODB_URI is not configured in local dev
const memoryStore = {
  players: new Map(),
  progress: new Map(),
  scores: []
};

async function ensureDb() {
  if (isDatabaseConnected()) return true;
  const res = await connectDatabase();
  return res.connected;
}

export const gameService = {
  getLevels() {
    return LEVEL_METADATA;
  },

  async getPlayer(playerId) {
    const dbReady = await ensureDb();
    if (dbReady) {
      let player = await Player.findOne({ playerId }).lean();
      if (!player) {
        player = await Player.create({ playerId, name: 'Compost Guardian' });
        player = player.toObject();
      }
      return player;
    }

    if (!memoryStore.players.has(playerId)) {
      memoryStore.players.set(playerId, {
        playerId,
        name: 'Compost Guardian',
        totalScore: 0,
        bestScore: 0,
        trophyEarned: false,
        achievements: [],
        lastPlayedAt: new Date().toISOString()
      });
    }
    return memoryStore.players.get(playerId);
  },

  async submitScore(rawPayload) {
    const check = validateSubmittedScore(rawPayload);
    if (!check.valid) {
      throw new ValidationError(check.reason);
    }
    const entry = check.sanitized;
    const dbReady = await ensureDb();

    if (dbReady) {
      const saved = await Score.create(entry);
      await Player.findOneAndUpdate(
        { playerId: entry.playerId },
        {
          $set: { name: entry.playerName, lastPlayedAt: new Date() },
          $max: { bestScore: entry.score }
        },
        { upsert: true, new: true }
      );
      return saved.toObject();
    }

    const memEntry = { ...entry, createdAt: new Date().toISOString() };
    memoryStore.scores.push(memEntry);
    const existing = await this.getPlayer(entry.playerId);
    existing.name = entry.playerName;
    existing.bestScore = Math.max(existing.bestScore, entry.score);
    existing.lastPlayedAt = new Date().toISOString();
    return memEntry;
  },

  async getLeaderboard({ levelNumber = null, limit = 10 } = {}) {
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
    const dbReady = await ensureDb();

    if (dbReady) {
      const filter = levelNumber ? { levelNumber: Number(levelNumber) } : {};
      return Score.find(filter)
        .select('playerId playerName levelNumber score stars accuracy createdAt')
        .sort({ score: -1, createdAt: -1 })
        .limit(safeLimit)
        .lean();
    }

    return memoryStore.scores
      .filter((s) => !levelNumber || s.levelNumber === Number(levelNumber))
      .sort((a, b) => b.score - a.score)
      .slice(0, safeLimit);
  },

  async saveProgress(payload) {
    const playerId = String(payload.playerId).trim().slice(0, 64);
    const playerName = String(payload.playerName || 'Compost Guardian').trim().slice(0, 24);
    const unlockedLevel = Math.min(5, Math.max(1, Number(payload.unlockedLevel) || 1));
    const totalScore = Math.max(0, Number(payload.totalScore) || 0);
    const bestScore = Math.max(0, Number(payload.bestScore) || 0);
    const trophyEarned = Boolean(payload.trophyEarned);
    const achievements = Array.isArray(payload.achievements) ? payload.achievements.slice(0, 32) : [];

    const dbReady = await ensureDb();
    if (dbReady) {
      const doc = await Progress.findOneAndUpdate(
        { playerId },
        {
          $set: {
            unlockedLevel,
            totalScore,
            bestScore,
            trophyEarned,
            levels: payload.levels || {},
            lastPlayedAt: new Date()
          },
          $addToSet: { achievements: { $each: achievements } }
        },
        { upsert: true, new: true }
      ).lean();

      await Player.findOneAndUpdate(
        { playerId },
        {
          $set: {
            name: playerName,
            totalScore,
            trophyEarned,
            lastPlayedAt: new Date()
          },
          $max: { bestScore },
          $addToSet: { achievements: { $each: achievements } }
        },
        { upsert: true }
      );
      return doc;
    }

    const record = {
      playerId,
      unlockedLevel,
      totalScore,
      bestScore,
      trophyEarned,
      achievements,
      levels: payload.levels || {},
      lastPlayedAt: new Date().toISOString()
    };
    memoryStore.progress.set(playerId, record);
    return record;
  },

  async getProgress(playerId) {
    const dbReady = await ensureDb();
    if (dbReady) {
      const doc = await Progress.findOne({ playerId }).lean();
      if (doc) return doc;
    } else if (memoryStore.progress.has(playerId)) {
      return memoryStore.progress.get(playerId);
    }

    return {
      playerId,
      unlockedLevel: 1,
      totalScore: 0,
      bestScore: 0,
      trophyEarned: false,
      achievements: [],
      levels: {}
    };
  }
};
