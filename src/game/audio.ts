/** Small synthesized sound set (Web Audio). Starts on the first user gesture. */

export class Sfx {
  private ctx: AudioContext | null = null;

  private master: GainNode | null = null;

  muted = false;

  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();

      return;
    }

    try {
      const Ctor = window.AudioContext;

      this.ctx = new Ctor();

      this.master = this.ctx.createGain();

      this.master.gain.value = this.muted ? 0 : 0.5;

      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  setMuted(m: boolean): void {
    this.muted = m;

    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  private tone(type: OscillatorType, from: number, to: number, dur: number, vol: number, delay = 0): void {
    if (!this.ctx || !this.master) return;

    const t = this.ctx.currentTime + delay;

    const o = this.ctx.createOscillator();

    const g = this.ctx.createGain();

    o.type = type;

    o.frequency.setValueAtTime(from, t);

    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);

    g.gain.setValueAtTime(vol, t);

    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    o.connect(g).connect(this.master);

    o.start(t);

    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol: number, freq: number, q = 1): void {
    if (!this.ctx || !this.master) return;

    const t = this.ctx.currentTime;

    const len = Math.floor(this.ctx.sampleRate * dur);

    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);

    const data = buf.getChannelData(0);

    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);

    const src = this.ctx.createBufferSource();

    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();

    filter.type = "bandpass";

    filter.frequency.value = freq;

    filter.Q.value = q;

    const g = this.ctx.createGain();

    g.gain.setValueAtTime(vol, t);

    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter).connect(g).connect(this.master);

    src.start(t);
  }

  swing(): void {
    this.noise(0.14, 0.25, 1800, 0.8);
  }

  hit(heavy: boolean): void {
    this.noise(heavy ? 0.22 : 0.1, heavy ? 0.6 : 0.4, heavy ? 500 : 900, 0.7);

    this.tone("square", heavy ? 150 : 220, 50, heavy ? 0.2 : 0.1, heavy ? 0.35 : 0.2);
  }

  cast(): void {
    this.tone("triangle", 420, 900, 0.18, 0.25);
  }

  ult(): void {
    this.tone("sawtooth", 110, 660, 0.5, 0.3);

    this.tone("triangle", 220, 1320, 0.6, 0.25, 0.05);

    this.noise(0.5, 0.3, 300, 0.5);
  }

  blast(): void {
    this.noise(0.5, 0.7, 180, 0.4);

    this.tone("sine", 120, 30, 0.45, 0.5);
  }

  heal(): void {
    this.tone("sine", 520, 1040, 0.22, 0.2);
  }

  ko(): void {
    this.tone("sawtooth", 300, 40, 0.8, 0.35);

    this.noise(0.6, 0.5, 250, 0.5);
  }

  beep(high: boolean): void {
    this.tone("square", high ? 880 : 440, high ? 880 : 440, high ? 0.35 : 0.12, 0.18);
  }
}
