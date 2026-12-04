// All sounds and music are synthesised with WebAudio — original, license-free.
let ctx: AudioContext | null = null;
let sfxOn = true;
let musicOn = false;
let musicTimer: number | null = null;
let musicGain: GainNode | null = null;
let currentTheme: Theme = 'map';

export type Theme = 'map' | 'dance' | 'winter' | 'tv' | 'mystery';

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, when = 0, dest?: AudioNode) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + when;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest ?? c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  setEnabled(v: boolean) { sfxOn = v; },
  click() { if (sfxOn) tone(660, 0.08, 'triangle', 0.08); },
  ok() { if (!sfxOn) return; tone(784, 0.12, 'triangle'); tone(1046, 0.18, 'triangle', 0.15, 0.1); },
  bad() { if (!sfxOn) return; tone(220, 0.2, 'sawtooth', 0.08); tone(180, 0.25, 'sawtooth', 0.08, 0.12); },
  win() { if (!sfxOn) return; [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.25, 'triangle', 0.13, i * 0.09)); },
  coin() { if (!sfxOn) return; tone(988, 0.07, 'square', 0.06); tone(1318, 0.15, 'square', 0.06, 0.07); },
  beat(accent = false) { if (sfxOn) tone(accent ? 140 : 110, 0.12, 'sine', accent ? 0.35 : 0.2); },
  chop() { if (sfxOn) tone(300 + Math.random() * 80, 0.05, 'square', 0.05); },
  sizzle() { if (!sfxOn) return; for (let i = 0; i < 6; i++) tone(2000 + Math.random() * 2000, 0.04, 'sawtooth', 0.01, i * 0.05); },
  ding() { if (sfxOn) { tone(1568, 0.6, 'sine', 0.12); tone(2093, 0.6, 'sine', 0.06, 0.02); } },
  suspense() { if (sfxOn) [392, 370, 349].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, i * 0.45)); },
};

// Simple procedural music loops per theme (original chord progressions).
const THEMES: Record<Theme, { bpm: number; chords: number[][]; wave: OscillatorType; bass: boolean }> = {
  map: { bpm: 92, chords: [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]], wave: 'triangle', bass: true },
  winter: { bpm: 84, chords: [[293.7, 370, 440], [246.9, 293.7, 370], [196, 246.9, 293.7], [220, 277.2, 329.6]], wave: 'sine', bass: false },
  dance: { bpm: 112, chords: [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [164.8, 207.7, 246.9]], wave: 'square', bass: true },
  tv: { bpm: 100, chords: [[261.6, 311.1, 392], [233.1, 293.7, 349.2], [207.7, 261.6, 311.1], [196, 246.9, 293.7]], wave: 'sawtooth', bass: true },
  mystery: { bpm: 70, chords: [[220, 261.6, 329.6], [207.7, 246.9, 311.1], [196, 233.1, 293.7], [207.7, 246.9, 329.6]], wave: 'sine', bass: true },
};

export function bpmOf(theme: Theme) { return THEMES[theme].bpm; }

function startLoop() {
  stopLoop();
  const c = ac();
  musicGain = c.createGain();
  musicGain.gain.value = 0.35;
  musicGain.connect(c.destination);
  const th = THEMES[currentTheme];
  const beat = 60 / th.bpm;
  let step = 0;
  const tick = () => {
    if (!musicOn || !musicGain) return;
    const chord = th.chords[Math.floor(step / 8) % th.chords.length];
    const n = chord[[0, 1, 2, 1, 0, 2, 1, 2][step % 8]];
    tone(n * 2, beat * 0.9, th.wave, th.wave === 'square' || th.wave === 'sawtooth' ? 0.025 : 0.05, 0, musicGain);
    if (th.bass && step % 4 === 0) tone(chord[0] / 2, beat * 1.8, 'sine', 0.09, 0, musicGain);
    step++;
  };
  tick();
  musicTimer = window.setInterval(tick, (beat * 1000) / 2);
}
function stopLoop() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = null;
  musicGain?.disconnect();
  musicGain = null;
}

export const music = {
  setEnabled(v: boolean) { musicOn = v; if (v) startLoop(); else stopLoop(); },
  setTheme(t: Theme) { if (t === currentTheme) return; currentTheme = t; if (musicOn) startLoop(); },
};
