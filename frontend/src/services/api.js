import { STORAGE_KEYS } from '../game/config/gameConfig.js';
import { LEVELS } from '../game/config/levelConfig.js';

const API_BASE = ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || '').replace(/\/$/, '');

function generatePlayerId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `guardian-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `guardian-${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.playerProfile);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.playerId) return parsed;
    }
  } catch {
    // Fallback below
  }
  const profile = {
    playerId: generatePlayerId(),
    name: 'Compost Guardian'
  };
  saveProfile(profile);
  return profile;
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEYS.playerProfile, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadLocalProgress() {
  const defaultState = {
    unlockedLevel: 1,
    bestScore: 0,
    totalScore: 0,
    trophyEarned: false,
    achievements: [],
    levels: {}
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

export function saveLocalLevelResult(result) {
  const current = loadLocalProgress();
  const prevLevel = current.levels[result.levelNumber] || { bestScore: 0, stars: 0, bestAccuracy: 0 };

  const updatedLevel = {
    completed: true,
    bestScore: Math.max(prevLevel.bestScore, result.score),
    stars: Math.max(prevLevel.stars, result.stars),
    bestAccuracy: Math.max(prevLevel.bestAccuracy, result.accuracy),
    lastPlayedAt: new Date().toISOString()
  };

  current.levels[result.levelNumber] = updatedLevel;
  current.unlockedLevel = Math.min(
    LEVELS.length,
    Math.max(current.unlockedLevel, result.levelNumber + 1)
  );
  current.bestScore = Math.max(current.bestScore, result.score);
  current.totalScore = Object.values(current.levels).reduce((acc, lvl) => acc + (lvl.bestScore || 0), 0);
  if (result.awardsTrophy) current.trophyEarned = true;

  const achSet = new Set([...(current.achievements || []), ...(result.achievements || [])]);
  current.achievements = Array.from(achSet);

  try {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(current));
  } catch {
    // Ignore
  }
  return current;
}

export function loadSettings() {
  const defaults = { volume: 0.7, muted: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

async function fetchJson(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const apiService = {
  async checkHealth() {
    try {
      return await fetchJson('/api/health');
    } catch {
      return { ok: false, offline: true };
    }
  },

  async fetchLevels() {
    try {
      const data = await fetchJson('/api/levels');
      return data?.levels || LEVELS;
    } catch {
      return LEVELS;
    }
  },

  async syncProgress(playerId, name, progressSnapshot) {
    try {
      return await fetchJson('/api/progress', {
        method: 'POST',
        body: JSON.stringify({
          playerId,
          playerName: name,
          ...progressSnapshot
        })
      });
    } catch {
      return null;
    }
  },

  async submitScore(payload) {
    try {
      return await fetchJson('/api/scores', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    } catch {
      return null;
    }
  },

  async fetchLeaderboard(limit = 8) {
    try {
      const data = await fetchJson(`/api/leaderboard?limit=${limit}`);
      return data?.entries || [];
    } catch {
      return [];
    }
  }
};
