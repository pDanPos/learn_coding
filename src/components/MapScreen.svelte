<script lang="ts">
  import type { World } from '../engine/types';
  import { sfx } from '../lib/sound';
  import type { Profile } from '../lib/store.svelte';
  import Avatar from './Avatar.svelte';
  import Character from './Character.svelte';
  import Icon from './Icon.svelte';
  import LongPress from './LongPress.svelte';

  let {
    worlds,
    world = $bindable(),
    profile,
    onplay,
    onprofiles,
    onfigure,
    onparents,
    onworkshop,
  }: {
    worlds: World[];
    world: number;
    profile: Profile;
    onplay: (w: number, i: number) => void;
    onprofiles: () => void;
    onfigure: () => void;
    onparents: () => void;
    onworkshop: () => void;
  } = $props();

  const solved = (id: string) => (profile.stars[id] ?? 0) > 0;
  // Welt 0 und die Blumenwiese sind immer offen, danach muss die Welt davor geschafft sein
  let worldOpen = $derived(worlds.map((w, k) => k <= 1 || solved(worlds[k - 1].levels[worlds[k - 1].levels.length - 1].id)));

  let levels = $derived(worlds[world].levels);
  let color = $derived(worlds[world].color);

  // Stationen auf einem geschwungenen Weg (Koordinaten im 1000x600-Bild)
  const SPOTS = [
    { x: 130, y: 460 },
    { x: 290, y: 310 },
    { x: 450, y: 430 },
    { x: 610, y: 270 },
    { x: 760, y: 410 },
    { x: 890, y: 260 },
  ];
  let spots = $derived(levels.length <= 3 ? [SPOTS[0], SPOTS[2], SPOTS[4]] : SPOTS.slice(0, levels.length));
  let pathD = $derived('M' + spots.map((p) => `${p.x} ${p.y}`).join(' L'));
  let unlocked = $derived(levels.map((_, i) => i === 0 || solved(levels[i - 1].id)));
  let currentIdx = $derived(Math.max(0, unlocked.lastIndexOf(true)));

  // Funkis Werkstatt öffnet sich, wenn der Seerosenfluss geschafft ist
  let last = $derived((worlds.find((w) => w.id === 'fluss') ?? worlds[worlds.length - 1]).levels);
  let workshopOpen = $derived(solved(last[last.length - 1].id));

  function openWorkshop() {
    if (!workshopOpen) return;
    sfx.tap();
    onworkshop();
  }

  function pickWorld(k: number) {
    if (!worldOpen[k]) return;
    sfx.tap();
    world = k;
  }
</script>

