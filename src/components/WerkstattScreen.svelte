<script lang="ts">
  import { checkGarden, emptyGarden, placeTile, TOOLS, type Tool } from '../engine/garden';
  import type { ParsedLevel, Pos } from '../engine/types';
  import { P } from '../lib/phrases';
  import { sfx } from '../lib/sound';
  import { speak } from '../lib/speech';
  import { app, deleteGarden, saveGarden, type Garden, type Profile } from '../lib/store.svelte';
  import Avatar from './Avatar.svelte';
  import Board from './Board.svelte';
  import Character from './Character.svelte';
  import Icon from './Icon.svelte';
  import LongPress from './LongPress.svelte';

  let { profile, onhome, onplay }: { profile: Profile; onhome: () => void; onplay: (g: Garden, intro?: boolean) => void } = $props();

  let editing: { id?: string; map: string[] } | null = $state(null);
  let tool: Tool = $state('L');

  const say = (t: string) => speak(t, profile);
  const stars = (g: Garden) => profile.stars[`garten-${g.id}`] ?? 0;
  const authorOf = (g: Garden) => app.profiles.find((p) => p.id === g.author);

  /** Garten als Spielfeld fürs Zeichnen (ohne die Prüfungen von parseLevel) */
  function asLevel(map: string[]): ParsedLevel {
    const tiles = map.map((r) => r.split(''));
    let start: Pos = { x: 0, y: 0 };
    const lanterns: Pos[] = [];
    tiles.forEach((row, y) =>
      row.forEach((t, x) => {
        if (t === 'S') start = { x, y };
        if (t === 'L') lanterns.push({ x, y });
      }),
    );
    return { def: { id: 'garten', map, palette: [], slots: 0, intro: '' }, width: tiles[0].length, height: tiles.length, start, lanterns, tiles };
  }

  // Neueste Gärten zuerst
  let gardens = $derived([...app.gardens].sort((a, b) => b.created - a.created));

  function newGarden() {
    sfx.tap();
    editing = { map: emptyGarden() };
    tool = 'L';
    say(P.buildHelp);
  }

  function edit(g: Garden) {
    sfx.tap();
    editing = { id: g.id, map: [...g.map] };
    tool = 'L';
  }

  function tap(x: number, y: number) {
    if (!editing) return;
    const res = placeTile(editing.map, x, y, tool);
    if (res === 'tooMany') return say(P.tooManyLanterns);
    if (res === 'same') return;
    sfx.tap();
    editing.map = res;
  }

  function done() {
    if (!editing) return;
    const c = checkGarden(editing.map);
    if (!c.ok) {
      sfx.bump();
      return say(c.reason === 'noLantern' ? P.needLantern : P.unreachable);
    }
    sfx.win();
    const g = saveGarden(profile.id, editing.map, editing.id);
    editing = null;
    say(P.gardenSaved);
    setTimeout(() => onplay(g, false), 700);
  }

  function remove() {
    if (!editing?.id) {
      editing = null;
      return;
    }
    deleteGarden(editing.id);
    editing = null;
    sfx.fizzle();
    say(P.gardenDeleted);
  }
</script>

