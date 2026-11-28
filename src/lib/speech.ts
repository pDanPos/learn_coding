import type { Voice } from './store.svelte';

/**
 * Generierte Sprachansagen über die Sprachsynthese des Geräts.
 * Auf dem iPad gibt es deutsche Stimmen wie „Anna“ und „Petra“ (weiblich)
 * sowie „Markus“, „Viktor“ oder „Yannick“ (männlich). Unter Einstellungen → Bedienungshilfen →
 * Gesprochene Inhalte → Stimmen lassen sich bessere (Premium-)Stimmen laden.
 *
 * Im Elternbereich kann pro Kind eine bestimmte Stimme fest gewählt werden (voiceName).
 * Ohne feste Wahl sucht das Spiel anhand des Namens eine weibliche oder männliche Stimme.
 */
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
  if (typeof speechSynthesis === 'undefined' || !text) return;
  speechSynthesis.cancel();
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
