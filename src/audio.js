// Small synthesised sound set (Web Audio, no samples). Everything is short
// and quiet: cloth, mat thuds, a bell for points, a buzzer for time.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem('bjj-muted') === '1';
    } catch {
      /* storage unavailable */
    }
  }

  // Must be called from a user gesture.
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, len);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    try {
      localStorage.setItem('bjj-muted', m ? '1' : '0');
    } catch {
      /* storage unavailable */
    }
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  get ready() {
    return this.ctx && this.ctx.state === 'running' && !this.muted;
  }

  env(gain, attack, decay, peak) {
    const t = this.ctx.currentTime;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak * gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(this.master);
    return g;
  }

  noise(dur, type, f0, f1, q, gain, attack = 0.005) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filt = this.ctx.createBiquadFilter();
    filt.type = type;
    filt.Q.value = q;
    filt.frequency.setValueAtTime(f0, t);
    filt.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    src.connect(filt);
    filt.connect(this.env(gain, attack, dur, 1));
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + attack + 0.05);
  }

  tone(f0, f1, dur, wave, gain, attack = 0.004) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = wave;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    o.connect(this.env(gain, attack, dur, 1));
    o.start(t);
    o.stop(t + dur + attack + 0.05);
  }

  whoosh() {
    this.noise(0.28, 'bandpass', 500, 1800, 1.2, 0.16, 0.06);
  }

  thud(strength = 1) {
    this.tone(95, 38, 0.3, 'sine', 0.7 * strength);
    this.noise(0.14, 'lowpass', 900, 120, 0.7, 0.35 * strength);
  }

  knock() {
    this.tone(180, 90, 0.09, 'triangle', 0.25);
    this.noise(0.07, 'lowpass', 1400, 300, 0.7, 0.16);
  }

  tick() {
    this.noise(0.035, 'bandpass', 2400, 1600, 3, 0.1, 0.002);
  }

  bell() {
    this.tone(880, 878, 0.7, 'sine', 0.16);
    this.tone(1320, 1316, 0.5, 'sine', 0.08);
  }

  slap() {
    this.noise(0.05, 'bandpass', 1800, 700, 1.5, 0.3, 0.002);
  }

  buzzer() {
    this.tone(196, 196, 0.7, 'square', 0.1, 0.01);
    this.tone(147, 147, 0.7, 'square', 0.08, 0.01);
  }
}

export const sound = new Sfx();
