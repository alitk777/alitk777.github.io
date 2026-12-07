// Synthesized sound, no assets: typewriter keys, the carriage bell, a stamp thump and the veil whoosh.
// Off by default; browsers only allow audio after a gesture, and the toggle is that gesture.

export type Sound = {
  key(): void;
  bell(): void;
  thump(): void;
  whoosh(): void;
  enabled(): boolean;
  set(on: boolean): void;
  dispose(): void;
};

export function createSound(): Sound {
  let ctx: AudioContext | null = null;
  let noise: AudioBuffer | null = null;
  let on = false;
  let lastKey = 0;
  try {
    on = localStorage.getItem("cv-sound") === "on";
  } catch {}

  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      noise = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  };

  const env = (c: AudioContext, peak: number, attack: number, decay: number) => {
    const g = c.createGain();
    const t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  };

  const burst = (c: AudioContext, freq: number, q: number, peak: number, decay: number, type: BiquadFilterType = "bandpass") => {
    const src = c.createBufferSource();
    src.buffer = noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = env(c, peak, 0.002, decay);
    src.connect(f).connect(g).connect(c.destination);
    src.start(c.currentTime, Math.random() * 0.5);
    src.stop(c.currentTime + decay + 0.05);
  };

  const tone = (c: AudioContext, freq: number, peak: number, decay: number, type: OscillatorType = "sine") => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const g = env(c, peak, 0.004, decay);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + decay + 0.05);
  };

  return {
    key() {
      if (!on) return;
      const now = performance.now();
      if (now - lastKey < 32) return;
      lastKey = now;
      const c = ensure();
      if (!c) return;
      burst(c, 1900 + Math.random() * 1500, 1.1, 0.32, 0.045);
      tone(c, 120 + Math.random() * 40, 0.12, 0.05, "triangle");
    },
    bell() {
      if (!on) return;
      const c = ensure();
      if (!c) return;
      tone(c, 2093, 0.12, 0.9);
      tone(c, 3136, 0.05, 0.6);
    },
    thump() {
      if (!on) return;
      const c = ensure();
      if (!c) return;
      burst(c, 300, 0.7, 0.4, 0.12, "lowpass");
      tone(c, 82, 0.3, 0.16);
    },
    whoosh() {
      if (!on) return;
      const c = ensure();
      if (!c || !noise) return;
      const src = c.createBufferSource();
      src.buffer = noise;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 0.8;
      const t = c.currentTime;
      f.frequency.setValueAtTime(300, t);
      f.frequency.exponentialRampToValueAtTime(2600, t + 0.8);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
      src.connect(f).connect(g).connect(c.destination);
      src.start(t);
      src.stop(t + 1.05);
    },
    enabled: () => on,
    set(v) {
      on = v;
      try {
        localStorage.setItem("cv-sound", v ? "on" : "off");
      } catch {}
      if (v) {
        ensure();
        this.key();
      }
    },
    dispose() {
      void ctx?.close();
      ctx = null;
    },
  };
}
