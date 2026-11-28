<script lang="ts">
  import type { LevelDef } from '../engine/types';
  import type { Profile } from '../lib/store.svelte';
  import Avatar from './Avatar.svelte';
  import Character from './Character.svelte';
  import Icon from './Icon.svelte';
  import LongPress from './LongPress.svelte';

  let {
    levels,
    profile,
    onplay,
    onprofiles,
    onfigure,
    onparents,
  }: {
    levels: LevelDef[];
    profile: Profile;
    onplay: (i: number) => void;
    onprofiles: () => void;
    onfigure: () => void;
    onparents: () => void;
  } = $props();

  // Stationen auf einem geschwungenen Weg (Koordinaten im 1000x600-Bild)
  const spots = [
    { x: 150, y: 450 },
    { x: 330, y: 300 },
    { x: 520, y: 410 },
    { x: 700, y: 250 },
    { x: 860, y: 380 },
  ];
  let unlocked = $derived(levels.map((_, i) => i === 0 || (profile.stars[levels[i - 1].id] ?? 0) > 0));
  let currentIdx = $derived(Math.max(0, unlocked.lastIndexOf(true)));
</script>

<div class="screen">
  <svg class="map" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="#ffffff">
      <circle cx="80" cy="120" r="2" /><circle cx="210" cy="70" r="1.5" /><circle cx="430" cy="140" r="2" /><circle cx="560" cy="80" r="1.5" /><circle cx="640" cy="160" r="2" /><circle cx="900" cy="170" r="2" /><circle cx="120" cy="560" r="1.5" /><circle cx="470" cy="570" r="2" />
    </g>
    <circle cx="880" cy="100" r="40" fill="#fff6d0" />
    <circle cx="897" cy="88" r="35" fill="#1c2257" />
    <path d="M150 450 C230 380 260 300 330 300 S450 410 520 410 S620 250 700 250 S820 330 860 380" stroke="#ffd23f" stroke-opacity=".5" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round" fill="none" />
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

  <div class="nodes">
    {#each levels as lvl, i}
      {@const s = spots[i]}
      {@const stars = profile.stars[lvl.id] ?? 0}
      <button
        class="node"
        class:locked={!unlocked[i]}
        style="left:{s.x / 10}%; top:{s.y / 6}%"
        disabled={!unlocked[i]}
        onclick={() => onplay(i)}
        aria-label="Level {i + 1}"
      >
        <svg viewBox="-60 -50 120 100">
          <ellipse cx="0" cy="18" rx="56" ry="22" fill="#24305f" />
          <ellipse cx="0" cy="4" rx="52" ry="24" fill={unlocked[i] ? '#4f9a63' : '#46507e'} />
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
    top: max(14px, env(safe-area-inset-top));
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
