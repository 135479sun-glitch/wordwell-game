// Screenshot scenes: deterministic staged states of the real game, built
// from the same World the player plays. Each shot is a different screen —
// mid-play, a big chain moment, a shaft cleared, the season summary —
// never the same view re-lit. The world is frozen after staging so the
// frame the browser captures is stable, and it is still the game's own
// render loop drawing it.

// A fixed well for the shots: letters placed so the showcased words are
// spellable as touching paths, with gold tiles where the scene needs them.
function stageWell(world, letters, goldCells = []) {
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) {
      world.grid[r][c] = { letter: letters[r][c], gold: false };
    }
  }
  for (const [c, r] of goldCells) world.grid[r][c].gold = true;
}

function setRun(world, { score, words, chain, shaft, strikes, timeLeft }) {
  world.score = score;
  world.found = [...words];
  world.foundSet = new Set(words);
  world.chain = chain;
  world.bestChain = chain;
  world.lastLetter = words.length > 0 ? words[words.length - 1].slice(-1) : '';
  world.longestWord = words.reduce((a, w) => (w.length > a.length ? w : a), '');
  world.shaft = shaft;
  world.strikes = strikes;
  world.timeLeft = timeLeft;
  world.lettersMined = words.reduce((a, w) => a + w.length, 0);
  world.submitted = words.length + 1;
  world.validCount = words.length;
  world.playSeconds = 60 + shaft * 47 + words.length * 9;
}

function freeze(world) {
  world.frozen = true;
  world.state = 'playing';
}

// Shot 1 — mid-play, the cover: shaft 2, the word GARDEN half-spelled on
// the grid with its path lit, chain x2.0 alive, 9 words already mined,
// gold tiles glinting, the link letter glowing green.
export function scenePlay(world) {
  world.startPlaying('endless');
  const letters = [
    ['g', 'a', 'r', 'd', 'e', 'n'],
    ['a', 'p', 'p', 'l', 'e', 't'],
    ['r', 'o', 's', 'e', 'm', 'o'],
    ['d', 'e', 'w', 'l', 'a', 'k'],
    ['e', 'n', 'o', 't', 'e', 's'],
    ['n', 't', 'r', 'e', 'e', 'p'],
  ];
  stageWell(world, letters, [[5, 0], [1, 1], [3, 3]]);
  setRun(world, {
    score: 640,
    words: ['apple', 'lemon', 'rose', 'dew', 'tree', 'stone', 'river', 'moon', 'eagle'],
    chain: 3,
    shaft: 1,
    strikes: 0,
    timeLeft: 0,
  });
  world.goldMined = 2;
  world.best = 12450;
  // Spell GARDEN along the top row; the path is the showcase.
  world.typeLetters('garden');
  world.banner = { text: 'SHAFT 2 — THE VOWEL SEAM', sub: 'VOWELS RUN RICH HERE — LONG WORDS PAY DOUBLE', t: 3 };
  freeze(world);
}

// Shot 2 — the chain moment: chain x4.0, a 7-letter word just mined for
// +480, gold tiles in the path, popups flying, the link letter glowing.
export function sceneCombo(world) {
  world.startPlaying('sprint');
  const letters = [
    ['r', 'a', 'i', 'n', 'b', 'o'],
    ['a', 'i', 'n', 'b', 'o', 'w'],
    ['i', 'n', 'b', 'o', 'w', 's'],
    ['n', 'b', 'o', 'w', 's', 't'],
    ['b', 'o', 'w', 's', 't', 'o'],
    ['o', 'w', 's', 't', 'o', 'r'],
  ];
  stageWell(world, letters, [[0, 0], [2, 1], [4, 2], [1, 4]]);
  setRun(world, {
    score: 2180,
    words: ['rain', 'night', 'tiger', 'river', 'rose', 'eagle', 'ember', 'rabbit', 'tree', 'lemon', 'storm', 'guitar'],
    chain: 7,
    shaft: 2,
    strikes: 1,
    timeLeft: 41,
  });
  world.longestWord = 'rainbow';
  world.bestChain = 7;
  world.lastLetter = 'w';
  world.goldMined = 5;
  world.best = 12450;
  world.banner = { text: 'CHAIN x4.0 — RAINBOW MINED FOR +480', sub: 'RAINBOW · 7 LETTERS · GOLD x2.0 · WEATHER · SHAFT 3 — THE GOLD VEIN', t: 3 };
  // Sparkles low on the grid, clear of the banner and the message line.
  world.burst(480, 560, '#f2c94c', 18, 200);
  world.burst(820, 560, '#7ec850', 10, 160);
  world.setMessage('RAINBOW · WEATHER · 480 PTS · CHAIN x4.0', 'good');
  freeze(world);
}

// Shot 3 — shaft cleared: the level-up screen with the full stat grid.
export function sceneLevel(world) {
  world.startPlaying('endless');
  setRun(world, {
    score: 812,
    words: ['apple', 'lemon', 'rose', 'dew', 'tree', 'stone', 'river', 'moon', 'eagle', 'garden', 'night', 'tiger', 'ember', 'rain'],
    chain: 5,
    shaft: 1,
    strikes: 0,
    timeLeft: 0,
  });
  world.goldMined = 3;
  world.best = 12450;
  world.levelStats = world.snapshotStats();
  world.state = 'levelup';
  world.frozen = true;
}

// Shot 4 — the season summary: the run is over, totals counted out, words
// by shelf with bars, the wordbook behind the numbers.
export function sceneSummary(world) {
  world.startPlaying('sprint');
  setRun(world, {
    score: 2640,
    words: ['apple', 'lemon', 'rose', 'dew', 'tree', 'stone', 'river', 'moon', 'eagle', 'garden', 'night', 'tiger', 'ember', 'rain', 'rainbow', 'bread', 'honey', 'violin', 'harbour', 'bridge', 'forest', 'candle', 'hammer', 'guitar', 'soccer'],
    chain: 4,
    shaft: 3,
    strikes: 0,
    timeLeft: 0,
  });
  world.bestChain = 6;
  world.longestWord = 'rainbow';
  world.goldMined = 6;
  world.hintsUsed = 2;
  world.best = 2640;
  world.cleared = false;
  world.state = 'over';
  world.frozen = true;
}

// ?shot=play|combo|level|summary — returns the scene builder, or null.
export function sceneForShot(name) {
  if (name === 'play') return scenePlay;
  if (name === 'combo') return sceneCombo;
  if (name === 'level') return sceneLevel;
  if (name === 'summary') return sceneSummary;
  return null;
}