<div class="screen">
  <svg class="map" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="#ffffff">
      <circle cx="80" cy="120" r="2" /><circle cx="210" cy="70" r="1.5" /><circle cx="430" cy="140" r="2" /><circle cx="560" cy="80" r="1.5" /><circle cx="640" cy="160" r="2" /><circle cx="900" cy="170" r="2" /><circle cx="120" cy="560" r="1.5" /><circle cx="470" cy="570" r="2" />
    </g>
    <circle cx="880" cy="100" r="40" fill="#fff6d0" />
    <circle cx="897" cy="88" r="35" fill="#1c2257" />
    <path d={pathD} stroke="#ffd23f" stroke-opacity=".5" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  </svg>

  <header class="top">
    <button class="round avatar" onclick={onprofiles} aria-label="Profil wechseln">
      <svg viewBox="-50 -50 100 100"><Avatar avatar={profile.avatar} /></svg>
    </button>
    <button class="round avatar" onclick={onfigure} aria-label="Figur ändern">
      <svg viewBox="-50 -50 100 100"><Character figure={profile.figure} /></svg>
      <span class="badge"><Icon name="brush" /></span>
    </button>
  </header>

  <nav class="worlds" aria-label="Welten">
    {#each worlds as w, k}
      <button class="world" class:on={k === world} disabled={!worldOpen[k]} onclick={() => pickWorld(k)} aria-label="Welt {k}">
        <svg viewBox="-30 -30 60 60">
          <circle r="26" fill={worldOpen[k] ? w.color : '#46507e'} />
          {#if !worldOpen[k]}
            <g fill="#c9cde8"><path d="M-7 -1 V-7 A7 7 0 0 1 7 -7 V-1" stroke="#c9cde8" stroke-width="3.5" fill="none" /><rect x="-10" y="-2" width="20" height="15" rx="3" /></g>
          {:else if w.id === 'start'}
            <path d="M0 -13 L4 -4 L13 -4 L6 2 L9 12 L0 6 L-9 12 L-6 2 L-13 -4 L-4 -4 Z" fill="#ffe27a" />
          {:else if w.id === 'wiese'}
            <circle cx="-7" cy="-3" r="6" fill="#ff8fb1" /><circle cx="7" cy="4" r="6" fill="#c8a0ff" /><circle cx="-7" cy="-3" r="2.5" fill="#ffe27a" /><circle cx="7" cy="4" r="2.5" fill="#ffe27a" />
          {:else if w.id === 'hoehle'}
            <path d="M-4 -14 L4 -4 L-4 14 L-12 -4 Z" fill="#a5d8ff" /><path d="M7 -8 L13 0 L7 12 L1 0 Z" fill="#e0f2ff" />
          {:else if w.id === 'schreib'}
            <text x="0" y="6" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-weight="700" font-size="17" fill="#fff6d0">&lt;/&gt;</text>
          {:else if w.id === 'fluss'}
            <path d="M-16 6 q8 -6 16 0 t16 0" stroke="#a5d8ff" stroke-width="3" fill="none" stroke-linecap="round" /><path d="M0 -2 L13 -5 A13 13 0 1 1 11 -9 Z" fill="#ff5d73" transform="translate(-2 -6) scale(.8)" />
          {:else}
            <rect x="-3" y="4" width="6" height="12" rx="2" fill="#6b4a2e" /><circle cy="-4" r="12" fill="#1f5e3d" /><circle cx="6" cy="-8" r="3" fill="#ffe27a" />
          {/if}
        </svg>
      </button>
    {/each}
    <button class="world" disabled={!workshopOpen} onclick={openWorkshop} aria-label="Funkis Werkstatt">
      <svg viewBox="-30 -30 60 60">
        <circle r="26" fill={workshopOpen ? '#c9884a' : '#46507e'} />
        {#if workshopOpen}
          <g transform="rotate(-35)"><rect x="-2.5" y="-4" width="5" height="20" rx="2" fill="#6b4a2e" /><path d="M-11 -12 H11 V-3 H-11 Z" fill="#e8ecff" /></g>
        {:else}
          <g fill="#c9cde8"><path d="M-7 -1 V-7 A7 7 0 0 1 7 -7 V-1" stroke="#c9cde8" stroke-width="3.5" fill="none" /><rect x="-10" y="-2" width="20" height="15" rx="3" /></g>
        {/if}
      </svg>
    </button>
  </nav>

  <div class="nodes">
    {#each levels as lvl, i}
      {@const s = spots[i]}
      {@const stars = profile.stars[lvl.id] ?? 0}
      <button
        class="node"
        class:locked={!unlocked[i]}
        style="left:{s.x / 10}%; top:{s.y / 6}%"
        disabled={!unlocked[i]}
        onclick={() => onplay(world, i)}
        aria-label="Level {i + 1}"
      >
        <svg viewBox="-60 -50 120 100">
          <ellipse cx="0" cy="18" rx="56" ry="22" fill="#24305f" />
          <ellipse cx="0" cy="4" rx="52" ry="24" fill={unlocked[i] ? color : '#46507e'} />
          {#if unlocked[i]}
            <!-- Anzahl Punkte = Levelnummer, damit man sie ohne Lesen erkennt -->
            {#each { length: i + 1 } as _, d}
              <circle cx={(d - i / 2) * 14} cy="2" r="5" fill="#ffe27a" />
            {/each}
          {:else}
            <g transform="translate(0 2)" fill="#c9cde8">
              <path d="M-8 -2 V-9 A8 8 0 0 1 8 -9 V-2" stroke="#c9cde8" stroke-width="4" fill="none" />
              <rect x="-12" y="-3" width="24" height="18" rx="4" />
            </g>
          {/if}
        </svg>
        {#if unlocked[i]}
          <span class="nstars">
            {#each [0, 1, 2] as k}
              <svg viewBox="-20 -20 40 40"><path d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill={k < stars ? '#ffd23f' : '#3a4178'} stroke={k < stars ? '#e0a000' : '#6b72aa'} stroke-width="2" stroke-linejoin="round" /></svg>
            {/each}
          </span>
        {/if}
        {#if i === currentIdx}
          <svg class="here" viewBox="-50 -50 100 100"><Character figure={profile.figure} /></svg>
        {/if}
      </button>
    {/each}
  </div>

  <div class="parents">
    <LongPress onfire={onparents} label="Elternbereich (lange drücken)">
      <span class="lock"><Icon name="lock" /></span>
      Eltern: lange drücken
    </LongPress>
  </div>
</div>

<style>
  .screen {
    position: relative;
    height: 100%;
    overflow: hidden;
  }
  .map {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .top {
    position: absolute;
    top: var(--top);
    left: max(16px, env(safe-area-inset-left));
    display: flex;
    gap: 14px;
    z-index: 2;
  }
  .avatar {
    width: 76px;
    height: 76px;
    padding: 4px;
    position: relative;
  }
  .badge {
    position: absolute;
    right: -4px;
    bottom: -4px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #ffffff;
    color: #2c3577;
    padding: 4px;
  }
  .worlds {
    position: absolute;
    top: var(--top);
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 10px;
    z-index: 2;
  }
  .world {
    width: 62px;
    height: 62px;
    padding: 4px;
    border-radius: 50%;
    border: 4px solid transparent;
    background: rgba(255, 255, 255, 0.1);
  }
  .world svg {
    width: 100%;
    display: block;
  }
  .world.on {
    border-color: #ffd23f;
    background: rgba(255, 210, 63, 0.2);
  }
  .nodes {
    position: absolute;
    inset: 0;
  }
  .node {
    position: absolute;
    width: 17%;
    max-width: 180px;
    min-width: 110px;
    transform: translate(-50%, -50%);
    border: 0;
    background: none;
    padding: 0;
  }
  .node > svg:first-child {
    width: 100%;
    display: block;
  }
  .node:active:not(:disabled) {
    transform: translate(-50%, -50%) scale(0.94);
  }
  .nstars {
    display: flex;
    justify-content: center;
    gap: 2px;
    margin-top: 4px;
  }
  .nstars svg {
    width: 28px;
    height: 28px;
  }
  .here {
    position: absolute;
    width: 62%;
    left: 50%;
    margin-left: -31%;
    top: -55%;
    animation: float 2.4s ease-in-out infinite;
  }
  @keyframes float {
    50% {
      transform: translateY(-8px);
    }
  }
  .parents {
    position: absolute;
    right: max(16px, env(safe-area-inset-right));
    bottom: max(14px, env(safe-area-inset-bottom));
  }
  .lock {
    width: 26px;
    height: 26px;
    position: relative;
  }
</style>
