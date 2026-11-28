/** Kleine Geräusche, direkt im Browser erzeugt (keine Audiodateien nötig). */
let ctx: AudioContext | null = null;

export function audio(): AudioContext | null {
  try {
    if (!ctx) {
      // iPad: Töne und Ansagen auch abspielen, wenn das Gerät auf lautlos steht
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) nav.audioSession.type = 'playback';
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.15) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.08),
  move: () => tone(520, 0, 0.12, 'sine', 0.1),
  light: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.07, 0.25, 'triangle', 0.1)),
  fizzle: () => tone(300, 0, 0.15, 'sawtooth', 0.04),
  bump: () => {
    tone(180, 0, 0.18, 'square', 0.06);
    tone(140, 0.12, 0.2, 'square', 0.05);
  },
  win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.1)),
  /** Muss einmal durch einen Fingertipp ausgelöst werden, damit iPad Töne erlaubt */
  unlock: () => audio(),
};
