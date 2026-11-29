/**
 * Alle Sätze, die im Spiel gesprochen werden (außer den Level-Ansagen in levels.ts).
 * Aus dieser Liste erzeugt der Build fertige Sprachdateien mit einer weiblichen
 * und einer männlichen Stimme (siehe scripts/). Neue Sätze bitte immer hier eintragen.
 */
export const P = {
  hello: 'Hallo! Schön, dass du da bist.',
  whichAnimal: 'Welches Tier bist du? Tippe auf dein Tier.',
  funkiOrOwn: 'Möchtest du mit Funki spielen, oder baust du dir deine eigene Figur?',
  imFunki: 'Hallo, ich bin Funki!',
  buildOwn: 'Bau dir deine eigene Figur! Wähle Form, Farbe, Augen und etwas Schönes für den Kopf.',
  goFunki: 'Los gehts mit Funki!',
  goOwn: 'Was für eine tolle Figur! Los gehts!',
  voiceTest: 'Hallo, so klinge ich.',
  full: 'Die Raupe ist schon lang genug. Tippe auf ein Teil, um es auszutauschen.',
  empty: 'Die Raupe ist noch leer. Tippe auf die Karten an der Seite.',
  win: ['Super gemacht! Es leuchtet!', 'Juhu! Das hast du super gemacht!', 'Wunderbar! Alles hell!'],
  bump: 'Hoppla, da komme ich nicht durch! Das rote Raupenteil war es. Versuch es nochmal.',
  oneDark: 'Fast! Eine Laterne ist noch dunkel.',
  stillDark: 'Fast! Die Laterne ist noch dunkel. Ich muss bis zur Laterne fliegen und dann den Stern nehmen.',
  hint: 'Kleiner Tipp: Folge der gepunkteten Spur.',
  bumpDirect: 'Hoppla, da komme ich nicht durch!',
  loopAdded: 'Jetzt landen die Karten in der orangen Wiederhole-Karte. Tippe auf die Punkte, um zu sagen, wie oft.',
  loopFull: 'In die Wiederhole-Karte passen nur drei Karten.',
  loopEmpty: 'Die Wiederhole-Karte ist noch leer. Lege Karten hinein.',
  noLoopInLoop: 'Eine Wiederhole-Karte passt nicht in eine andere.',
  boxOpen: 'Jetzt landen die Karten in der Zauberkiste. Tippe nochmal auf die Kiste, wenn du fertig bist.',
  boxFull: 'In die Zauberkiste passen nur vier Karten.',
  boxEmpty: 'Die Zauberkiste ist noch leer. Tippe auf die Kiste und lege Karten hinein.',
  noMagicInBox: 'Die Zauberkarte und die Wiederhole-Karte passen nicht in die Zauberkiste.',
  rulesEmpty: 'Neben den Seerosen fehlen noch Pfeile. Tippe auf einen Pfeil an der Seite.',
  rulesFull: 'Alle Regeln haben schon einen Pfeil. Tippe auf einen Pfeil in der Regel, um ihn auszutauschen.',
  ruleNoColor: 'Tippe auf die leere Seerose, bis die richtige Farbe kommt.',
  ruleBump: 'Hoppla, da komme ich nicht durch! Die rote Regel war es. Versuch es nochmal.',
  ruleBumpStart: 'Hoppla, ich bin einfach geradeaus geflogen. Wo soll ich abbiegen?',
  ruleLoop: 'Ich fliege im Kreis herum! Ändere eine Regel.',
  tipNext: 'Tipp: Die leuchtende Karte kommt als Nächstes.',
  tipBox: 'Tipp: Die leuchtende Karte gehört in die Zauberkiste.',
  tipLoop: 'Tipp: Die leuchtende Karte gehört in die Wiederhole-Karte.',
  tipWrong: 'Tipp: Das rote Teil stimmt noch nicht. Tippe auf die leuchtende Karte, dann wird es ausgetauscht.',
  tipRemove: 'Tipp: Das rote Teil ist zu viel. Nimm es mit dem Kreuz weg.',
  tipBoxWrong: 'Tipp: In der Zauberkiste ist ein Teil falsch. Tippe auf die leuchtende Karte, dann wird es ausgetauscht.',
  tipRuleWrong: 'Tipp: Der Pfeil in der roten Regel stimmt nicht. Tippe auf den leuchtenden Pfeil.',
  tipCount: 'Tipp: Tippe auf die Punkte. Wie oft muss es wiederholt werden?',
  tipPad: 'Tipp: Tippe auf die leuchtende Seerose, bis die richtige Farbe kommt.',
  tipStart: 'Das sieht richtig aus! Drück auf Start.',
  tipNone: 'Fang am besten nochmal von vorne an.',
  workshopHello: 'Willkommen in Funkis Werkstatt! Hier baust du eigene Gärten. Tippe auf das Plus.',
  workshopEmpty: 'Hier gibt es noch keine Gärten. Tippe auf das Plus und bau den ersten!',
  buildHelp: 'Wähle oben ein Teil aus und tippe auf ein Feld. Stell Laternen auf und ein paar Bäume. Wenn du fertig bist, tippe auf den Haken.',
  needLantern: 'Stell mindestens eine Laterne auf.',
  tooManyLanterns: 'Mehr als vier Laternen passen nicht in einen Garten.',
  unreachable: 'Hmm, so komme ich nicht zu allen Laternen. Mach einen Weg frei, oder stell die Laternen näher zu mir.',
  gardenSaved: 'Toller Garten! Jetzt probier ihn selbst aus.',
  gardenIntro: 'Ein Garten aus Funkis Werkstatt! Zünde alle Laternen an.',
  gardenDeleted: 'Der Garten ist weg.',
} as const;

export function allPhrases(): string[] {
  return Object.values(P).flatMap((v) => (typeof v === 'string' ? [v] : [...v]));
}

/** Kurzer, stabiler Dateiname für einen Satz (FNV-1a, 32 Bit) */
export function phraseId(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
