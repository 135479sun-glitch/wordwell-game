// Tiny WebAudio bleeps for the well: a tick while typing, a chime when a
// word is mined, a low thunk for a bad word. No audio files, no network.
// Everything is created lazily on the first user gesture so headless runs
// stay silent, and a muted bank never touches the context.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  resume() {
    if (this.muted) return;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch {
      this.ctx = null;
    }
  }

  blip(freq, dur, type = 'sine', gain = 0.05) {
    if (this.muted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + dur);
    } catch {
      // Audio is decoration; a failure never breaks the game.
    }
  }

  tick() {
    this.blip(660, 0.05, 'triangle', 0.03);
  }

  mine() {
    this.blip(523, 0.09, 'sine', 0.06);
    setTimeout(() => this.blip(784, 0.12, 'sine', 0.06), 70);
  }
}
