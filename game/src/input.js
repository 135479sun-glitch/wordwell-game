// Keyboard and pointer input for the well. Typing letters builds the
// current word (the game finds a path for it on the grid); Enter mines it,
// Backspace drops the last letter, Escape clears. Clicking tiles chains
// them by adjacency; clicking MINE IT / CLEAR / HINT hits the canvas
// buttons. One-shot presses are queued as flags and taken once by the
// loop, so a press between two frames is never lost or counted twice.
export function createInput(canvas) {
  let actions = 0;
  let typed = '';
  let pointer = { x: -1, y: -1, clicked: false, down: false };

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === 'Enter') {
      if (!event.repeat) actions |= 1; // mine
    } else if (event.code === 'Backspace') {
      if (!event.repeat) actions |= 2; // drop letter
      event.preventDefault();
    } else if (event.code === 'Escape') {
      if (!event.repeat) actions |= 4; // clear word
    } else if (event.code === 'KeyC' || event.code === 'KeyM' || event.code === 'KeyR') {
      // C / M / R double as letters and as commands: the loop decides
      // which by game state (a letter while playing, a command elsewhere),
      // so both the flag and the letter are queued.
      if (!event.repeat) {
        actions |= event.code === 'KeyC' ? 128 : event.code === 'KeyM' ? 256 : 512;
        typed += event.code.slice(3).toLowerCase();
      }
    } else if (/^Key[A-Z]$/.test(event.code)) {
      if (!event.repeat) typed += event.code.slice(3).toLowerCase();
    } else if (event.code === 'Space') {
      if (!event.repeat) actions |= 8; // confirm / start
      event.preventDefault();
    } else if (event.code === 'Digit1') {
      if (!event.repeat) actions |= 16;
    } else if (event.code === 'Digit2') {
      if (!event.repeat) actions |= 32;
    } else if (event.code === 'Digit3') {
      if (!event.repeat) actions |= 64;
    } else {
      return;
    }
    event.preventDefault();
  });

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toGameCoords(event);
    pointer.x = p.x;
    pointer.y = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGameCoords(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    pointer.clicked = true;
  });
  window.addEventListener('pointerup', () => {
    pointer.down = false;
  });
  window.addEventListener('blur', () => {
    pointer.down = false;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeTyped() {
      const t = typed;
      typed = '';
      return t;
    },
    takeClick() {
      const c = pointer.clicked;
      pointer.clicked = false;
      return c ? { x: pointer.x, y: pointer.y } : null;
    },
    pointer() {
      return pointer;
    },
  };
}
