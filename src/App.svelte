<script lang="ts">
  import FigureWorkshop from './components/FigureWorkshop.svelte';
  import LevelScreen from './components/LevelScreen.svelte';
  import MapScreen from './components/MapScreen.svelte';
  import ParentArea from './components/ParentArea.svelte';
  import ProfileScreen from './components/ProfileScreen.svelte';
  import { WIESE } from './engine/levels';
  import { speak } from './lib/speech';
  import { currentProfile } from './lib/store.svelte';

  type Screen = 'profiles' | 'figure' | 'map' | 'level';
  let screen: Screen = $state('profiles');
  let levelIdx = $state(0);
  let parents = $state(false);

  let profile = $derived(currentProfile());

  function openLevel(i: number) {
    if (!profile) return;
    levelIdx = i;
    speak(WIESE[i].intro, profile.voice);
    screen = 'level';
  }
</script>

<div class="app">
  {#if screen === 'profiles' || !profile}
    <ProfileScreen
      onchosen={() => (screen = 'map')}
      oncreated={() => (screen = 'figure')}
      onparents={() => (parents = true)}
    />
  {:else if screen === 'figure'}
    <FigureWorkshop {profile} ondone={() => (screen = 'map')} />
  {:else if screen === 'map'}
    <MapScreen
      levels={WIESE}
      {profile}
      onplay={openLevel}
      onprofiles={() => (screen = 'profiles')}
      onfigure={() => (screen = 'figure')}
      onparents={() => (parents = true)}
    />
  {:else}
    {#key levelIdx}
      <LevelScreen
        def={WIESE[levelIdx]}
        {profile}
        hasNext={levelIdx < WIESE.length - 1}
        onhome={() => (screen = 'map')}
        onnext={() => openLevel(levelIdx + 1)}
      />
    {/key}
  {/if}

  {#if parents}
    <ParentArea onclose={() => (parents = false)} />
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
