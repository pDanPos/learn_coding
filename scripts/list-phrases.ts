// Gibt alle Sätze des Spiels als JSON aus: [{ "id": "...", "text": "..." }]
// Aufruf: node --experimental-strip-types scripts/list-phrases.ts > phrases.json
import { ALL_LEVELS } from '../src/engine/levels.ts';
import { allPhrases, phraseId } from '../src/lib/phrases.ts';

const texts = [...new Set([...allPhrases(), ...ALL_LEVELS.map((l) => l.intro)])];
console.log(JSON.stringify(texts.map((text) => ({ id: phraseId(text), text })), null, 2));
