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

export type MusicTrack =
  "menu" | "battle" | "battleAlt" | "risingFightSpirit" | "bossBrunj" | "bossMisty" | "bossGlando" | "bossLucifer" | "bossRasgaMortalha" | "bossBabaYaga" | "campanario" | "geada" | "trainingDebug" | "custom";

export const YOUTUBE_TRACKS: Record<Exclude<MusicTrack, "custom">, string> = {
  menu: "dh1qqLbuBww",
  battle: "VVPUjo87jdc",
  battleAlt: "W-gN-rUxtio",
  risingFightSpirit: "zkPZkup8yhY",
  bossBrunj: "NFjE5A4UAJI",
  bossMisty: "PIF4So6xcU8",
  bossGlando: "H2ManC9QcNs",
  bossLucifer: "0I6A6byp2Hc",
  bossRasgaMortalha: "CkaE237oiwE",
  bossBabaYaga: "6ODNxy3YOPU",
  campanario: "CkaE237oiwE",
  geada: "xX7V3ReOI8c",
  trainingDebug: "zkPZkup8yhY",
};

/** Extrai o ID de 11 caracteres de qualquer URL do YouTube. */
export function extractYouTubeId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
  return m?.[1] ?? null;
}

/**
 * Tocador de música de fundo via iframe do YouTube (em loop e oculto).
 * Só inicia após o primeiro clique/toque do jogador.
 */
export class Music {
  private iframe: HTMLIFrameElement | null = null;
  private currentVideoId: string | null = null;
  private unlocked = false;
  muted = false;
  volume = 0.35;
  customUrl = "";

  unlock(): void {
    this.unlocked = true;
    if (this.currentVideoId && !this.muted) {
      this.mountIframe(this.currentVideoId);
    }
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (m) {
      this.unmountIframe();
    } else if (this.unlocked && this.currentVideoId) {
      this.mountIframe(this.currentVideoId);
    }
  }

  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    this.postYouTube("setVolume", [Math.round(this.volume * 100)]);
  }

  setCustomUrl(url: string): void {
    this.customUrl = url;
  }

  play(track: MusicTrack): void {
    const customId = extractYouTubeId(this.customUrl);
    // Nas batalhas comuns, se o jogador colocou um link próprio, prioriza ele.
    const videoId =
      track === "custom" || (customId && (track === "battle" || track === "battleAlt"))
        ? customId
        : YOUTUBE_TRACKS[track];
    if (!videoId) return;
    if (this.currentVideoId === videoId && this.iframe) return;

    this.currentVideoId = videoId;
    if (!this.unlocked || this.muted) return;
    this.mountIframe(videoId);
  }

  /** Resume the current track after an Arcade result without restarting it. */
  resume(track: MusicTrack): void {
    this.play(track);
    if (this.iframe) this.postYouTube("playVideo", []);
  }

  stop(): void {
    this.currentVideoId = null;
    this.unmountIframe();
  }

  private mountIframe(videoId: string): void {
    if (typeof document === "undefined") return;
    const src =
      `https://www.youtube-nocookie.com/embed/${videoId}` +
      `?autoplay=1&loop=1&playlist=${videoId}&enablejsapi=1&controls=0&rel=0`;

    if (!this.iframe) {
      const el = document.createElement("iframe");
      el.setAttribute("allow", "autoplay; encrypted-media");
      el.setAttribute("title", "Trilha Sonora");
      el.style.position = "fixed";
      el.style.width = "1px";
      el.style.height = "1px";
      el.style.opacity = "0";
      el.style.pointerEvents = "none";
      el.style.left = "-9999px";
      el.onload = () => {
        this.postYouTube("setVolume", [Math.round(this.volume * 100)]);
      };
      document.body.appendChild(el);
      this.iframe = el;
    }

    if (this.iframe.src !== src) {
      this.iframe.src = src;
    }
  }

  private unmountIframe(): void {
    if (this.iframe) {
      this.iframe.remove();
      this.iframe = null;
    }
  }

  private postYouTube(func: string, args: unknown[]): void {
    if (!this.iframe?.contentWindow) return;
    this.iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  }
}
