// Wordwell renderer: everything the player sees is drawn on one canvas —
// the well itself (stone walls, timber beams, a hanging lantern, vines,
// gems in the rock), the letter grid, the found-words and shaft panels,
// and the title / level-up / summary / wordbook overlays. Dense by
// design: every corner carries a number, a name or a piece of the scene,
// so no screenshot reads as empty.
import {
  VIEW_W, VIEW_H, GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, CELL, GAP,
  MINE_BTN, CLEAR_BTN, HINT_BTN, CODEX_BTN, SHAFTS, chainMultiplier, PALETTE, FONT,
} from './config.js';
import { makeRng } from './random.js';
import { CATEGORIES, LEXICON_SIZE, WORD_CATEGORY } from './words.js';

const PITCH = CELL + GAP;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = PALETTE.panel) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 600, font = FONT) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function fmt(n) {
  return n.toLocaleString('en-US');
}

function mmss(t) {
  const s = Math.max(0, Math.ceil(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    // Fixed decoration, seeded once: gems in the rock, vines, floor stones.
    const rng = makeRng(99);
    this.gems = [];
    for (let i = 0; i < 26; i++) {
      this.gems.push({
        x: rng() * VIEW_W, y: 70 + rng() * 600,
        r: 3 + rng() * 7,
        color: ['#6fc3e8', '#f2c94c', '#7ec850', '#e5534b'][i % 4],
      });
    }
    this.vines = [];
    for (let i = 0; i < 8; i++) {
      this.vines.push({ x: 40 + rng() * 1200, len: 40 + rng() * 90, sway: rng() * 6 });
    }
    this.stones = [];
    for (let i = 0; i < 14; i++) {
      this.stones.push({ x: rng() * VIEW_W, w: 40 + rng() * 90, h: 8 + rng() * 10 });
    }
  }

  render(world, showCodex) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    this.drawBackdrop(ctx, world);
    if (world.state === 'title') {
      this.drawTitle(ctx, world);
    } else {
      this.drawHud(ctx, world);
      this.drawLeftPanel(ctx, world);
      this.drawRightPanel(ctx, world);
      this.drawGrid(ctx, world);
      this.drawBottomBar(ctx, world);
      this.drawPopups(ctx, world);
      if (world.state === 'levelup') this.drawLevelUp(ctx, world);
      else if (world.state === 'over') this.drawSummary(ctx, world);
    }
    if (showCodex && world.state !== 'title') this.drawCodex(ctx, world);
    if (showCodex && world.state === 'title') this.drawCodex(ctx, world);
  }

  drawBackdrop(ctx, world) {
    // Earth gradient, darker at the edges.
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#241a10');
    g.addColorStop(0.6, '#1d130b');
    g.addColorStop(1, '#140d06');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Stone walls left and right of the well.
    for (const side of [0, 1]) {
      const x0 = side === 0 ? 0 : VIEW_W - 14;
      ctx.fillStyle = '#33241a';
      ctx.fillRect(x0, 0, 14, VIEW_H);
      ctx.fillStyle = '#241a10';
      for (let y = 0; y < VIEW_H; y += 46) {
        ctx.fillRect(x0, y, 14, 2);
      }
    }
    // Timber beams across the top.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(0, 0, VIEW_W, 10);
    ctx.fillStyle = '#5d3d1f';
    for (const x of [120, 420, 720, 1020]) {
      ctx.fillRect(x, 0, 26, 14);
    }
    // Hanging lantern, top right, with a warm glow.
    const lx = 1180;
    const ly = 26;
    const glow = ctx.createRadialGradient(lx, ly + 26, 4, lx, ly + 26, 90);
    glow.addColorStop(0, 'rgba(242,201,76,0.35)');
    glow.addColorStop(1, 'rgba(242,201,76,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 90, ly - 60, 180, 180);
    ctx.strokeStyle = '#6b4f2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, 10);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.fillStyle = '#f2c94c';
    rr(ctx, lx - 13, ly, 26, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#7a5a1e';
    rr(ctx, lx - 9, ly + 6, 18, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(lx, ly + 17, 5, 0, Math.PI * 2);
    ctx.fill();
    // Gems glinting in the rock.
    for (const gem of this.gems) {
      ctx.fillStyle = gem.color;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(gem.x, gem.y - gem.r);
      ctx.lineTo(gem.x + gem.r * 0.7, gem.y);
      ctx.lineTo(gem.x, gem.y + gem.r);
      ctx.lineTo(gem.x - gem.r * 0.7, gem.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Vines hanging from the beams.
    ctx.strokeStyle = '#4d7a35';
    ctx.lineWidth = 3;
    for (const v of this.vines) {
      ctx.beginPath();
      ctx.moveTo(v.x, 10);
      ctx.quadraticCurveTo(v.x + v.sway, 10 + v.len / 2, v.x - v.sway, 10 + v.len);
      ctx.stroke();
      ctx.fillStyle = '#5d8f42';
      ctx.beginPath();
      ctx.arc(v.x - v.sway, 10 + v.len, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Floor stones.
    ctx.fillStyle = '#2a1d11';
    for (const s of this.stones) {
      rr(ctx, s.x, VIEW_H - 16, s.w, s.h, 4);
      ctx.fill();
    }
  }

  drawHud(ctx, world) {
    // Top bar: score left, shaft + progress centre, mode + clock/strikes right.
    ctx.fillStyle = 'rgba(20,13,6,0.72)';
    ctx.fillRect(0, 14, VIEW_W, 56);
    text(ctx, 'SCORE', 28, 34, 13, PALETTE.dim, 'left', 700);
    text(ctx, fmt(world.score), 28, 62, 30, PALETTE.text, 'left', 800);
    text(ctx, `BEST ${fmt(Math.max(world.best, world.score))}`, 190, 56, 14, PALETTE.dim, 'left', 600);
    // Shaft name + progress.
    const shaft = SHAFTS[world.shaft];
    const prev = world.shaft === 0 ? 0 : SHAFTS[world.shaft - 1].target;
    text(ctx, `SHAFT ${world.shaft + 1} — ${shaft.name}`, 640, 34, 16, PALETTE.gold, 'center', 800);
    const bw = 320;
    const bx = 640 - bw / 2;
    ctx.fillStyle = '#140d06';
    rr(ctx, bx, 44, bw, 12, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, bx, 44, Math.max(12, bw * world.shaftProgress()), 12, 6);
    ctx.fill();
    // Mode + timer / strikes.
    text(ctx, world.mode.label, 1252, 34, 14, PALETTE.text, 'right', 700);
    if (world.modeKey === 'sprint') {
      const urgent = world.timeLeft <= 15;
      text(ctx, `⏱ ${mmss(world.timeLeft)}`, 1252, 62, 24, urgent ? PALETTE.red : PALETTE.text, 'right', 800);
    } else if (world.modeKey === 'endless') {
      const strikes = '✕'.repeat(world.strikes) + '○'.repeat(Math.max(0, 3 - world.strikes));
      text(ctx, `BAD WORDS ${strikes}`, 1252, 62, 20, world.strikes >= 2 ? PALETTE.red : PALETTE.text, 'right', 800);
    } else {
      text(ctx, `WORDS ${world.found.length}/12 TO CLEAR`, 1252, 62, 16, PALETTE.text, 'right', 700);
    }
    // Chain badge, right of the score.
    const mult = chainMultiplier(Math.max(1, world.chain));
    text(ctx, 'CHAIN', 300, 34, 13, PALETTE.dim, 'left', 700);
    text(ctx, world.chain > 0 ? `x${mult.toFixed(1)}` : '—', 300, 62, 28, world.chain >= 3 ? PALETTE.green : PALETTE.text, 'left', 800);
  }

  drawLeftPanel(ctx, world) {
    panel(ctx, 16, 80, 220, 576);
    text(ctx, `WORDS FOUND · ${world.found.length}`, 28, 106, 14, PALETTE.gold, 'left', 800);
    text(ctx, `${LEXICON_SIZE} WORDS IN THE BOOK`, 28, 124, 11, PALETTE.dim, 'left', 600);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.beginPath();
    ctx.moveTo(28, 134);
    ctx.lineTo(224, 134);
    ctx.stroke();
    // Newest first, up to 13 rows.
    const recent = [...world.found].reverse().slice(0, 13);
    let y = 160;
    for (const w of recent) {
      const cat = WORD_CATEGORY.get(w) ?? '';
      text(ctx, w.toUpperCase(), 28, y, 17, PALETTE.text, 'left', 700);
      text(ctx, cat, 224, y, 10, PALETTE.dim, 'right', 600);
      y += 27;
    }
    if (recent.length === 0) {
      text(ctx, 'No words yet —', 28, 170, 15, PALETTE.dim, 'left', 600);
      text(ctx, 'type a word or', 28, 192, 15, PALETTE.dim, 'left', 600);
      text(ctx, 'click the tiles.', 28, 214, 15, PALETTE.dim, 'left', 600);
    }
    // Chain meter at the bottom of the panel.
    const my = 600;
    text(ctx, 'LINK METER', 28, my, 12, PALETTE.dim, 'left', 700);
    const dots = 7;
    for (let i = 0; i < dots; i++) {
      ctx.fillStyle = i < Math.min(world.chain, dots) ? PALETTE.green : '#4a3018';
      ctx.beginPath();
      ctx.arc(34 + i * 26, my + 18, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, world.chain > 0 ? `${world.chain} LINKED IN A ROW` : 'START A WORD TO BEGIN THE LINK', 28, my + 44, 11, PALETTE.dim, 'left', 600);
  }

  drawRightPanel(ctx, world) {
    panel(ctx, 1000, 80, 264, 576);
    text(ctx, 'THE WELL', 1016, 106, 14, PALETTE.gold, 'left', 800);
    const goldCount = world.grid.flat().filter((c) => c && c.gold).length;
    text(ctx, `GOLD TILES IN THE WELL · ${goldCount}`, 1016, 128, 12, PALETTE.text, 'left', 600);
    text(ctx, 'gold pays +50% a tile', 1016, 146, 11, PALETTE.dim, 'left', 600);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.beginPath();
    ctx.moveTo(1016, 158);
    ctx.lineTo(1248, 158);
    ctx.stroke();
    // Shaft list: every shaft, cleared ones ticked.
    text(ctx, 'SHAFTS', 1016, 182, 14, PALETTE.gold, 'left', 800);
    let y = 208;
    SHAFTS.forEach((s, i) => {
      const done = world.score >= s.target;
      const here = i === world.shaft;
      ctx.fillStyle = done ? PALETTE.green : here ? PALETTE.gold : PALETTE.dim;
      ctx.beginPath();
      ctx.arc(1024, y - 5, 6, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${i + 1} · ${s.name}`, 1040, y, 14, here ? PALETTE.text : PALETTE.muted, 'left', here ? 800 : 600);
      text(ctx, fmt(s.target), 1248, y, 13, PALETTE.dim, 'right', 600);
      y += 26;
    });
    // Wordbook: categories mined so far.
    y += 4;
    text(ctx, `${fmt(Math.max(0, SHAFTS[world.shaft].target - world.score))} PTS TO SHAFT ${world.shaft + 2}`, 1016, y, 12, PALETTE.gold, 'left', 700);
    y += 22;
    text(ctx, 'WORDBOOK SO FAR', 1016, y, 14, PALETTE.gold, 'left', 800);
    y += 26;
    const counts = world.categoryCounts();
    const shown = CATEGORIES.filter((c) => (counts.get(c.name) ?? 0) > 0).slice(0, 5);
    if (shown.length === 0) {
      text(ctx, 'Mine a word and its', 1016, y, 13, PALETTE.dim, 'left', 600);
      text(ctx, 'shelf lights up here.', 1016, y + 20, 13, PALETTE.dim, 'left', 600);
    } else {
      for (const c of shown) {
        const n = counts.get(c.name) ?? 0;
        text(ctx, c.name, 1016, y, 13, PALETTE.text, 'left', 700);
        text(ctx, `${n} mined · ${c.words.length} in the book`, 1248, y, 11, PALETTE.dim, 'right', 600);
        y += 24;
      }
    }
    // Stats strip at the bottom.
    const sy = 600;
    text(ctx, 'THIS DIG', 1016, sy, 12, PALETTE.dim, 'left', 700);
    text(ctx, `BEST CHAIN ${world.bestChain} · LONGEST ${world.longestWord ? world.longestWord.toUpperCase() : '—'}`, 1016, sy + 22, 12, PALETTE.text, 'left', 600);
    text(ctx, `LETTERS MINED ${world.lettersMined} · ACCURACY ${world.accuracy()}%`, 1016, sy + 42, 12, PALETTE.text, 'left', 600);
  }

  drawGrid(ctx, world) {
    // The well frame.
    panel(ctx, GRID_X - 14, GRID_Y - 14, GRID_COLS * PITCH + 20, GRID_ROWS * PITCH + 20, '#241a10');
    const inPath = new Set(world.path.map((p) => `${p.c},${p.r}`));
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = world.grid[r][c];
        const x = GRID_X + c * PITCH;
        const y = GRID_Y + r * PITCH;
        const selected = inPath.has(`${c},${r}`);
        const linkGlow = world.lastLetter !== '' && cell && cell.letter === world.lastLetter && !selected && world.state === 'playing';
        ctx.fillStyle = cell && cell.gold ? '#f7dc7d' : selected ? PALETTE.tileSel : PALETTE.tile;
        rr(ctx, x, y, CELL, CELL, 10);
        ctx.fill();
        ctx.strokeStyle = cell && cell.gold ? PALETTE.goldDeep : selected ? '#a8822e' : PALETTE.tileEdge;
        ctx.lineWidth = cell && cell.gold ? 3 : 2;
        ctx.stroke();
        if (linkGlow) {
          ctx.strokeStyle = PALETTE.green;
          ctx.lineWidth = 3;
          rr(ctx, x + 3, y + 3, CELL - 6, CELL - 6, 8);
          ctx.stroke();
        }
        if (cell) {
          text(ctx, cell.letter.toUpperCase(), x + CELL / 2, y + CELL / 2 + 17, 44, '#3a2a12', 'center', 800);
          if (cell.gold) {
            text(ctx, '★', x + CELL - 14, y + 20, 15, '#a8822e', 'center', 800);
          }
        }
      }
    }
    // Path connector line through the selected tiles.
    if (world.path.length > 1) {
      ctx.strokeStyle = 'rgba(58,42,18,0.85)';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      world.path.forEach((p, i) => {
        const x = GRID_X + p.c * PITCH + CELL / 2;
        const y = GRID_Y + p.r * PITCH + CELL / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    // Banner (shaft announcements) across the grid.
    if (world.banner && world.banner.t > 0) {
      const alpha = Math.min(1, world.banner.t);
      ctx.globalAlpha = alpha;
      const bw = 520;
      const bx = GRID_X + (GRID_COLS * PITCH - bw) / 2;
      const by = GRID_Y + 180;
      ctx.fillStyle = 'rgba(20,13,6,0.88)';
      rr(ctx, bx, by, bw, 74, 10);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
      text(ctx, world.banner.text, bx + bw / 2, by + 30, 22, PALETTE.gold, 'center', 800);
      text(ctx, world.banner.sub, bx + bw / 2, by + 56, 12, PALETTE.text, 'center', 600);
      ctx.globalAlpha = 1;
    }
    // Feedback message under the grid, clear of the buttons below it.
    if (world.message && world.messageT > 0) {
      const color = world.messageKind === 'bad' ? PALETTE.red : world.messageKind === 'good' ? PALETTE.green : PALETTE.text;
      text(ctx, world.message, GRID_X + (GRID_COLS * PITCH) / 2, GRID_Y + GRID_ROWS * PITCH + 22, 14, color, 'center', 700);
    }
  }

  drawBottomBar(ctx, world) {
    // Current word, big, left of the buttons.
    const word = world.current.toUpperCase();
    text(ctx, word || 'TYPE OR CLICK…', GRID_X, 694, 22, word ? PALETTE.text : PALETTE.dim, 'left', 800);
    if (world.hintWord) {
      text(ctx, `HINT: ${world.hintWord.slice(0, 3).toUpperCase()}…`, 360, 712, 12, PALETTE.blue, 'left', 600);
    }
    // Buttons.
    const btn = (b, label, enabled, fill) => {
      ctx.fillStyle = enabled ? fill : '#3a2c1e';
      rr(ctx, b.x, b.y, b.w, b.h, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, label, b.x + b.w / 2, b.y + 26, 15, enabled ? '#1d130b' : PALETTE.dim, 'center', 800);
    };
    btn(MINE_BTN, '⛏ MINE IT  (ENTER)', world.current.length >= 3, PALETTE.gold);
    btn(CLEAR_BTN, 'CLEAR (ESC)', world.current.length > 0, '#c9a86f');
    btn(HINT_BTN, 'HINT  −15 PTS', true, '#6fc3e8');
    btn(CODEX_BTN, '📖 WORDBOOK', true, '#7ec850');
  }

  drawPopups(ctx, world) {
    for (const p of world.popups) {
      ctx.globalAlpha = Math.min(1, p.t);
      text(ctx, p.text, p.x, p.y, p.size, p.color, 'center', 800);
    }
    ctx.globalAlpha = 1;
    for (const p of world.particles) {
      ctx.globalAlpha = Math.min(1, p.t * 1.4);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawTitle(ctx, world) {
    ctx.fillStyle = 'rgba(20,13,6,0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Title panel.
    panel(ctx, 150, 48, 980, 624, '#2a1d11');
    text(ctx, '⛏  WORDWELL  ⛏', 640, 118, 56, PALETTE.gold, 'center', 800);
    text(ctx, 'DIG WORDS OUT OF THE WELL — CHAIN THEM BY THEIR END LETTER', 640, 148, 16, PALETTE.text, 'center', 700);
    text(ctx, 'A word that starts with the last letter of the word before it keeps the LINK alive —', 640, 176, 14, PALETTE.dim, 'center', 600);
    text(ctx, 'each linked word lifts the multiplier: x1.0 → x1.5 → x2.0 → … → x4.0. Break the link and it resets.', 640, 196, 14, PALETTE.dim, 'center', 600);
    // Mode cards.
    const cards = [
      { key: '1', mode: 'daily', title: 'DAILY WELL', line1: 'One fixed well — 3 December', line2: 'Mine 12 words to clear it', best: `BEST ${fmt(world.bestDaily)}` },
      { key: '2', mode: 'sprint', title: 'SPRINT · 90 SECONDS', line1: 'Against the clock', line2: 'As many chained words as you can', best: `BEST ${fmt(world.best)}` },
      { key: '3', mode: 'endless', title: 'ENDLESS DIG', line1: 'No clock, no mercy', line2: 'Three bad words sink the dig', best: `${LEXICON_SIZE} WORDS IN THE BOOK` },
    ];
    cards.forEach((card, i) => {
      const x = 190 + i * 310;
      panel(ctx, x, 220, 290, 170, PALETTE.panelLight);
      text(ctx, `[${card.key}]  ${card.title}`, x + 145, 252, 17, PALETTE.gold, 'center', 800);
      text(ctx, card.line1, x + 145, 286, 14, PALETTE.text, 'center', 600);
      text(ctx, card.line2, x + 145, 310, 14, PALETTE.text, 'center', 600);
      text(ctx, card.best, x + 145, 356, 13, PALETTE.dim, 'center', 700);
    });
    // How to play.
    text(ctx, 'HOW TO PLAY', 640, 436, 16, PALETTE.gold, 'center', 800);
    const rules = [
      '1 · TYPE letters or CLICK touching tiles to spell a word of 3–8 letters, then ENTER or MINE IT.',
      '2 · The word must be in the wordbook and spellable as a touching path through the well.',
      '3 · Mined letters fall away and fresh ones drop in. Gold tiles pay +50% each.',
      '4 · Start your next word with the glowing green letter — the last letter of your last word — to LINK it.',
      '5 · Clear each shaft by score to dig deeper. The WORDBOOK button opens the book; R restarts from the summary.',
    ];
    rules.forEach((r, i) => {
      text(ctx, r, 640, 466 + i * 24, 14, PALETTE.text, 'center', 600);
    });
    text(ctx, '10 shelves in the wordbook · 859 words · keyboard or mouse · no network, no account', 640, 640, 13, PALETTE.dim, 'center', 600);
  }

  statCell(ctx, x, y, w, label, value, color = PALETTE.text, size = 28) {
    panel(ctx, x, y, w, 86, PALETTE.panelLight);
    text(ctx, label, x + w / 2, y + 26, 12, PALETTE.dim, 'center', 700);
    text(ctx, value, x + w / 2, y + 62, size, color, 'center', 800);
  }

  drawLevelUp(ctx, world) {
    const s = world.levelStats ?? world.snapshotStats();
    ctx.fillStyle = 'rgba(20,13,6,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 240, 90, 800, 540, '#2a1d11');
    const shaft = SHAFTS[s.shaft];
    text(ctx, '⛏  SHAFT CLEARED  ⛏', 640, 150, 36, PALETTE.gold, 'center', 800);
    text(ctx, `SHAFT ${s.shaft + 1} — ${shaft.name} · ${fmt(shaft.target)} POINTS REACHED`, 640, 182, 16, PALETTE.text, 'center', 700);
    text(ctx, shaft.blurb, 640, 206, 14, PALETTE.dim, 'center', 600);
    const cw = 180;
    const gap = 20;
    const x0 = 640 - (4 * cw + 3 * gap) / 2;
    this.statCell(ctx, x0, 240, cw, 'SCORE', fmt(s.score), PALETTE.gold);
    this.statCell(ctx, x0 + (cw + gap), 240, cw, 'WORDS MINED', String(s.words));
    this.statCell(ctx, x0 + 2 * (cw + gap), 240, cw, 'BEST CHAIN', `${s.bestChain} LINKS`, PALETTE.green);
    this.statCell(ctx, x0 + 3 * (cw + gap), 240, cw, 'LONGEST WORD', s.longestWord ? s.longestWord.toUpperCase() : '—', PALETTE.text, 22);
    this.statCell(ctx, x0, 346, cw, 'ACCURACY', `${s.accuracy}%`);
    this.statCell(ctx, x0 + (cw + gap), 346, cw, 'LETTERS MINED', String(s.lettersMined));
    this.statCell(ctx, x0 + 2 * (cw + gap), 346, cw, 'GOLD MINED', String(s.goldMined), PALETTE.gold);
    this.statCell(ctx, x0 + 3 * (cw + gap), 346, cw, 'TIME DIGGING', `${Math.floor(s.playSeconds / 60)}:${String(s.playSeconds % 60).padStart(2, '0')}`);
    const next = SHAFTS[s.shaft + 1];
    text(ctx, `NEXT: SHAFT ${s.shaft + 2} — ${next.name} · TARGET ${fmt(next.target)} · ${next.gold} GOLD TILES`, 640, 480, 15, PALETTE.text, 'center', 700);
    text(ctx, next.blurb, 640, 506, 14, PALETTE.dim, 'center', 600);
    text(ctx, 'PRESS ENTER — DIG DEEPER', 640, 566, 20, PALETTE.gold, 'center', 800);
  }

  drawSummary(ctx, world) {
    const s = world.snapshotStats();
    ctx.fillStyle = 'rgba(20,13,6,0.78)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 150, 48, 980, 624, '#2a1d11');
    const headline = world.cleared
      ? (world.modeKey === 'daily' ? '🎉  THE WELL IS CLEARED  🎉' : '🎉  THE WORD CORE IS REACHED  🎉')
      : world.modeKey === 'sprint'
        ? '⏱  TIME UP — THE DIG ENDS  ⏱'
        : '⛏  THREE BAD WORDS — THE DIG ENDS  ⛏';
    text(ctx, headline, 640, 108, 32, PALETTE.gold, 'center', 800);
    text(ctx, `${world.mode.label} · SHAFT ${world.shaft + 1} — ${SHAFTS[world.shaft].name} · ${Math.floor(s.playSeconds / 60)}:${String(s.playSeconds % 60).padStart(2, '0')} DIGGING`, 640, 138, 14, PALETTE.text, 'center', 700);
    const cw = 180;
    const gap = 20;
    const x0 = 640 - (4 * cw + 3 * gap) / 2;
    this.statCell(ctx, x0, 164, cw, 'FINAL SCORE', fmt(s.score), PALETTE.gold);
    this.statCell(ctx, x0 + (cw + gap), 164, cw, 'WORDS MINED', String(s.words));
    this.statCell(ctx, x0 + 2 * (cw + gap), 164, cw, 'BEST CHAIN', `${s.bestChain} LINKS`, PALETTE.green);
    this.statCell(ctx, x0 + 3 * (cw + gap), 164, cw, 'LONGEST WORD', s.longestWord ? `${s.longestWord.toUpperCase()} · ${s.longestWord.length}` : '—', PALETTE.text, 22);
    this.statCell(ctx, x0, 266, cw, 'ACCURACY', `${s.accuracy}%`);
    this.statCell(ctx, x0 + (cw + gap), 266, cw, 'LETTERS MINED', String(s.lettersMined));
    this.statCell(ctx, x0 + 2 * (cw + gap), 266, cw, 'GOLD MINED', String(s.goldMined), PALETTE.gold);
    this.statCell(ctx, x0 + 3 * (cw + gap), 266, cw, 'HINTS USED', String(s.hintsUsed));
    // Words by shelf.
    text(ctx, 'WORDS BY SHELF', 640, 398, 15, PALETTE.gold, 'center', 800);
    const counts = world.categoryCounts();
    const rows = CATEGORIES.filter((c) => (counts.get(c.name) ?? 0) > 0);
    if (rows.length === 0) {
      text(ctx, 'No words mined this dig — the well keeps its secrets.', 640, 428, 14, PALETTE.dim, 'center', 600);
    } else {
      let y = 424;
      const max = Math.max(...rows.map((c) => counts.get(c.name) ?? 0));
      for (const c of rows) {
        const n = counts.get(c.name) ?? 0;
        text(ctx, c.name, 300, y, 14, PALETTE.text, 'left', 700);
        ctx.fillStyle = '#140d06';
        rr(ctx, 430, y - 12, 520, 14, 7);
        ctx.fill();
        ctx.fillStyle = PALETTE.green;
        rr(ctx, 430, y - 12, Math.max(14, (520 * n) / max), 14, 7);
        ctx.fill();
        text(ctx, `${n} mined · ${c.words.length} in the book`, 960, y, 13, PALETTE.dim, 'left', 600);
        y += 24;
      }
    }
    text(ctx, 'PRESS R — DIG A NEW WELL', 640, 648, 20, PALETTE.gold, 'center', 800);
  }

  drawCodex(ctx, world) {
    ctx.fillStyle = 'rgba(20,13,6,0.85)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 190, 56, 900, 608, '#2a1d11');
    text(ctx, '📖  THE WORDBOOK  📖', 640, 108, 32, PALETTE.gold, 'center', 800);
    text(ctx, `${LEXICON_SIZE} WORDS ON 10 SHELVES — EVERY WORD THE WELL ACCEPTS`, 640, 136, 14, PALETTE.text, 'center', 700);
    const counts = world.categoryCounts();
    let y = 176;
    for (const c of CATEGORIES) {
      const n = counts.get(c.name) ?? 0;
      text(ctx, c.name, 230, y, 16, PALETTE.text, 'left', 800);
      text(ctx, c.blurb, 230, y + 20, 12, PALETTE.dim, 'left', 600);
      // Sample words, clipped so they never run into the mined count.
      ctx.save();
      ctx.beginPath();
      ctx.rect(470, y - 18, 460, 26);
      ctx.clip();
      text(ctx, c.words.slice(0, 12).join(', '), 470, y, 13, PALETTE.muted, 'left', 600);
      ctx.restore();
      text(ctx, `${n}/${c.words.length} MINED`, 1050, y, 14, n > 0 ? PALETTE.green : PALETTE.dim, 'right', 700);
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.beginPath();
      ctx.moveTo(230, y + 30);
      ctx.lineTo(1050, y + 30);
      ctx.stroke();
      y += 46;
    }
    text(ctx, 'PRESS C OR ESC — BACK TO THE DIG', 640, 650, 16, PALETTE.gold, 'center', 800);
  }
}
