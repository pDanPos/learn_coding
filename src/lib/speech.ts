import { phraseId } from './phrases';
import { audio } from './sound';
import type { Voice } from './store.svelte';

/**
 * Generierte Sprachansagen über die Sprachsynthese des Geräts.
 * Auf dem iPad gibt es deutsche Stimmen wie „Anna“ und „Petra“ (weiblich)
 * sowie „Markus“, „Viktor“ oder „Yannick“ (männlich). Unter Einstellungen → Bedienungshilfen →
 * Gesprochene Inhalte → Stimmen lassen sich bessere (Premium-)Stimmen laden.
 *
 * Vorrang haben fertige Sprachdateien, die beim Veröffentlichen mit der freien
 * Sprachsynthese Piper erzeugt werden (public/audio/<female|male>/<id>.mp3).
 * Nur wenn für einen Satz keine Datei existiert (z.B. beim lokalen Entwickeln),
 * spricht die Sprachausgabe des Geräts. Das iPad gibt Web-Apps dafür oft nur
 * eine einzige Stimme frei, deshalb die Dateien.
 */

// ---- Fertige Sprachdateien ----
let available: Set<string> | null = null;
export let generatedVoices: Partial<Record<Voice, string>> = {};
const indexReady = fetch('./audio/index.json')
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    available = new Set(d?.ids ?? []);
    generatedVoices = d?.voices ?? {};
  })
  .catch(() => {
    available = new Set();
  });

const buffers = new Map<string, Promise<AudioBuffer | null>>();
let current: AudioBufferSourceNode | null = null;
let playToken = 0;
const preloaded = new Set<Voice>();

function loadBuffer(gender: Voice, id: string): Promise<AudioBuffer | null> {
  const key = `${gender}/${id}`;
  let b = buffers.get(key);
  if (!b) {
    b = fetch(`./audio/${key}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((data) => {
        const ctx = audio();
        return ctx ? ctx.decodeAudioData(data) : null;
      })
      .catch(() => {
        buffers.delete(key);
        return null;
      });
    buffers.set(key, b);
  }
  return b;
}

/** Lädt alle Sätze einer Stimme vorab (schnellere Ansagen, danach offline verfügbar) */
function preload(gender: Voice) {
  if (preloaded.has(gender) || !available) return;
  preloaded.add(gender);
  for (const id of available) void loadBuffer(gender, id);
}

function stopFile() {
  playToken++;
  try {
    current?.stop();
  } catch {
    // war schon zu Ende
  }
  current = null;
}

function playFile(text: string, gender: Voice): boolean {
  const id = phraseId(text);
  if (!available?.has(id)) return false;
  preload(gender);
  const token = ++playToken;
  void loadBuffer(gender, id).then((buf) => {
    const ctx = audio();
    if (!buf || !ctx || token !== playToken) return;
    try {
      current?.stop();
    } catch {
      // ignorieren
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start();
    current = src;
  });
  return true;
}

export function hasGeneratedVoices(): Promise<boolean> {
  return indexReady.then(() => (available?.size ?? 0) > 0);
}

const FEMALE = ['anna', 'helena', 'petra', 'katja', 'marlene', 'vicki', 'sandy', 'shelley', 'grandma', 'hedda', 'flo'];
const MALE = ['markus', 'martin', 'yannick', 'viktor', 'victor', 'conrad', 'hans', 'stefan', 'eddy', 'reed', 'rocko', 'grandpa'];

/** Wer spricht: nur ein Geschlecht oder ein Profil mit optional fest gewählter Stimme */
export type Speaker = Voice | { voice: Voice; voiceName?: string };

let voices: SpeechSynthesisVoice[] = [];

export function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof speechSynthesis === 'undefined') return [];
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('de'));
  return voices;
}
if (typeof speechSynthesis !== 'undefined') {
  refreshVoices();
  speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

export function germanVoices(): SpeechSynthesisVoice[] {
  return refreshVoices();
}

// Auf dem iPad heißen Premium- und Standardstimme oft gleich („Anna“);
// unterscheiden lassen sie sich nur über die voiceURI (z.B. com.apple.voice.premium.de-DE.Anna)
export function quality(v: SpeechSynthesisVoice): number {
  const n = (v.name + ' ' + v.voiceURI).toLowerCase();
  if (n.includes('premium')) return 2;
  if (n.includes('enhanced') || n.includes('erweitert')) return 1;
  return 0;
}

export function guessGender(v: SpeechSynthesisVoice): Voice | null {
  const n = v.name.toLowerCase();
  if (MALE.some((m) => n.includes(m))) return 'male';
  if (FEMALE.some((f) => n.includes(f))) return 'female';
  return null;
}

export function pickVoice(who: Speaker): { voice: SpeechSynthesisVoice | null; exact: boolean } {
  refreshVoices();
  const gender = typeof who === 'string' ? who : who.voice;
  const wanted = typeof who === 'string' ? undefined : who.voiceName;
  if (wanted) {
    const v = voices.find((x) => x.voiceURI === wanted) ?? voices.find((x) => x.name === wanted);
    if (v) return { voice: v, exact: true };
  }
  const matches = voices.filter((v) => guessGender(v) === gender).sort((a, b) => quality(b) - quality(a));
  if (matches.length) return { voice: matches[0], exact: true };
  return { voice: voices[0] ?? null, exact: false };
}

export function speak(text: string, who: Speaker) {
  if (!text) return;
  const g = typeof who === 'string' ? who : who.voice;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  if (playFile(text, g)) return;
  stopFile();
  if (typeof speechSynthesis === 'undefined') return;
  const u = new SpeechSynthesisUtterance(text);
  const gender = typeof who === 'string' ? who : who.voice;
  const { voice, exact } = pickVoice(who);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  } else {
    u.lang = 'de-DE';
  }
  u.rate = 0.92;
  // Gibt es keine passende Stimme, wird die Tonhöhe verschoben
  u.pitch = exact ? 1 : gender === 'female' ? 1.25 : 0.75;
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  stopFile();
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

export function describeVoice(who: Speaker): string {
  const { voice, exact } = pickVoice(who);
  if (!voice) return 'Keine deutsche Stimme gefunden';
  return exact ? voiceLabel(voice) : `${voiceLabel(voice)} (verstellt, keine passende Stimme gefunden)`;
}

export function voiceLabel(v: SpeechSynthesisVoice): string {
  const q = quality(v);
  const hasQ = /premium|enhanced|erweitert/i.test(v.name);
  return v.name + (hasQ ? '' : q === 2 ? ' (Premium)' : q === 1 ? ' (Erweitert)' : '');
}
