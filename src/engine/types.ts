export type Dir = 'up' | 'down' | 'left' | 'right';
export type Command = Dir | 'light';

/** Eine Karte, die in der Raupe oder in einer Wiederhole-Karte liegen kann ('magic' = Zauberkarte) */
export type Step = Command | 'magic';

/** Wiederhole-Karte: führt ihren Inhalt mehrmals aus */
export interface Loop {
  repeat: number;
  body: Step[];
}
/** Ein Teil der Raupe: eine einfache Karte, eine Zauberkarte oder eine Wiederhole-Karte */
export type Block = Step | Loop;
/** Karten im Vorrat */
export type Card = Step | 'loop';

export const isLoop = (b: Block): b is Loop => typeof b === 'object';

/**
 * Adresse eines Raupenteils: i = Teil der Raupe, j = Karte innerhalb einer Wiederhole-Karte,
 * m = Karte in der Zauberkiste (wenn gerade eine Zauberkarte ausgeführt wird).
 * i = -1 meint die Zauberkiste selbst (beim Bearbeiten).
 */
export interface Ref {
  i: number;
  j?: number;
  m?: number;
}

export const LOOP_MIN = 2;
export const LOOP_MAX = 6;
export const LOOP_BODY_MAX = 3;
export const MAGIC_MAX = 4;

/** Farbige Seerosen im Seerosenfluss (r = rot, b = blau, y = gelb) */
export type Pad = 'r' | 'b' | 'y';
export const PADS: Pad[] = ['r', 'b', 'y'];

/** Regel im Seerosenfluss: Wenn Funki auf dieser Seerose ist, dann fliegt sie in diese Richtung weiter */
export interface Rule {
  when: Pad | null;
  then: Dir | null;
}

/** Schreibstube: eine Python-Zeile aus Wortkarten ('for' = for i in range(repeat):) */
export interface PyLine {
  cmd: Command | 'for';
  indent: number;
  repeat?: number;
}

export interface Pos {
  x: number;
  y: number;
}

/**
 * Ein Level wird als kleine Textkarte beschrieben:
 *   .  Wiese (begehbar)
 *   F  Blume (begehbar, nur Deko)
 *   T  Baum (blockiert)
 *   R  Stein (blockiert)
 *   S  Startfeld der Figur
 *   L  Laterne (begehbar, soll angezündet werden)
 *   r b y  farbige Seerosen (Seerosenfluss, begehbar)
 */
export interface LevelDef {
  id: string;
  map: string[];
  /** Welche Karten im Vorrat liegen */
  palette: Card[];
  /** Wie viele Karten die Raupe höchstens haben darf (eine Wiederhole-Karte zählt mit ihrem Inhalt) */
  slots: number;
  /** 'direct': jede Karte wirkt sofort (Welt 0). Standard: erst planen, dann Start */
  mode?: 'plan' | 'direct' | 'rules' | 'code';
  /** 'code' (Schreibstube): bereits geschriebene Zeilen (Fehler-such-Level) */
  prefilledCode?: PyLine[];
  /** 'code': Musterlösung */
  solutionCode?: PyLine[];
  /** 'rules' (Seerosenfluss): Startrichtung, in die Funki von allein fliegt */
  heading?: Dir;
  /** 'rules': die Regel-Zeilen zu Beginn (when = null: Farbe darf das Kind wählen) */
  rules?: Rule[];
  /** 'rules': Musterlösung */
  solutionRules?: Rule[];
  /** Bereits gelegte Raupe (für Käfer-such-Level) */
  prefilled?: Block[];
  /** Bereits gefüllte Zauberkiste */
  prefilledMagic?: Command[];
  /** Eine Musterlösung (wird in den Tests geprüft) */
  solution?: Block[];
  /** Inhalt der Zauberkiste in der Musterlösung */
  solutionMagic?: Command[];
  /** Ansage beim Start des Levels */
  intro: string;
}

export interface World {
  id: string;
  /** Farbe der Inseln auf der Karte */
  color: string;
  levels: LevelDef[];
}

export interface ParsedLevel {
  def: LevelDef;
  width: number;
  height: number;
  start: Pos;
  lanterns: Pos[];
  tiles: string[][];
}
