// Wordwell boot: canvas, the state machine (title / playing / levelup /
// over, plus the wordbook overlay), the frame loop, and the screenshot
// hook (?shot=). The game itself lives in world.js (simulation) and
// render.js (drawing).
import { VIEW_W, VIEW_H, GRID_X, GRID_Y, CELL, GAP, GRID_COLS, GRID_ROWS, MINE_BTN, CLEAR_BTN, HINT_BTN, CODEX_BTN, BEST_KEY, BEST_DAILY_KEY } from './config.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { createInput } from './input.js';
import { SoundBank } from './audio.js';
import { sceneForShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const world = new World(20261203);
const renderer = new Renderer(canvas);
const input = createInput(canvas);
const sounds = new SoundBank();

try {
  world.best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
  world.bestDaily = Number(window.localStorage.getItem(BEST_DAILY_KEY) ?? 0) || 0;
} catch {
  // Private mode or no storage: bests just start at 0.
}

let showCodex = false;
let last = performance.now();

// A screenshot scene (?shot=play|combo|level|summary) stages a frozen
// state of the real game and the loop draws it; a debug handle (?debug=1)
// lets a play-test drive the same world. Neither changes how the game plays.
const params = new URLSearchParams(window.location.search);
const shotScene = sceneForShot(params.get('shot') || '');
if (shotScene) {
  shotScene(world);
} else {
  world.state = 'title';
}
if (params.has('debug')) {
  window.WORDWELL = { world, input, sounds };
}

function tileAt(x, y) {
  const pitch = CELL + GAP;
  const c = Math.floor((x - GRID_X) / pitch);
  const r = Math.floor((y - GRID_Y) / pitch);
  if (c < 0 || c >= GRID_COLS || r < 0 || r >= GRID_ROWS) return null;
  const lx = x - (GRID_X + c * pitch);
  const ly = y - (GRID_Y + r * pitch);
  if (lx > CELL || ly > CELL) return null;
  return { c, r };
}

function inRect(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function handleClick(click) {
  if (!click) return;
  const { x, y } = click;
  if (world.state === 'title') {
    // Mode cards: 190 + i*310, 220..390.
    for (let i = 0; i < 3; i++) {
      const cx = 190 + i * 310;
      if (x >= cx && x <= cx + 290 && y >= 220 && y <= 390) {
        sounds.resume();
        world.startPlaying(['daily', 'sprint', 'endless'][i]);
        showCodex = false;
        return;
      }
    }
    return;
  }
  if (world.state === 'playing') {
    const tile = tileAt(x, y);
    if (tile) {
      world.clickTile(tile.c, tile.r);
      sounds.tick();
      return;
    }
    if (inRect(x, y, MINE_BTN)) {
      world.submitWord();
      sounds.mine();
      return;
    }
    if (inRect(x, y, CLEAR_BTN)) {
      world.clearWord();
      return;
    }
    if (inRect(x, y, HINT_BTN)) {
      world.hint();
      return;
    }
    if (inRect(x, y, CODEX_BTN)) {
      showCodex = !showCodex;
      return;
    }
  }
}

function handleActions(actions) {
  if (actions & 1) {
    // Enter / mine.
    if (world.state === 'playing') {
      world.submitWord();
      sounds.mine();
    } else if (world.state === 'levelup') {
      world.continueFromLevel();
    }
  }
  if (actions & 2) {
    // Backspace.
    if (world.state === 'playing') world.dropLetter();
  }
  if (actions & 4) {
    // Escape: clear the word, or close the codex.
    if (showCodex) showCodex = false;
    else if (world.state === 'playing') world.clearWord();
  }
  if (actions & 8) {
    // Space: start the daily well from the title, or continue a level.
    if (world.state === 'title') {
      sounds.resume();
      world.startPlaying('daily');
    } else if (world.state === 'levelup') {
      world.continueFromLevel();
    }
  }
  if (actions & 16 && world.state === 'title') {
    sounds.resume();
    world.startPlaying('daily');
  }
  if (actions & 32 && world.state === 'title') {
    sounds.resume();
    world.startPlaying('sprint');
  }
  if (actions & 64 && world.state === 'title') {
    sounds.resume();
    world.startPlaying('endless');
  }
  if (actions & 128) {
    // C: the wordbook, from anywhere.
    showCodex = !showCodex;
  }
  if (actions & 256) sounds.muted = !sounds.muted;
  if (actions & 512) {
    // R: a fresh well from the summary, or back to the title mid-dig.
    if (world.state === 'over') {
      world.wellsCleared++;
      world.startPlaying(world.modeKey);
    } else if (world.state !== 'title') {
      world.state = 'title';
      showCodex = false;
    }
  }
}

function saveBests() {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.max(world.best, world.score)));
    window.localStorage.setItem(BEST_DAILY_KEY, String(world.bestDaily));
  } catch {
    // No storage: bests are session-only.
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const typed = input.takeTyped();
  const actions = input.takeActions();
  if (world.state === 'playing') {
    // While playing, C / M / R are letters first: a word with R in it
    // must stay typable, so their command flags are ignored here.
    if (typed) {
      world.typeLetters(typed);
      sounds.tick();
    }
    handleActions(actions & ~(128 | 256 | 512));
  } else {
    // Outside play the same keys are commands (R restarts from the
    // summary, C opens the wordbook, M mutes); typed letters are dropped.
    handleActions(actions);
  }
  handleClick(input.takeClick());
  if (!world.frozen) {
    const wasOver = world.state === 'over';
    world.update(dt);
    if (world.state === 'over' && !wasOver) saveBests();
  }
  renderer.render(world, showCodex);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
