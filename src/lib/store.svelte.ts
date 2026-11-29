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
  /** Code-Brille an (Python neben der Raupe) */
  code?: boolean;
  /** Sterne pro Level-ID */
  stars: Record<string, number>;
}

/** Ein Garten aus Funkis Werkstatt; alle Kinder auf dem iPad können ihn spielen */
export interface Garden {
  id: string;
  /** Profil-ID des Kindes, das ihn gebaut hat */
  author: string;
  map: string[];
  created: number;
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

function load(): { profiles: Profile[]; gardens: Garden[] } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { profiles: [], gardens: [] };
    const data = JSON.parse(raw);
    return {
      profiles: Array.isArray(data?.profiles) ? data.profiles : [],
      gardens: Array.isArray(data?.gardens) ? data.gardens : [],
    };
  } catch {
    return { profiles: [], gardens: [] };
  }
}

const loaded = load();
export const app = $state({
  profiles: loaded.profiles,
  gardens: loaded.gardens,
  currentId: null as string | null,
});

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ profiles: $state.snapshot(app.profiles), gardens: $state.snapshot(app.gardens) }));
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
  app.gardens = app.gardens.filter((g) => g.author !== id);
  if (app.currentId === id) app.currentId = null;
  save();
}

export function saveGarden(author: string, map: string[], id?: string): Garden {
  const old = id ? app.gardens.find((g) => g.id === id) : undefined;
  if (old) {
    old.map = map;
  } else {
    app.gardens.push({ id: Math.random().toString(36).slice(2, 10), author, map, created: Date.now() });
  }
  save();
  return old ?? app.gardens[app.gardens.length - 1];
}

export function deleteGarden(id: string) {
  app.gardens = app.gardens.filter((g) => g.id !== id);
  save();
}
