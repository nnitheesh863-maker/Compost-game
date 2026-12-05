export const LEVEL_METADATA = [
  {
    id: 1,
    number: 1,
    title: 'Garden Awakening',
    difficulty: 'Easy',
    targetScore: 600,
    timeLimit: null,
    maxMistakes: 8,
    starThresholds: [600, 850, 1100]
  },
  {
    id: 2,
    number: 2,
    title: 'The Green Workshop',
    difficulty: 'Easy',
    targetScore: 1100,
    timeLimit: 115,
    maxMistakes: 5,
    starThresholds: [1100, 1550, 2000]
  },
  {
    id: 3,
    number: 3,
    title: 'The Living Compost',
    difficulty: 'Medium',
    targetScore: 1500,
    timeLimit: 105,
    maxMistakes: 4,
    starThresholds: [1500, 2100, 2700]
  },
  {
    id: 4,
    number: 4,
    title: "Nature's Clockwork",
    difficulty: 'Hard',
    targetScore: 1900,
    timeLimit: 95,
    maxMistakes: 4,
    starThresholds: [1900, 2600, 3300]
  },
  {
    id: 5,
    number: 5,
    title: 'The Ultimate Compost Guardian',
    difficulty: 'Hard',
    targetScore: 2500,
    timeLimit: 110,
    maxMistakes: 4,
    starThresholds: [2500, 3400, 4300]
  }
];

export function validateSubmittedScore(payload) {
  const level = LEVEL_METADATA.find((l) => l.number === Number(payload.levelNumber));
  if (!level) {
    return { valid: false, reason: 'Invalid level number' };
  }

  const correctCount = Math.max(0, Math.floor(Number(payload.correctCount) || 0));
  const mistakes = Math.max(0, Math.floor(Number(payload.mistakes) || 0));
  const timeBonus = Math.max(0, Math.floor(Number(payload.timeBonus) || 0));

  // Maximum plausible time bonus: (timeLimit + 20s bonus) * 5 pts/sec
  const maxTimeBonus = level.timeLimit ? (level.timeLimit + 25) * 5 : 0;
  const safeTimeBonus = Math.min(timeBonus, maxTimeBonus);

  // Maximum plausible base score: 180 base (bonus item) * 3.0 max combo * 1.25 harmony = 675/item
  const maxPlausibleBase = Math.max(level.targetScore + 600, correctCount * 675);
  const clampedBase = Math.min(Math.max(0, Math.floor(Number(payload.baseScore) || 0)), maxPlausibleBase);
  const clampedScore = Math.min(
    Math.max(0, Math.floor(Number(payload.score) || 0)),
    clampedBase + safeTimeBonus
  );

  const [t1, t2, t3] = level.starThresholds;
  let computedStars = 1;
  if (clampedScore >= t3) computedStars = 3;
  else if (clampedScore >= t2) computedStars = 2;
  else if (clampedScore >= t1) computedStars = 1;

  const totalAttempts = correctCount + mistakes;
  const computedAccuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;

  return {
    valid: true,
    sanitized: {
      playerId: String(payload.playerId).trim().slice(0, 64),
      playerName: String(payload.playerName || 'Compost Guardian').trim().slice(0, 24) || 'Compost Guardian',
      levelNumber: level.number,
      score: clampedScore,
      baseScore: clampedBase,
      timeBonus: safeTimeBonus,
      stars: computedStars,
      accuracy: computedAccuracy,
      correctCount,
      mistakes,
      maxCombo: Math.min(correctCount, Math.max(0, Math.floor(Number(payload.maxCombo) || 0))),
      completionTime: Math.max(0, Math.floor(Number(payload.completionTime) || 0)),
      validated: true
    }
  };
}