<div class="screen">
  <header class="top">
    <button class="round" onclick={() => (editing ? (editing = null) : onhome())} aria-label={editing ? 'Zurück' : 'Zur Karte'}>
      <Icon name={editing ? 'back' : 'home'} />
    </button>
    <span class="title"><Icon name="hammer" /></span>
    <button class="round" onclick={() => say(editing ? P.buildHelp : gardens.length ? P.workshopHello : P.workshopEmpty)} aria-label="Anhören">
      <Icon name="speaker" />
    </button>
  </header>

  {#if editing}
    <div class="editor">
      <div class="tools" aria-label="Bauteile">
        {#each TOOLS as t}
          <button class="tool" class:on={tool === t} onclick={() => { sfx.tap(); tool = t; }} aria-label="Bauteil {t}">
            <svg viewBox="0 0 100 100"><g transform="translate(50 50) scale(1.3) translate(-50 -50)">
              {#if t === 'S'}
                <g transform="translate(50 50)"><Character figure={profile.figure} /></g>
              {:else if t === 'L'}
                <g transform="translate(50 54)">
                  <path d="M0 -40 V-28" stroke="#c9b26a" stroke-width="3" />
                  <path d="M-14 -28 H14 L18 -20 H-18 Z" fill="#d9822b" />
                  <rect x="-16" y="-20" width="32" height="36" rx="8" fill="#ffe27a" stroke="#f0a530" stroke-width="3" />
                  <path d="M-16 16 H16 L12 24 H-12 Z" fill="#d9822b" />
                </g>
              {:else if t === 'T'}
                <g transform="translate(50 46)">
                  <rect x="-6" y="10" width="12" height="26" rx="3" fill="#6b4a2e" />
                  <circle cx="0" cy="-6" r="26" fill="#2e7d4f" />
                  <circle cx="-14" cy="4" r="16" fill="#348a58" />
                  <circle cx="14" cy="4" r="16" fill="#2a7348" />
                </g>
              {:else if t === 'R'}
                <g transform="translate(50 46)">
                  <ellipse cx="0" cy="10" rx="28" ry="20" fill="#7d84a8" />
                  <ellipse cx="-6" cy="4" rx="12" ry="6" fill="#9aa1c4" />
                </g>
              {:else if t === 'F'}
                <g transform="translate(34 38)"><circle r="12" fill="#ff8fb1" /><circle r="5" fill="#ffe27a" /></g>
                <g transform="translate(66 66)"><circle r="11" fill="#c8a0ff" /><circle r="4.5" fill="#ffe27a" /></g>
              {:else}
                <rect x="16" y="16" width="68" height="68" rx="10" fill="#3d7a56" />
                <path d="M30 70 L70 30" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7" />
              {/if}
            </g></svg>
          </button>
        {/each}
      </div>
      <div class="field">
        <Board level={asLevel(editing.map)} figure={profile.figure} pos={asLevel(editing.map).start} lit={[]} ontile={tap} />
      </div>
      <div class="side">
        <button class="go" onclick={done} aria-label="Fertig"><Icon name="check" /></button>
        {#if editing.id}
          <LongPress onfire={remove} label="Garten löschen (lange drücken)">
            <span class="trash"><Icon name="trash" /></span>
          </LongPress>
        {/if}
      </div>
    </div>
  {:else}
    <div class="gallery">
      <button class="garden new" onclick={newGarden} aria-label="Neuer Garten">
        <span class="plus"><Icon name="plus" /></span>
      </button>
      {#each gardens as g (g.id)}
        {@const author = authorOf(g)}
        <div class="garden">
          <button class="preview" onclick={() => { sfx.tap(); onplay(g); }} aria-label="Garten spielen">
            <Board level={asLevel(g.map)} figure={author?.figure ?? profile.figure} pos={asLevel(g.map).start} lit={[]} theme="wiese" />
          </button>
          <div class="meta">
            {#if author}
              <svg class="who" viewBox="-50 -50 100 100"><Avatar avatar={author.avatar} /></svg>
            {/if}
            <span class="gstars">
              {#each [0, 1, 2] as k}
                <svg viewBox="-20 -20 40 40"><path d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill={k < stars(g) ? '#ffd23f' : '#3a4178'} stroke={k < stars(g) ? '#e0a000' : '#6b72aa'} stroke-width="2" stroke-linejoin="round" /></svg>
              {/each}
            </span>
            {#if g.author === profile.id}
              <button class="round small" onclick={() => edit(g)} aria-label="Garten umbauen"><Icon name="brush" /></button>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .screen {
    height: 100%;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    gap: 14px;
    padding: var(--top) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .title {
    width: 56px;
    height: 56px;
    color: #9aa1c4;
  }
  .gallery {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 18px;
    align-content: start;
    overflow-y: auto;
    padding: 4px;
  }
  .garden {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .garden.new {
    aspect-ratio: 6.2 / 4.2;
    border: 4px dashed rgba(255, 255, 255, 0.5);
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.06);
    display: grid;
    place-items: center;
    position: relative;
  }
  .plus {
    width: 64px;
    height: 64px;
    color: #ffffff;
  }
  .preview {
    position: relative;
    aspect-ratio: 6.2 / 4.2;
    padding: 0;
    border: 0;
    background: none;
  }
  .preview > :global(svg) {
    position: absolute;
    inset: 0;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .who {
    width: 40px;
    height: 40px;
  }
  .gstars {
    display: flex;
    gap: 2px;
    flex: 1;
  }
  .gstars svg {
    width: 24px;
    height: 24px;
  }
  .small {
    width: 44px;
    height: 44px;
    padding: 8px;
  }
  .editor {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 18px;
    min-height: 0;
  }
  .tools {
    display: grid;
    grid-template-columns: repeat(2, 76px);
    gap: 10px;
    align-content: center;
    padding: 12px;
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.08);
  }
  .tool {
    width: 76px;
    height: 76px;
    padding: 2px;
    border-radius: 16px;
    border: 4px solid transparent;
    background: rgba(255, 255, 255, 0.08);
  }
  .tool.on {
    border-color: #ffd23f;
    background: rgba(255, 210, 63, 0.2);
  }
  .tool svg {
    width: 100%;
    display: block;
  }
  .field {
    position: relative;
    min-width: 0;
    min-height: 0;
  }
  .field > :global(svg) {
    position: absolute;
    inset: 0;
  }
  .side {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 24px;
  }
  .trash {
    width: 28px;
    height: 28px;
    position: relative;
  }
</style>
