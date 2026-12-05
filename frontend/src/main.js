import { Game } from './game/engine/Game.js';
import { LEVELS } from './game/config/levelConfig.js';
import { MainMenu, animatePanelIn, animatePanelOut } from './ui/MainMenu.js';
import { LevelSelection } from './ui/LevelSelection.js';
import { HUD } from './ui/HUD.js';
import { PauseMenu } from './ui/PauseMenu.js';
import { VictoryScreen } from './ui/VictoryScreen.js';
import { GameOverScreen } from './ui/GameOverScreen.js';
import { audioManager } from './services/audio.js';
import { socketService } from './services/socket.js';
import {
  apiService,
  getOrCreateProfile,
  saveProfile,
  loadLocalProgress,
  saveLocalLevelResult,
  loadSettings,
  saveSettings
} from './services/api.js';
import { STORAGE_KEYS } from './game/config/gameConfig.js';

const profile = getOrCreateProfile();
let progress = loadLocalProgress();
let settings = loadSettings();
let levelsCatalog = LEVELS;
let settingsReturnTarget = 'menu';

audioManager.setVolume(settings.volume);
audioManager.setMuted(settings.muted);

const canvasEl = document.getElementById('game-canvas');
const syncStatusEl = document.getElementById('sync-status-label');
const howToPlayEl = document.getElementById('screen-how-to-play');
const settingsEl = document.getElementById('screen-settings');

const playerNameInput = document.getElementById('input-player-name');
const volumeInput = document.getElementById('input-volume');
const volumeOutput = document.getElementById('output-volume');
const muteInput = document.getElementById('input-mute');

function syncSettingsForm() {
  if (playerNameInput) playerNameInput.value = profile.name || 'Compost Guardian';
  if (volumeInput) volumeInput.value = String(Math.round(settings.volume * 100));
  if (volumeOutput) volumeOutput.textContent = `${Math.round(settings.volume * 100)}%`;
  if (muteInput) muteInput.checked = Boolean(settings.muted);
}
syncSettingsForm();

let game;
let mainMenu;
let levelSelection;
let hud;
let pauseMenu;
let victoryScreen;
let gameOverScreen;

function launchLevel(levelNumber) {
  mainMenu.hide();
  levelSelection.hide();
  victoryScreen.hide();
  gameOverScreen.hide();
  pauseMenu.hide();
  hud.show();
  game.startLevel(levelNumber);
  socketService.emit('game:progress', {
    playerId: profile.playerId,
    levelNumber,
    status: 'started'
  });
}

function returnToMainMenu() {
  hud.hide();
  pauseMenu.hide();
  victoryScreen.hide();
  gameOverScreen.hide();
  levelSelection.hide();
  game.setMenuMode();
  mainMenu.updateStats(progress);
  mainMenu.show();
  refreshLeaderboard();
}

function openSettings(from = 'menu') {
  settingsReturnTarget = from;
  syncSettingsForm();
  if (from === 'pause') pauseMenu.hide();
  else mainMenu.hide();
  animatePanelIn(settingsEl);
  playerNameInput?.focus();
}

function closeSettings() {
  animatePanelOut(settingsEl, () => {
    if (settingsReturnTarget === 'pause') pauseMenu.show();
    else mainMenu.show();
  });
}

mainMenu = new MainMenu(document.getElementById('screen-main-menu'), {
  onPlay: () => launchLevel(progress.unlockedLevel || 1),
  onOpenLevels: () => {
    mainMenu.hide(() => levelSelection.show(progress, levelsCatalog));
  },
  onOpenHowToPlay: () => {
    mainMenu.hide(() => {
      animatePanelIn(howToPlayEl);
      document.getElementById('btn-howto-close')?.focus();
    });
  },
  onOpenSettings: () => openSettings('menu'),
  onMuteChanged: (muted) => {
    settings.muted = muted;
    saveSettings(settings);
    syncSettingsForm();
  }
});

levelSelection = new LevelSelection(document.getElementById('screen-level-select'), {
  onBack: () => levelSelection.hide(() => mainMenu.show()),
  onSelectLevel: (num) => launchLevel(num)
});

hud = new HUD(document.getElementById('game-hud'), {
  onPause: () => game.pause()
});

pauseMenu = new PauseMenu(document.getElementById('screen-pause'), {
  onResume: () => game.resume(),
  onRestart: () => launchLevel(game.currentLevelNum),
  onSettings: () => openSettings('pause'),
  onMainMenu: () => returnToMainMenu()
});

