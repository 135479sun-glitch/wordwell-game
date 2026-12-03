// Wordwell: the simulation. A 6x6 well of letter tiles; the player spells
// words as adjacent paths (typing finds the path, clicking chains tiles).
// Mining a word digs its letters out and new ones fall from above. The
// twist is the LINK: a word that starts with the last letter of the word
// before it keeps the chain alive and the multiplier climbing — break the
// link and the chain resets. Shafts are named levels cleared by score;
// gold tiles pay extra; the Wordbook (codex) counts mined words by
// category. Everything is driven by the seeded RNG: no clock, no
// Math.random, so a seed always deals the same well.
import { GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, CELL, GAP, SHAFTS, MODES, chainMultiplier } from './config.js';
import { makeRng } from './random.js';
import {
  WORD_SET, WORD_CATEGORY, CATEGORIES, LEXICON_SIZE,
  MIN_WORD, MAX_WORD, drawLetter, basePoints,
} from './words.js';

const DIRS = [
  [-1, -1], [0, -1], [1, -1], [-1, 0],
  [1, 0], [-1, 1], [0, 1], [1, 1],
];

export class World {
  constructor(seed) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.state = 'title'; // title | playing | levelup | over
    this.modeKey = 'daily';
    this.mode = MODES.daily;
    this.grid = [];
    this.current = ''; // letters typed / clicked so far
    this.path = []; // cells spelling `current`, in order
    this.found = []; // mined words, newest last
    this.foundSet = new Set();
    this.score = 0;
    this.chain = 0;
    this.bestChain = 0;
    this.lastLetter = '';
    this.shaft = 0;
    this.strikes = 0;
    this.lettersMined = 0;
    this.longestWord = '';
    this.submitted = 0;
    this.validCount = 0;
    this.hintsUsed = 0;
    this.goldMined = 0;
    this.timeLeft = 0;
    this.playSeconds = 0;
    this.wellsCleared = 0;
    this.banner = null; // { text, sub, t }
    this.message = ''; // feedback line under the well
    this.messageKind = ''; // good | bad | info
    this.messageT = 0;
    this.popups = []; // { x, y, text, color, size, t }
    this.particles = []; // { x, y, vx, vy, color, size, t }
    this.frozen = false;
    this.levelStats = null; // snapshot shown on the level-up screen
    this.cleared = false; // daily well cleared
    this.best = 0;
    this.bestDaily = 0;
    this.hintWord = '';
    this.newGrid();
  }

  // ---- grid ----
  newGrid() {
    this.grid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const row = [];
      for (let c = 0; c < GRID_COLS; c++) {
        row.push({ letter: drawLetter(this.rng), gold: false });
      }
      this.grid.push(row);
    }
    // Plant real words in the well so it always opens spellable: a random
    // well can hide every common word, and a word game that hides its
    // words is not playable.
    this.plantWords(5);
    this.gild(SHAFTS[0].gold);
  }

  // Lay a word from the book into the well as a touching path, so it is
  // spellable from the first look. Retries with other words and walks.
  plantWords(n) {
    const sorted = [...WORD_SET].sort();
    for (let i = 0; i < n; i++) {
      let planted = false;
      for (let attempt = 0; attempt < 30 && !planted; attempt++) {
        const word = sorted[Math.floor(this.rng() * sorted.length)];
        if (word.length < 3 || word.length > 6) continue;
        let c = Math.floor(this.rng() * GRID_COLS);
        let r = Math.floor(this.rng() * GRID_ROWS);
        const path = [{ c, r }];
        let ok = true;
        for (let k = 1; k < word.length; k++) {
          const options = DIRS
            .map(([dc, dr]) => ({ c: c + dc, r: r + dr }))
            .filter((p) => p.c >= 0 && p.c < GRID_COLS && p.r >= 0 && p.r < GRID_ROWS
              && !path.some((q) => q.c === p.c && q.r === p.r));
          if (options.length === 0) { ok = false; break; }
          const next = options[Math.floor(this.rng() * options.length)];
          c = next.c;
          r = next.r;
          path.push({ c, r });
        }
        if (!ok) continue;
        path.forEach((p, k) => { this.grid[p.r][p.c].letter = word[k]; });
        planted = true;
      }
    }
  }

  // How many book words are spellable on the current well (capped early).
  countFormable(limit = 3) {
    let n = 0;
    for (const w of WORD_SET) {
      if (w.length < 3) continue;
      if (this.findPath(w)) {
        n++;
        if (n >= limit) return n;
      }
    }
    return n;
  }

  gild(n) {
    // Keep exactly n gold tiles in the well: gild plain tiles at random.
    let have = 0;
    for (const row of this.grid) for (const cell of row) if (cell.gold) have++;
    let guard = 0;
    while (have < n && guard++ < 200) {
      const c = Math.floor(this.rng() * GRID_COLS);
      const r = Math.floor(this.rng() * GRID_ROWS);
      if (!this.grid[r][c].gold) {
        this.grid[r][c].gold = true;
        have++;
      }
    }
  }

  refill() {
    // Letters fall: compact each column down, new letters drop in at top.
    for (let c = 0; c < GRID_COLS; c++) {
      const kept = [];
      for (let r = GRID_ROWS - 1; r >= 0; r--) {
        if (this.grid[r][c] !== null) kept.push(this.grid[r][c]);
      }
      let r = GRID_ROWS - 1;
      for (const cell of kept) {
        this.grid[r][c] = cell;
        r--;
      }
      while (r >= 0) {
        this.grid[r][c] = { letter: drawLetter(this.rng), gold: false };
        r--;
      }
    }
    this.gild(SHAFTS[this.shaft].gold);
    // Keep the well spellable after every refill: if fewer than 3 book
    // words hide in it, plant one.
    if (this.countFormable(3) < 3) this.plantWords(1);
  }

  // ---- path finding ----
  findPath(word) {
    const w = word.toLowerCase();
    const used = new Set();
    const path = [];
    const dfs = (c, r, i) => {
      if (i === w.length) return true;
      if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return false;
      const key = r * GRID_COLS + c;
      if (used.has(key)) return false;
      if (this.grid[r][c].letter !== w[i]) return false;
      used.add(key);
      path.push({ c, r });
      if (i === w.length - 1) return true;
      for (const [dc, dr] of DIRS) {
        if (dfs(c + dc, r + dr, i + 1)) return true;
      }
      used.delete(key);
      path.pop();
      return false;
    };
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.grid[r][c].letter === w[0] && dfs(c, r, 0)) return [...path];
      }
    }
    return null;
  }

  // ---- flow ----
  startPlaying(modeKey) {
    this.modeKey = modeKey;
    this.mode = MODES[modeKey];
    this.rng = makeRng(this.mode.seed + this.wellsCleared * 7919);
    this.newGrid();
    this.state = 'playing';
    this.current = '';
    this.path = [];
    this.found = [];
    this.foundSet = new Set();
    this.score = 0;
    this.chain = 0;
    this.bestChain = 0;
    this.lastLetter = '';
    this.shaft = 0;
    this.strikes = 0;
    this.lettersMined = 0;
    this.longestWord = '';
    this.submitted = 0;
    this.validCount = 0;
    this.hintsUsed = 0;
    this.goldMined = 0;
    this.timeLeft = this.mode.seconds ?? 0;
    this.playSeconds = 0;
    this.cleared = false;
    this.banner = {
      text: `SHAFT 1 — ${SHAFTS[0].name}`,
      sub: SHAFTS[0].blurb.toUpperCase(),
      t: 3,
    };
    this.setMessage(`${this.mode.label} — CHAIN WORDS BY THEIR END LETTER`, 'info');
  }

  shaftTarget() {
    return SHAFTS[this.shaft].target;
  }

  shaftProgress() {
    const prev = this.shaft === 0 ? 0 : SHAFTS[this.shaft - 1].target;
    const target = SHAFTS[this.shaft].target;
    return Math.min(1, Math.max(0, (this.score - prev) / (target - prev)));
  }

  // ---- typing / clicking ----
  typeLetters(letters) {
    if (this.state !== 'playing') return;
    for (const ch of letters) {
      const next = (this.current + ch).toLowerCase();
      if (next.length > MAX_WORD) {
        this.setMessage(`"${next.toUpperCase()}" IS TOO LONG — 8 LETTERS AT MOST`, 'bad');
        return;
      }
      const path = this.findPath(next);
      if (!path) {
        this.setMessage(`NO PATH FOR "${next.toUpperCase()}" IN THE WELL`, 'bad');
        return;
      }
      this.current = next;
      this.path = path;
    }
  }

  clickTile(c, r) {
    if (this.state !== 'playing') return;
    const cell = this.grid[r]?.[c];
    if (!cell) return;
    // Clicking a tile already in the path trims back to it.
    const at = this.path.findIndex((p) => p.c === c && p.r === r);
    if (at >= 0) {
      this.path = this.path.slice(0, at + 1);
      this.current = this.path.map((p) => this.grid[p.r][p.c].letter).join('');
      return;
    }
    if (this.path.length === 0) {
      this.current = cell.letter;
      this.path = [{ c, r }];
      return;
    }
    const last = this.path[this.path.length - 1];
    if (Math.abs(c - last.c) > 1 || Math.abs(r - last.r) > 1) {
      this.setMessage('TILES MUST TOUCH — PICK A NEIGHBOUR', 'bad');
      return;
    }
    if (this.current.length >= MAX_WORD) {
      this.setMessage('8 LETTERS AT MOST — MINE IT OR CLEAR IT', 'bad');
      return;
    }
    this.current += cell.letter;
    this.path.push({ c, r });
  }

  dropLetter() {
    if (this.current.length === 0) return;
    this.current = this.current.slice(0, -1);
    this.path = this.path.slice(0, -1);
  }

  clearWord() {
    this.current = '';
    this.path = [];
  }

  hint() {
    if (this.state !== 'playing') return;
    // First formable word (length 4+) that starts with the link letter if
    // one is live, else the first formable word in the book, scanned in
    // book order so the hint is deterministic for a given well.
    const sorted = [...WORD_SET].sort();
    const link = this.lastLetter;
    let pick = null;
    for (const w of sorted) {
      if (w.length < 4) continue;
      if (link && w[0] !== link) continue;
      if (this.findPath(w)) { pick = w; break; }
    }
    if (!pick) {
      for (const w of sorted) {
        if (w.length < 4) continue;
        if (this.findPath(w)) { pick = w; break; }
      }
    }
    if (!pick) {
      this.setMessage('NO WORD LONGER THAN 3 HIDES IN THIS WELL', 'bad');
      return;
    }
    this.hintsUsed++;
    this.score = Math.max(0, this.score - 15);
    this.hintWord = pick;
    this.setMessage(`HINT (−15): A WORD STARTS "${pick.slice(0, 3).toUpperCase()}…"`, 'info');
  }

  // ---- mining ----
  submitWord() {
    if (this.state !== 'playing') return;
    const word = this.current.toLowerCase();
    if (word.length === 0) return;
    this.submitted++;
    if (word.length < MIN_WORD) {
      this.badWord(`"${word.toUpperCase()}" IS TOO SHORT — 3 LETTERS AT LEAST`);
      return;
    }
    if (!WORD_SET.has(word)) {
      this.badWord(`"${word.toUpperCase()}" IS NOT IN THE WORDBOOK`);
      return;
    }
    if (!this.findPath(word)) {
      this.badWord(`"${word.toUpperCase()}" CANNOT BE SPELLED IN THIS WELL`);
      return;
    }
    if (this.foundSet.has(word)) {
      this.badWord(`"${word.toUpperCase()}" IS ALREADY MINED`);
      return;
    }
    this.mineWord(word);
  }

  badWord(text) {
    this.strikes++;
    this.setMessage(text, 'bad');
    this.clearWord();
    if (this.modeKey === 'endless' && this.strikes >= (this.mode.strikes ?? 3)) {
      this.endRun(false);
    }
  }

  mineWord(word) {
    const path = this.findPath(word);
    const goldUsed = path.filter((p) => this.grid[p.r][p.c].gold).length;
    const linked = this.found.length > 0 && word[0] === this.lastLetter;
    this.chain = linked ? this.chain + 1 : 1;
    this.bestChain = Math.max(this.bestChain, this.chain);
    const mult = chainMultiplier(this.chain);
    const goldBonus = Math.min(1 + 0.5 * goldUsed, 2);
    const points = Math.round(basePoints(word.length) * mult * goldBonus);
    this.score += points;
    this.validCount++;
    this.lettersMined += word.length;
    this.goldMined += goldUsed;
    if (word.length > this.longestWord.length) this.longestWord = word;
    this.found.push(word);
    this.foundSet.add(word);
    this.lastLetter = word[word.length - 1];
    // Popups and sparkles at the mined tiles.
    const mid = path[Math.floor(path.length / 2)];
    const pitch = CELL + GAP;
    const px = GRID_X + mid.c * pitch + CELL / 2;
    const py = GRID_Y + mid.r * pitch + CELL / 2;
    this.addPopup(px, py - 10, `+${points}`, goldUsed > 0 ? '#ffd75e' : '#f5ead6', 26);
    if (linked) {
      this.addPopup(px, py - 46, `CHAIN x${mult.toFixed(1)} — LINKED!`, '#7ec850', 20);
    }
    if (goldUsed > 0) {
      this.addPopup(px, py + 26, `GOLD x${goldBonus.toFixed(1)}`, '#f2c94c', 18);
    }
    for (const p of path) {
      this.burst(GRID_X + p.c * (CELL + GAP) + CELL / 2, GRID_Y + p.r * (CELL + GAP) + CELL / 2, this.grid[p.r][p.c].gold ? '#f2c94c' : '#e8d9b0', 6, 120);
    }
    // Dig the letters out, then let the well refill.
    for (const p of path) this.grid[p.r][p.c] = null;
    this.refill();
    this.clearWord();
    const cat = WORD_CATEGORY.get(word) ?? '';
    this.setMessage(
      `${word.toUpperCase()} · ${cat} · ${points} PTS${linked ? ` · CHAIN x${mult.toFixed(1)}` : ''}`,
      'good',
    );
    // Shaft cleared?
    if (this.score >= SHAFTS[this.shaft].target && this.shaft < SHAFTS.length - 1) {
      this.levelStats = this.snapshotStats();
      this.state = 'levelup';
      return;
    }
    if (this.score >= SHAFTS[SHAFTS.length - 1].target) {
      this.endRun(true);
      return;
    }
    // Daily well: 12 words clears it.
    if (this.modeKey === 'daily' && this.found.length >= (this.mode.goalWords ?? 12)) {
      this.cleared = true;
      this.endRun(true);
    }
  }

  continueFromLevel() {
    this.shaft++;
    this.state = 'playing';
    this.banner = {
      text: `SHAFT ${this.shaft + 1} — ${SHAFTS[this.shaft].name}`,
      sub: SHAFTS[this.shaft].blurb.toUpperCase(),
      t: 3,
    };
    this.gild(SHAFTS[this.shaft].gold);
  }

  endRun(won) {
    this.state = 'over';
    this.cleared = won && (this.modeKey === 'daily' ? this.cleared : this.score >= SHAFTS[SHAFTS.length - 1].target);
    if (this.score > this.best) this.best = this.score;
    if (this.modeKey === 'daily' && this.score > this.bestDaily) this.bestDaily = this.score;
  }

  accuracy() {
    return this.submitted === 0 ? 100 : Math.round((this.validCount / this.submitted) * 100);
  }

  categoryCounts() {
    const counts = new Map();
    for (const w of this.found) {
      const cat = WORD_CATEGORY.get(w) ?? 'OTHER';
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }

  snapshotStats() {
    return {
      score: this.score,
      words: this.found.length,
      bestChain: this.bestChain,
      longestWord: this.longestWord,
      accuracy: this.accuracy(),
      lettersMined: this.lettersMined,
      goldMined: this.goldMined,
      shaft: this.shaft,
      strikes: this.strikes,
      hintsUsed: this.hintsUsed,
      playSeconds: Math.round(this.playSeconds),
    };
  }

  setMessage(text, kind) {
    this.message = text;
    this.messageKind = kind;
    this.messageT = 3.2;
  }

  addPopup(x, y, text, color, size) {
    this.popups.push({ x, y, text, color, size, t: 1.6 });
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const v = speed * (0.4 + this.rng() * 0.6);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
        color, size: 2 + this.rng() * 3, t: 0.7 + this.rng() * 0.4,
      });
    }
  }

  update(dt) {
    if (this.frozen) return;
    if (this.banner && this.banner.t > 0) this.banner.t -= dt;
    if (this.messageT > 0) this.messageT -= dt;
    for (const p of this.popups) {
      p.t -= dt;
      p.y -= 28 * dt;
    }
    this.popups = this.popups.filter((p) => p.t > 0);
    for (const p of this.particles) {
      p.t -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    this.particles = this.particles.filter((p) => p.t > 0);
    if (this.state === 'playing') {
      this.playSeconds += dt;
      if (this.modeKey === 'sprint') {
        this.timeLeft -= dt;
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.endRun(false);
        }
      }
    }
  }
}
