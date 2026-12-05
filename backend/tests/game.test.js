import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

import { LEVELS, getLevelConfig } from '../../frontend/src/game/config/levelConfig.js';
import { MATERIALS_CATALOG } from '../../frontend/src/game/config/materials.js';
import { SortingSystem } from '../../frontend/src/game/systems/SortingSystem.js';
import { ScoringSystem } from '../../frontend/src/game/systems/ScoringSystem.js';
import { validateSubmittedScore } from '../utils/scoring.js';
import app from '../app.js';

test('All 5 levels exist with progressive configuration', () => {
  assert.equal(LEVELS.length, 5);
  assert.equal(getLevelConfig(1).timeLimit, null);
  assert.equal(getLevelConfig(2).hasConveyor, true);
  assert.equal(getLevelConfig(3).hasMoistureTemp, true);
  assert.equal(getLevelConfig(4).hasRotatingPlatform, true);
  assert.equal(getLevelConfig(4).hasObstacles, true);
  assert.equal(getLevelConfig(5).awardsTrophy, true);
});

test('SortingSystem validates correct, incorrect, and bonus drops without destroying materials', () => {
  const level3 = getLevelConfig(3);
  const sorting = new SortingSystem(level3);
  const apple = MATERIALS_CATALOG.find((m) => m.id === 'apple_core');
  const leaves = MATERIALS_CATALOG.find((m) => m.id === 'dry_leaves');

  const ok = sorting.evaluateDrop({ data: apple, isBonus: false }, { category: 'green', label: 'Green Materials' });
  assert.equal(ok.correct, true);
  assert.ok(ok.message.length > 10);

  const wrong = sorting.evaluateDrop({ data: leaves, isBonus: false }, { category: 'green', label: 'Green Materials' });
  assert.equal(wrong.correct, false);
  assert.equal(wrong.expectedCategory, 'brown');
  assert.match(wrong.message, /Brown Materials/);

  const bonus = sorting.evaluateDrop(
    { data: { bonusPoints: 180, fact: 'Worms help!' }, isBonus: true },
    { category: 'finished', label: 'Finished Compost' }
  );
  assert.equal(bonus.correct, true);
  assert.equal(bonus.bonusPoints, 180);
});

test('ScoringSystem tracks combos, mistakes, and stars accurately', () => {
  const level2 = getLevelConfig(2);
  const scoring = new ScoringSystem(level2);

  const r1 = scoring.recordCorrect();
  const r2 = scoring.recordCorrect();
  assert.equal(r1.points, 100);
  assert.equal(r2.points, 125); // 1.25x combo

  const m = scoring.recordMistake();
  assert.equal(m.mistakes, 1);
  assert.equal(scoring.combo, 0);

  const stars = scoring.calculateStars(40);
  assert.ok(stars.timeBonus === 200);
  assert.ok(stars.stars >= 1 && stars.stars <= 3);
});

test('Backend score validator clamps tampered scores and computes verified stars', () => {
  const badLevel = validateSubmittedScore({ playerId: 'p1', levelNumber: 99, score: 500 });
  assert.equal(badLevel.valid, false);

  const tampered = validateSubmittedScore({
    playerId: 'p1',
    playerName: 'Tester',
    levelNumber: 1,
    score: 999999,
    baseScore: 999999,
    timeBonus: 9999,
    correctCount: 6,
    mistakes: 1
  });
  assert.equal(tampered.valid, true);
  assert.ok(tampered.sanitized.score < 5000);
  assert.equal(tampered.sanitized.timeBonus, 0);
  assert.equal(tampered.sanitized.accuracy, 86);
});

test('Express API endpoints respond accurately and validate input', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);

    const levelsRes = await fetch(`${baseUrl}/api/levels`);
    assert.equal(levelsRes.status, 200);
    const levelsJson = await levelsRes.json();
    assert.equal(levelsJson.levels.length, 5);

    const invalidScoreRes = await fetch(`${baseUrl}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: 'x', levelNumber: 99, score: -5 })
    });
    assert.equal(invalidScoreRes.status, 400);

    const postScoreRes = await fetch(`${baseUrl}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: 'test-guardian-1',
        playerName: 'Coco Tester',
        levelNumber: 1,
        score: 880,
        baseScore: 880,
        timeBonus: 0,
        stars: 2,
        correctCount: 9,
        mistakes: 0,
        maxCombo: 9,
        completionTime: 42
      })
    });
    assert.equal(postScoreRes.status, 201);

    const lbRes = await fetch(`${baseUrl}/api/leaderboard?limit=5`);
    assert.equal(lbRes.status, 200);
    const lb = await lbRes.json();
    assert.ok(lb.entries.some((e) => e.playerId === 'test-guardian-1'));

    const progSave = await fetch(`${baseUrl}/api/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerId: 'test-guardian-1',
        playerName: 'Coco Tester',
        unlockedLevel: 2,
        bestScore: 880,
        totalScore: 880
      })
    });
    assert.equal(progSave.status, 200);

    const progGet = await fetch(`${baseUrl}/api/progress/test-guardian-1`);
    assert.equal(progGet.status, 200);
    const progJson = await progGet.json();
    assert.equal(progJson.progress.unlockedLevel, 2);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
