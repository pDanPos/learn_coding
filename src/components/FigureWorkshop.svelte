<script lang="ts">
  import { sfx } from '../lib/sound';
  import { speak } from '../lib/speech';
  import {
    COLORS,
    DEFAULT_CUSTOM,
    save,
    type CustomFigure,
    type Extra,
    type Eyes,
    type Profile,
    type Shape,
  } from '../lib/store.svelte';
  import Character from './Character.svelte';
  import Icon from './Icon.svelte';

  let { profile, ondone }: { profile: Profile; ondone: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let draft: CustomFigure = $state({ ...(profile.lastCustom ?? DEFAULT_CUSTOM) });
  // svelte-ignore state_referenced_locally
  let useFunki = $state(profile.figure.kind === 'funki');

  const shapes: Shape[] = ['round', 'square', 'drop', 'peak'];
  const eyes: Eyes[] = ['round', 'happy', 'dots', 'one'];
  const extras: Extra[] = ['none', 'crown', 'hat', 'glasses', 'bow'];

  function set<K extends 'shape' | 'color' | 'eyes' | 'extra'>(k: K, v: CustomFigure[K]) {
    sfx.tap();
    draft[k] = v;
    useFunki = false;
  }

  function chooseFunki() {
    sfx.tap();
    useFunki = true;
    speak('Hallo, ich bin Funki!', profile.voice);
  }

  function chooseOwn() {
    sfx.tap();
    useFunki = false;
    speak('Bau dir deine eigene Figur! Wähle Form, Farbe, Augen und etwas Schönes für den Kopf.', profile.voice);
  }

  function done() {
    sfx.light();
    profile.lastCustom = { ...draft };
    profile.figure = useFunki ? { kind: 'funki' } : { ...draft };
    save();
    speak(useFunki ? 'Los gehts mit Funki!' : 'Was für eine tolle Figur! Los gehts!', profile.voice);
    ondone();
  }

  // Vorschaubilder für die Auswahlknöpfe
  const preview = (patch: Partial<CustomFigure>): CustomFigure => ({ ...draft, ...patch });
</script>

<div class="screen">
  <div class="stage">
    <svg viewBox="-55 -55 110 110" class="big">
      <Character figure={useFunki ? { kind: 'funki' } : draft} />
    </svg>
    <div class="switch">
      <button class="pick" class:on={useFunki} onclick={chooseFunki} aria-label="Mit Funki spielen">
        <svg viewBox="-50 -50 100 100"><Character figure={{ kind: 'funki' }} /></svg>
      </button>
      <button class="pick" class:on={!useFunki} onclick={chooseOwn} aria-label="Eigene Figur bauen">
        <Icon name="brush" />
      </button>
    </div>
  </div>

  <div class="choices" class:dim={useFunki}>
    <div class="row" aria-label="Form">
      {#each shapes as s}
        <button class="opt" class:on={!useFunki && draft.shape === s} onclick={() => set('shape', s)} aria-label="Form {s}">
          <svg viewBox="-50 -50 100 100"><Character figure={preview({ shape: s, extra: 'none' })} /></svg>
        </button>
      {/each}
    </div>
    <div class="row" aria-label="Farbe">
      {#each COLORS as c}
        <button class="opt color" class:on={!useFunki && draft.color === c} onclick={() => set('color', c)} aria-label="Farbe {c}">
          <span style="background:{c}"></span>
        </button>
      {/each}
    </div>
    <div class="row" aria-label="Augen">
      {#each eyes as e}
        <button class="opt" class:on={!useFunki && draft.eyes === e} onclick={() => set('eyes', e)} aria-label="Augen {e}">
          <svg viewBox="-30 -30 60 60"><Character figure={preview({ eyes: e, extra: 'none' })} /></svg>
        </button>
      {/each}
    </div>
    <div class="row" aria-label="Extra">
      {#each extras as x}
        <button class="opt" class:on={!useFunki && draft.extra === x} onclick={() => set('extra', x)} aria-label="Extra {x}">
          {#if x === 'none'}
            <svg viewBox="-30 -30 60 60"><circle r="16" fill="none" stroke="#c9cde8" stroke-width="4" /><path d="M-11 11 L11 -11" stroke="#c9cde8" stroke-width="4" /></svg>
          {:else}
            <svg viewBox="-50 -60 100 80"><Character figure={preview({ extra: x })} /></svg>
          {/if}
        </button>
      {/each}
    </div>
  </div>

  <button class="go done" onclick={done} aria-label="Fertig"><Icon name="next" /></button>
</div>

<style>
  .screen {
    height: 100%;
    display: grid;
    grid-template-columns: 1fr 1.25fr;
    align-items: center;
    gap: 24px;
    padding: max(14px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
    position: relative;
  }
  .stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }
  .big {
    width: min(42vh, 36vw);
    height: min(42vh, 36vw);
    animation: float 2.6s ease-in-out infinite;
  }
  @keyframes float {
    50% {
      transform: translateY(-10px);
    }
  }
  .switch {
    display: flex;
    gap: 18px;
  }
  .pick {
    width: 96px;
    height: 96px;
    border-radius: 26px;
    border: 5px solid transparent;
    background: rgba(255, 255, 255, 0.1);
    color: #ffffff;
    padding: 14px;
  }
  .pick svg {
    width: 100%;
    height: 100%;
  }
  .pick.on {
    border-color: #ffd23f;
    background: rgba(255, 210, 63, 0.18);
  }
  .choices {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.07);
    transition: opacity 0.2s;
    min-width: 0;
  }
  .choices.dim {
    opacity: 0.45;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  .opt {
    width: 72px;
    height: 72px;
    border-radius: 18px;
    border: 4px solid transparent;
    background: rgba(255, 255, 255, 0.1);
    padding: 4px;
  }
  .opt svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .opt.on {
    border-color: #ffffff;
  }
  .color span {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
  }
  .done {
    position: absolute;
    right: max(20px, env(safe-area-inset-right));
    bottom: max(18px, env(safe-area-inset-bottom));
    --card: 72px;
  }
</style>
