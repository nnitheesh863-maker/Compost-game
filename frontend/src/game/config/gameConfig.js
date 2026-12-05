export const PALETTE = Object.freeze({
  forestGreen: '#174C36',
  deepCanopy: '#0E3123',
  leafGreen: '#78B957',
  mossLight: '#A2D47E',
  harvestGold: '#F2C66D',
  richSoil: '#8C5738',
  darkSoil: '#5A3521',
  warmCream: '#F1E6CC',
  softCream: '#FFF9EB',
  organicOrange: '#E58B52',
  warningRed: '#D45B47'
});

export const GAME_CONFIG = Object.freeze({
  referenceWidth: 1280,
  referenceHeight: 720,
  maxDpr: 2,
  cocoScale: 1.0,
  basePointsPerSort: 100,
  comboStep: 0.25,
  maxComboMultiplier: 3.0,
  mistakePenaltyPoints: 25,
  optimalMoistureRange: [40, 65],
  optimalTempRange: [45, 65]
});

export const STORAGE_KEYS = Object.freeze({
  playerProfile: 'compost_master_player_v1',
  progress: 'compost_master_progress_v1',
  settings: 'compost_master_settings_v1'
});
