<script lang="ts">
  import { P } from '../lib/phrases';
  import { AVATARS, app, createProfile, type Avatar as AvatarT, type Profile } from '../lib/store.svelte';
  import { speak } from '../lib/speech';
  import { sfx } from '../lib/sound';
  import Avatar from './Avatar.svelte';
  import Icon from './Icon.svelte';
  import LongPress from './LongPress.svelte';

  let { onchosen, oncreated, onparents }: { onchosen: (p: Profile) => void; oncreated: (p: Profile) => void; onparents: () => void } =
    $props();

  let picking = $state(app.profiles.length === 0);
  let free = $derived(AVATARS.filter((a) => !app.profiles.some((p) => p.avatar === a)));

  function choose(p: Profile) {
    sfx.unlock();
    app.currentId = p.id;
    speak(P.hello, p);
    onchosen(p);
  }

  function startNew() {
    sfx.unlock();
    picking = true;
    speak(P.whichAnimal, 'female');
  }

  function pick(a: AvatarT) {
    sfx.tap();
    const p = createProfile(a);
    speak(P.funkiOrOwn, p);
    oncreated(p);
  }
</script>

<div class="screen">
  <svg class="glow" viewBox="-50 -50 100 100" aria-hidden="true">
    <circle r="48" fill="#ffe98a" opacity=".12" />
    <path id="titlearc" d="M -41.5 0 A 41.5 41.5 0 0 1 41.5 0" fill="none" />
    <text class="title"><textPath href="#titlearc" startOffset="50%" text-anchor="middle">Funki und die Welt der Lichter</textPath></text>
  </svg>
  <h1 class="sr">Funki und die Welt der Lichter</h1>
  {#if !picking}
    <div class="row">
      {#each app.profiles as p (p.id)}
        <button class="who" onclick={() => choose(p)} aria-label="Profil {p.avatar}">
          <svg viewBox="-50 -50 100 100"><Avatar avatar={p.avatar} /></svg>
        </button>
      {/each}
      {#if free.length}
        <button class="who add" onclick={startNew} aria-label="Neues Profil">
          <span class="plus"><Icon name="plus" /></span>
        </button>
      {/if}
    </div>
  {:else}
    <div class="row">
      {#each free as a}
        <button class="who" onclick={() => pick(a)} aria-label={a}>
          <svg viewBox="-50 -50 100 100"><Avatar avatar={a} /></svg>
        </button>
      {/each}
    </div>
    {#if app.profiles.length}
      <button class="round back" onclick={() => (picking = false)} aria-label="Zurück"><Icon name="back" /></button>
    {/if}
  {/if}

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
    display: grid;
    place-items: center;
  }
  .glow {
    position: absolute;
    width: 80vmin;
    height: 80vmin;
  }
  .title {
    font-size: 5.3px;
    font-weight: 800;
    letter-spacing: 0.2px;
    fill: #fff1b8;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .row {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 36px;
    padding: 0 24px;
  }
  .who {
    width: min(22vmin, 170px);
    height: min(22vmin, 170px);
    border-radius: 50%;
    border: 5px solid rgba(255, 255, 255, 0.25);
    background: rgba(255, 255, 255, 0.1);
    padding: 10px;
    transition: transform 0.12s;
  }
  .who:active {
    transform: scale(0.92);
  }
  .who svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .add {
    position: relative;
    color: #ffffff;
    border-style: dashed;
  }
  /* absolut platziert, damit Safari dem Symbol eine feste Größe gibt */
  .plus {
    position: absolute;
    inset: 30%;
    display: block;
  }
  .back {
    position: absolute;
    top: var(--top);
    left: max(16px, env(safe-area-inset-left));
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
