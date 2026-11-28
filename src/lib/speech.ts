import type { Voice } from './store.svelte';

/**
 * Generierte Sprachansagen über die Sprachsynthese des Geräts.
 * Auf dem iPad gibt es deutsche Stimmen wie „Anna“ und „Helena“ (weiblich)
 * sowie „Markus“ oder „Martin“ (männlich). Unter Einstellungen → Bedienungshilfen →
 * Gesprochene Inhalte → Stimmen lassen sich bessere (Premium-)Stimmen laden.
 */
const FEMALE = ['anna', 'helena', 'petra', 'katja', 'marlene', 'vicki', 'sandy', 'shelley', 'grandma', 'hedda'];
const MALE = ['markus', 'martin', 'yannick', 'viktor', 'conrad', 'hans', 'stefan', 'eddy', 'reed', 'rocko', 'grandpa'];

let voices: SpeechSynthesisVoice[] = [];

function refresh() {
  if (typeof speechSynthesis === 'undefined') return;
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('de'));
}
if (typeof speechSynthesis !== 'undefined') {
  refresh();
  speechSynthesis.addEventListener?.('voiceschanged', refresh);
}

function quality(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  if (n.includes('premium')) return 2;
  if (n.includes('enhanced') || n.includes('erweitert')) return 1;
  return 0;
}

export function pickVoice(gender: Voice): { voice: SpeechSynthesisVoice | null; exact: boolean } {
  if (!voices.length) refresh();
  const names = gender === 'female' ? FEMALE : MALE;
  const matches = voices
    .filter((v) => names.some((n) => v.name.toLowerCase().includes(n)))
    .sort((a, b) => quality(b) - quality(a));
  if (matches.length) return { voice: matches[0], exact: true };
  return { voice: voices[0] ?? null, exact: false };
}

export function speak(text: string, gender: Voice) {
  if (typeof speechSynthesis === 'undefined' || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const { voice, exact } = pickVoice(gender);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'de-DE';
  u.rate = 0.92;
  // Gibt es keine passende Stimme, wird die Tonhöhe verschoben
  u.pitch = exact ? (gender === 'female' ? 1.1 : 1.0) : gender === 'female' ? 1.25 : 0.8;
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

export function describeVoice(gender: Voice): string {
  const { voice, exact } = pickVoice(gender);
  if (!voice) return 'Keine deutsche Stimme gefunden';
  return exact ? voice.name : `${voice.name} (verstellt)`;
}
