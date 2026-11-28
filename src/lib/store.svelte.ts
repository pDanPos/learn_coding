export type Avatar = 'fox' | 'owl' | 'bear' | 'cat';
export type Shape = 'round' | 'square' | 'drop' | 'peak';
export type Eyes = 'round' | 'happy' | 'dots' | 'one';
export type Extra = 'none' | 'crown' | 'hat' | 'glasses' | 'bow';
export type Voice = 'female' | 'male';

export interface CustomFigure {
  kind: 'custom';
  shape: Shape;
  color: string;
  eyes: Eyes;
  extra: Extra;
}
export type Figure = { kind: 'funki' } | CustomFigure;

export interface Profile {
  id: string;
  avatar: Avatar;
  figure: Figure;
  /** Die zuletzt gebaute eigene Figur, damit sie beim Wechsel zu Funki nicht verloren geht */
  lastCustom?: CustomFigure;
  voice: Voice;
  /** Fest gewählte iPad-Stimme (Name), sonst automatisch nach Geschlecht */
  voiceName?: string;
  /** Sterne pro Level-ID */
  stars: Record<string, number>;
}

export const AVATARS: Avatar[] = ['fox', 'owl', 'bear', 'cat'];
export const COLORS = ['#ffd23f', '#ff8fb1', '#3cc9b4', '#4aa3ff', '#b07cff', '#ff9a3c'];
export const DEFAULT_CUSTOM: CustomFigure = {
  kind: 'custom',
  shape: 'round',
  color: '#3cc9b4',
  eyes: 'round',
  extra: 'crown',
};

const KEY = 'funki-lichterwelt.v1';

function load(): Profile[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data?.profiles) ? data.profiles : [];
  } catch {
    return [];
  }
}

export const app = $state({
  profiles: load(),
  currentId: null as string | null,
});

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ profiles: $state.snapshot(app.profiles) }));
  } catch {
    // Speicher nicht verfügbar (z.B. privater Modus): Spiel läuft trotzdem weiter
  }
}

export function currentProfile(): Profile | null {
  return app.profiles.find((p) => p.id === app.currentId) ?? null;
}

export function createProfile(avatar: Avatar): Profile {
  const p: Profile = {
    id: Math.random().toString(36).slice(2, 10),
    avatar,
    figure: { kind: 'funki' },
    voice: 'female',
    stars: {},
  };
  app.profiles.push(p);
  app.currentId = p.id;
  save();
  return app.profiles[app.profiles.length - 1];
}

export function deleteProfile(id: string) {
  app.profiles = app.profiles.filter((p) => p.id !== id);
  if (app.currentId === id) app.currentId = null;
  save();
}
