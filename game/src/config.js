// Every tuning number, name and colour in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// The well: 6 columns by 6 rows of letter tiles.
export const GRID_COLS = 6;
export const GRID_ROWS = 6;
export const GRID_X = 368;
export const GRID_Y = 72;
export const CELL = 84;
export const GAP = 8;

// Buttons drawn on the canvas (hit-tested in world coordinates).
export const MINE_BTN = { x: 560, y: 664, w: 200, h: 40 };
export const CLEAR_BTN = { x: 776, y: 664, w: 120, h: 40 };
export const HINT_BTN = { x: 1020, y: 664, w: 228, h: 40 };
// Bottom-left button under the found-words panel.
export const CODEX_BTN = { x: 16, y: 664, w: 220, h: 40 };

// Shafts: the named levels. Each shaft is cleared by reaching its score
// target; the next shaft adds more gold tiles to the well.
export const SHAFTS = [
  { name: 'THE SHALLOWS', target: 300, gold: 2, blurb: 'learn the ropes — chain words by their end letter' },
  { name: 'THE VOWEL SEAM', target: 800, gold: 3, blurb: 'vowels run rich here — long words pay double' },
  { name: 'THE GOLD VEIN', target: 1500, gold: 4, blurb: 'gold tiles glint in the dark — mine them for double' },
  { name: 'THE DEEP LETTERS', target: 2400, gold: 5, blurb: 'rare letters, long words, cold dark water' },
  { name: 'THE WORD CORE', target: 3500, gold: 6, blurb: 'the heart of the well — only true wordsmiths dig here' },
];

// Modes. The Daily Well is one fixed puzzle (seed 20261203, the 3 December
// well): the same grid for every player, so scores can be compared. Sprint
// is 90 seconds against the clock; Endless runs until 3 bad words.
export const MODES = {
  daily: { label: 'DAILY WELL', seed: 20261203, goalWords: 12, blurb: 'one fixed well · 12 words to clear it' },
  sprint: { label: 'SPRINT · 90 SECONDS', seed: 77031, seconds: 90, blurb: '90 seconds · as many chained words as you can' },
  endless: { label: 'ENDLESS DIG', seed: 55117, strikes: 3, blurb: 'dig until 3 bad words sink you' },
};

export const CHAIN_CAP = 7; // chain x4.0 at 7 linked words
export function chainMultiplier(chain) {
  return Math.min(1 + (Math.max(1, chain) - 1) * 0.5, 1 + (CHAIN_CAP - 1) * 0.5);
}

export const PALETTE = {
  backdrop: '#1d130b',
  earth: '#2a1d11',
  earthDark: '#1a120a',
  panel: '#33241a',
  panelEdge: '#6b4f2e',
  panelLight: '#42301f',
  tile: '#e8d9b0',
  tileEdge: '#b99a5e',
  tileSel: '#ffd75e',
  gold: '#f2c94c',
  goldDeep: '#c8932a',
  text: '#f5ead6',
  muted: '#c9a86f',
  dim: '#a98f68',
  green: '#7ec850',
  link: '#7ec850',
  red: '#e5534b',
  blue: '#6fc3e8',
  cream: '#f5ead6',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordwell.best';
export const BEST_DAILY_KEY = 'wordwell.best.daily';
