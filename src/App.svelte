<script lang="ts">
  import FigureWorkshop from './components/FigureWorkshop.svelte';
  import LevelScreen from './components/LevelScreen.svelte';
  import MapScreen from './components/MapScreen.svelte';
  import ParentArea from './components/ParentArea.svelte';
  import ProfileScreen from './components/ProfileScreen.svelte';
  import WerkstattScreen from './components/WerkstattScreen.svelte';
  import { gardenLevel } from './engine/garden';
  import type { LevelDef } from './engine/types';
  import { P } from './lib/phrases';
  import { WORLDS } from './engine/levels';
  import { speak } from './lib/speech';
  import { currentProfile, type Garden } from './lib/store.svelte';

  type Screen = 'profiles' | 'figure' | 'map' | 'level' | 'werkstatt' | 'garden';
  let screen: Screen = $state('profiles');
  let levelIdx = $state(0);
  // Startwelt: die Blumenwiese, falls schon gespielt, sonst Welt 0
  let worldIdx = $state(1);
  let parents = $state(false);
  let garden: LevelDef | null = $state(null);

  function openWorkshop() {
    if (!profile) return;
    speak(P.workshopHello, profile);
    screen = 'werkstatt';
  }

  function playGarden(g: Garden, intro = true) {
    if (!profile) return;
    garden = gardenLevel(g.id, g.map, P.gardenIntro);
    if (intro) speak(P.gardenIntro, profile);
    screen = 'garden';
  }

  let profile = $derived(currentProfile());

  function openLevel(w: number, i: number) {
    if (!profile) return;
    worldIdx = w;
    levelIdx = i;
    speak(WORLDS[w].levels[i].intro, profile);
    screen = 'level';
  }

  function chooseProfile() {
    const p = currentProfile();
    // Neue Kinder beginnen in Welt 0, sonst in der am weitesten freigeschalteten Welt
    const solved = (id: string) => !!p && (p.stars[id] ?? 0) > 0;
    let k = 0;
    WORLDS.forEach((w, idx) => {
      const started = w.levels.some((l) => solved(l.id));
      const prev = WORLDS[idx - 1];
      const open = idx <= 1 || solved(prev.levels[prev.levels.length - 1].id);
      if (started || (open && idx > 1)) k = idx;
    });
    worldIdx = k;
    screen = 'map';
  }
</script>

<div class="app">
  {#if screen === 'profiles' || !profile}
    <ProfileScreen
      onchosen={chooseProfile}
      oncreated={() => {
        worldIdx = 0;
        screen = 'figure';
      }}
      onparents={() => (parents = true)}
    />
  {:else if screen === 'figure'}
    <FigureWorkshop {profile} ondone={() => (screen = 'map')} />
  {:else if screen === 'map'}
    <MapScreen
      worlds={WORLDS}
      bind:world={worldIdx}
      {profile}
      onplay={openLevel}
      onprofiles={() => (screen = 'profiles')}
      onfigure={() => (screen = 'figure')}
      onparents={() => (parents = true)}
      onworkshop={openWorkshop}
    />
  {:else if screen === 'werkstatt'}
    <WerkstattScreen {profile} onhome={() => (screen = 'map')} onplay={playGarden} />
  {:else if screen === 'garden' && garden}
    {#key garden.id + garden.map.join('')}
      <LevelScreen def={garden} {profile} hasNext={false} onhome={() => (screen = 'werkstatt')} onnext={() => (screen = 'werkstatt')} />
    {/key}
  {:else}
    {#key `${worldIdx}-${levelIdx}`}
      <LevelScreen
        def={WORLDS[worldIdx].levels[levelIdx]}
        {profile}
        hasNext={levelIdx < WORLDS[worldIdx].levels.length - 1}
        onhome={() => (screen = 'map')}
        onnext={() => openLevel(worldIdx, levelIdx + 1)}
      />
    {/key}
  {/if}

  {#if parents}
    <!-- Falls im Elternbereich etwas schiefgeht, bleibt das Spiel bedienbar -->
    <svelte:boundary>
      <ParentArea onclose={() => (parents = false)} />
      {#snippet failed(error)}
        <div class="oops" role="dialog">
          <p>Der Elternbereich konnte nicht geöffnet werden.</p>
          <p class="small">{String((error as Error)?.message ?? error)}</p>
          <button onclick={() => (parents = false)}>Schließen</button>
        </div>
      {/snippet}
    </svelte:boundary>
  {/if}

  <div class="rotate" aria-hidden="true">
    <svg viewBox="-60 -60 120 120">
      <rect x="-22" y="-38" width="44" height="76" rx="8" fill="none" stroke="#ffffff" stroke-width="5" />
      <path d="M-46 10 A48 48 0 0 1 -10 -46" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round" />
      <path d="M-18 -54 L-6 -46 L-18 -36" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </div>
</div>

<style>
  .app {
    height: 100%;
    position: relative;
  }
  .rotate {
    display: none;
  }
  .oops {
    position: fixed;
    inset: 20% 20% auto;
    z-index: 30;
    background: #f5f6fb;
    color: #1d2147;
    border-radius: 20px;
    padding: 20px 24px;
  }
  .oops .small {
    font-size: 13px;
    color: #5a5f86;
  }
  .oops button {
    font-size: 16px;
    padding: 8px 16px;
    border-radius: 12px;
    border: 1px solid #c9cde8;
    background: #ffffff;
  }
  /* Hochformat: Bitte drehen */
  @media (orientation: portrait) and (max-width: 900px) {
    .rotate {
      display: grid;
      place-items: center;
      position: fixed;
      inset: 0;
      background: #151a45;
      z-index: 50;
    }
    .rotate svg {
      width: 40vmin;
      height: 40vmin;
      animation: turn 2s ease-in-out infinite;
    }
  }
  @keyframes turn {
    50% {
      transform: rotate(-90deg);
    }
  }
</style>
