// Tuning constants, crop table, seasons and tool list. Pure data.
export const W = 900, H = 690;            // logical world size (canvas scales to fit)
export const COLS = 6, ROWS = 4;
export const LAYOUT = { bedX: 20, bedW: 860, bedH: 154, pitch: 168, y0: 18, padX: 16, cellW: 138, cellY: 12, cellH: 130 };

export const DAYS_PER_SEASON = 7, YEAR_DAYS = 28;
export const GOAL = 500, START_COINS = 60, COMPOST_PRICE = 5;
export const POUR = 0.65, EVAP = { sunny: 0.45, cloudy: 0.3, rain: 0 };
export const SAVE_KEY = 'sunpatch-hollow-save-v1';

// seasons[] = growth multiplier for [spring, summer, autumn, winter]; 0 = frost kills it.
export const CROPS = [
  { id: 'radish',     name: 'Radish',     need: 2, cost: 6,  sell: 10, yield: 1, regrow: 0,   thirst: 0.8, seasons: [1.3, 0.6, 1.3, 0.4], seed: '#efe2bd' },
  { id: 'lettuce',    name: 'Lettuce',    need: 3, cost: 8,  sell: 15, yield: 1, regrow: 0,   thirst: 0.9, seasons: [1.3, 0.5, 1.3, 0.4], seed: '#d6c98c' },
  { id: 'carrot',     name: 'Carrot',     need: 4, cost: 10, sell: 20, yield: 1, regrow: 0,   thirst: 0.8, seasons: [1.3, 0.8, 1.2, 0],   seed: '#e8a35a' },
  { id: 'strawberry', name: 'Strawberry', need: 5, cost: 18, sell: 11, yield: 3, regrow: 0.6, thirst: 1,   seasons: [1.3, 1.3, 0.7, 0],   seed: '#d8c070' },
  { id: 'tomato',     name: 'Tomato',     need: 6, cost: 16, sell: 14, yield: 3, regrow: 0.55,thirst: 1,   seasons: [0.8, 1.3, 0.8, 0],   seed: '#f3d98a' },
  { id: 'sunflower',  name: 'Sunflower',  need: 6, cost: 12, sell: 26, yield: 1, regrow: 0,   thirst: 0.9, seasons: [0.9, 1.3, 0.7, 0],   seed: '#4a4036' },
  { id: 'corn',       name: 'Corn',       need: 7, cost: 14, sell: 13, yield: 3, regrow: 0,   thirst: 1,   seasons: [0.7, 1.3, 1.1, 0],   seed: '#f0c83c' },
  { id: 'pumpkin',    name: 'Pumpkin',    need: 9, cost: 30, sell: 36, yield: 2, regrow: 0,   thirst: 1.1, seasons: [0.5, 0.9, 1.3, 0],   seed: '#efe2c0' },
];
export const CROP = Object.fromEntries(CROPS.map(c => [c.id, c]));

export const SEASONS = [
  { id: 'spring', name: 'Spring', short: 'Spr', lawnA: '#a8d67f', lawnB: '#9bcb70', accent: '#e58aab', band: '#e9a3bd', odds: [0.45, 0.7] },
  { id: 'summer', name: 'Summer', short: 'Sum', lawnA: '#7dbe4d', lawnB: '#72b244', accent: '#f2b632', band: '#f2b632', odds: [0.65, 0.85] },
  { id: 'autumn', name: 'Autumn', short: 'Aut', lawnA: '#c3ae56', lawnB: '#b9a34c', accent: '#d9692b', band: '#d9803a', odds: [0.4, 0.7] },
  { id: 'winter', name: 'Winter', short: 'Win', lawnA: '#e3eef1', lawnB: '#d6e5ea', accent: '#6fa8d0', band: '#8fbcd9', odds: [0.35, 0.8] },
];

export const TOOLS = [
  { id: 'seed',    name: 'Seeds',     key: '1', color: '#4f8f3a', hint: 'Plant the chosen seed in tilled soil' },
  { id: 'water',   name: 'Watering',  key: '2', color: '#3b86c6', hint: 'Water a tilled plot' },
  { id: 'till',    name: 'Trowel',    key: '3', color: '#a8764a', hint: 'Till soil, pull weeds, clear dead plants' },
  { id: 'harvest', name: 'Harvest',   key: '4', color: '#d9692b', hint: 'Pick ripe crops' },
  { id: 'compost', name: 'Compost',   key: '5', color: '#6b4528', hint: 'Enrich soil: +50% growth for 3 nights' },
];
