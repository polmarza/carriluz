import type { Stroke } from './text';

/** Tecleo sintetizado: golpe grave, clic metálico y, al cambiar de línea, el trinquete del papel. */
export class Typewriter {
  enabled = true;
  private ctx: AudioContext | null = null;
  private out: AudioNode | null = null;
  private noise: AudioBuffer | null = null;

  /** Los navegadores solo dejan sonar tras un gesto: llamar desde uno. */
  wake(): void {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const ctx = new AudioContext({ latencyHint: 'interactive' });
        const limiter = ctx.createDynamicsCompressor();
        const master = ctx.createGain();
        master.gain.value = 0.55;
        master.connect(limiter).connect(ctx.destination);
        const buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        this.ctx = ctx;
        this.out = master;
        this.noise = buffer;
      }
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {});
    } catch {
      this.enabled = false; // Sin audio disponible se escribe igual.
    }
  }

  play(stroke: Stroke | 'feed'): void {
    if (!this.enabled) return;
    this.wake();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const vary = 0.9 + Math.random() * 0.2;
    switch (stroke) {
      case 'key':
        this.burst(t, 2600 * vary, 1.2, 0.028, 0.75 * vary);
        this.burst(t + 0.004, 5200 * vary, 5, 0.018, 0.5);
        this.thump(t, 170 * vary, 0.05, 0.4);
        this.burst(t + 0.055 + Math.random() * 0.02, 3400 * vary, 3, 0.014, 0.14);
        break;
      case 'space':
        this.burst(t, 900 * vary, 1, 0.04, 0.6);
        this.thump(t, 115 * vary, 0.08, 0.5);
        break;
      case 'erase':
        this.burst(t, 1500 * vary, 2, 0.03, 0.4);
        this.burst(t + 0.03, 2300 * vary, 4, 0.02, 0.3);
        break;
      case 'return':
        this.ratchet(t, 7, 0.022, 0.4);
        this.thump(t + 0.17, 95, 0.13, 0.7);
        this.burst(t + 0.17, 1100 * vary, 1, 0.06, 0.6);
        break;
      case 'feed':
        this.ratchet(t + 0.03, 4, 0.024, 0.22);
        break;
    }
  }

  private ratchet(t: number, teeth: number, gap: number, gain: number): void {
    for (let i = 0; i < teeth; i++) this.burst(t + i * gap, 3000 + Math.random() * 500, 6, 0.012, gain);
  }

  private burst(t: number, freq: number, q: number, length: number, gain: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length * 2.5);
    src.connect(filter).connect(env).connect(this.out!);
    src.start(t, Math.random() * 0.3, length * 3);
  }

  private thump(t: number, freq: number, length: number, gain: number): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.5, t + length);
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(env).connect(this.out!);
    osc.start(t);
    osc.stop(t + length);
  }
}
