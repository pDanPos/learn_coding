export type Dir = 'up' | 'down' | 'left' | 'right';
export type Command = Dir | 'light';

/** Wiederhole-Karte: führt ihren Inhalt mehrmals aus */
export interface Loop {
  repeat: number;
  body: Command[];
}
/** Ein Teil der Raupe: eine einfache Karte oder eine Wiederhole-Karte */
export type Block = Command | Loop;
/** Karten im Vorrat */
export type Card = Command | 'loop';

export const isLoop = (b: Block): b is Loop => typeof b === 'object';

/** Adresse eines Raupenteils: i = Teil der Raupe, j = Karte innerhalb einer Wiederhole-Karte */
export interface Ref {
  i: number;
  j?: number;
}

export const LOOP_MIN = 2;
export const LOOP_MAX = 6;
export const LOOP_BODY_MAX = 3;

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
 */
export interface LevelDef {
  id: string;
  map: string[];
  /** Welche Karten im Vorrat liegen */
  palette: Card[];
  /** Wie viele Karten die Raupe höchstens haben darf (eine Wiederhole-Karte zählt mit ihrem Inhalt) */
  slots: number;
  /** 'direct': jede Karte wirkt sofort (Welt 0). Standard: erst planen, dann Start */
  mode?: 'plan' | 'direct';
  /** Bereits gelegte Raupe (für Käfer-such-Level) */
  prefilled?: Block[];
  /** Eine Musterlösung (wird in den Tests geprüft) */
  solution?: Block[];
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