victoryScreen = new VictoryScreen(document.getElementById('screen-victory'), {
  onNextLevel: () => launchLevel(Math.min(LEVELS.length, game.currentLevelNum + 1)),
  onReplay: () => launchLevel(game.currentLevelNum),
  onMainMenu: () => returnToMainMenu()
});

gameOverScreen = new GameOverScreen(document.getElementById('screen-gameover'), {
  onRetry: () => launchLevel(game.currentLevelNum),
  onMainMenu: () => returnToMainMenu()
});

game = new Game(canvasEl, {
  onHudUpdate: (state) => hud.update(state),
  onFeedback: (fb) => hud.showFeedback(fb),
  onAchievement: ({ id, label }) => {
    hud.showFeedback({ type: 'achievement', title: 'Achievement Unlocked!', message: label });
    socketService.emit('achievement:unlocked', {
      playerId: profile.playerId,
      playerName: profile.name,
      achievementId: id,
      label
    });
  },
  onPause: () => pauseMenu.show(),
  onResume: () => pauseMenu.hide(),
  onVictory: async (result) => {
    progress = saveLocalLevelResult(result);
    victoryScreen.show(result);

    socketService.emit('level:complete', {
      playerId: profile.playerId,
      playerName: profile.name,
      ...result
    });
    socketService.emit('score:update', {
      playerId: profile.playerId,
      playerName: profile.name,
      levelNumber: result.levelNumber,
      score: result.score
    });

    await Promise.all([
      apiService.submitScore({
        playerId: profile.playerId,
        playerName: profile.name,
        levelNumber: result.levelNumber,
        score: result.score,
        baseScore: result.baseScore,
        timeBonus: result.timeBonus,
        stars: result.stars,
        accuracy: result.accuracy,
        correctCount: result.correctCount,
        mistakes: result.mistakes,
        maxCombo: result.maxCombo,
        completionTime: result.completionTime
      }),
      apiService.syncProgress(profile.playerId, profile.name, progress)
    ]);
    refreshLeaderboard();
  },
  onGameOver: (data) => {
    gameOverScreen.show(data);
  }
});

// How to Play & Settings modal bindings
document.getElementById('btn-howto-close')?.addEventListener('click', () => {
  audioManager.playButton();
  animatePanelOut(howToPlayEl, () => mainMenu.show());
});

document.getElementById('btn-settings-close')?.addEventListener('click', () => {
  audioManager.playButton();
  closeSettings();
});

playerNameInput?.addEventListener('input', (e) => {
  profile.name = e.target.value.trim() || 'Compost Guardian';
  saveProfile(profile);
});

volumeInput?.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  settings.volume = pct / 100;
  audioManager.setVolume(settings.volume);
  if (volumeOutput) volumeOutput.textContent = `${pct}%`;
  saveSettings(settings);
});

muteInput?.addEventListener('change', (e) => {
  settings.muted = Boolean(e.target.checked);
  audioManager.setMuted(settings.muted);
  mainMenu.updateSoundLabel(settings.muted);
  saveSettings(settings);
});

document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
  audioManager.playButton();
  localStorage.removeItem(STORAGE_KEYS.progress);
  progress = loadLocalProgress();
  mainMenu.updateStats(progress);
});

async function refreshLeaderboard() {
  const entries = await apiService.fetchLeaderboard(5);
  mainMenu.updateLeaderboard(entries);
}

async function bootstrap() {
  mainMenu.updateStats(progress);
  mainMenu.updateSoundLabel(settings.muted);
  mainMenu.show();

  socketService.onStatusChange((connected) => {
    if (syncStatusEl) {
      syncStatusEl.textContent = connected ? 'Live Sync' : 'Offline Ready';
    }
  });

  const [health, remoteLevels] = await Promise.all([
    apiService.checkHealth(),
    apiService.fetchLevels()
  ]);
  if (Array.isArray(remoteLevels) && remoteLevels.length === 5) {
    levelsCatalog = remoteLevels;
  }
  if (health?.ok) {
    socketService.connect(profile);
    if (syncStatusEl && !socketService.connected) {
      syncStatusEl.textContent = health.dbConnected ? 'Cloud Ready' : 'API Ready';
    }
  }
  refreshLeaderboard();
}

bootstrap();
