export type Dir = 'up' | 'down' | 'left' | 'right';
export type Command = Dir | 'light';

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
  palette: Command[];
  /** Wie viele Teile die Raupe höchstens haben darf */
  slots: number;
  /** Bereits gelegte Raupe (für Käfer-such-Level) */
  prefilled?: Command[];
  /** Ansage beim Start des Levels */
  intro: string;
}

export interface ParsedLevel {
  def: LevelDef;
  width: number;
  height: number;
  start: Pos;
  lanterns: Pos[];
  tiles: string[][];
}
