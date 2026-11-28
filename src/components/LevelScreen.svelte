<script lang="ts">
  import { onDestroy } from 'svelte';
  import { parseLevel, run } from '../engine/interpreter';
  import { pathOf, solve } from '../engine/solver';
  import type { Command, LevelDef, Pos } from '../engine/types';
  import { sfx } from '../lib/sound';
  import { speak } from '../lib/speech';
  import { save, type Profile } from '../lib/store.svelte';
  import Board from './Board.svelte';
  import CardIcon from './CardIcon.svelte';
  import Caterpillar from './Caterpillar.svelte';
  import Character from './Character.svelte';
  import Icon from './Icon.svelte';

  let {
    def,
    profile,
    hasNext,
    onhome,
    onnext,
  }: { def: LevelDef; profile: Profile; hasNext: boolean; onhome: () => void; onnext: () => void } = $props();

  // Das Level wechselt nicht, solange dieser Bildschirm offen ist (App nutzt {#key}).
  // svelte-ignore state_referenced_locally
  const level = parseLevel(def);
  // svelte-ignore state_referenced_locally
  let program: Command[] = $state([...(def.prefilled ?? [])]);
  let selected = $state(-1);
  let running = $state(false);
  let active = $state(-1);
  let errorIdx = $state(-1);
  let pos: Pos = $state({ ...level.start });
  let lit: boolean[] = $state(level.lanterns.map(() => false));
  let bumping = $state(false);
  let fizzling = $state(false);
  let celebrate = $state(false);
  // Beim Käfer-Level zählt der erste Probelauf nicht als Versuch
  // svelte-ignore state_referenced_locally
  let failures = $state(def.prefilled ? -1 : 0);
  let hint: Pos[] | null = $state(null);
  let wonStars = $state(0);
  let cancelled = false;
  onDestroy(() => (cancelled = true));

  let best = $derived(profile.stars[def.id] ?? 0);

  const say = (t: string) => speak(t, profile.voice);
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  function resetBoard() {
    pos = { ...level.start };
    lit = level.lanterns.map(() => false);
    errorIdx = -1;
  }

  function tapCard(cmd: Command) {
    if (running) return;
    sfx.tap();
    resetBoard();
    if (selected >= 0) {
      program[selected] = cmd;
      selected = -1;
    } else if (program.length < def.slots) {
      program.push(cmd);
    } else {
      say('Die Raupe ist schon lang genug. Tippe auf ein Teil, um es auszutauschen.');
    }
  }

  function selectSeg(i: number) {
    if (running) return;
    sfx.tap();
    selected = selected === i ? -1 : i;
  }

  function removeSeg(i: number) {
    if (running) return;
    sfx.tap();
    program.splice(i, 1);
    selected = -1;
    resetBoard();
  }

  async function play() {
    if (running) return;
    sfx.unlock();
    selected = -1;
    if (program.length === 0) {
      say('Die Raupe ist noch leer. Tippe auf die Karten an der Seite.');
      return;
    }
    resetBoard();
    running = true;
    const result = run(level, program);
    await sleep(250);
    for (const ev of result.events) {
      if (cancelled) return;
      active = ev.index;
      await sleep(120);
      if (ev.kind === 'move') {
        pos = ev.to;
        sfx.move();
        await sleep(450);
      } else if (ev.kind === 'light') {
        lit[ev.lantern] = true;
        sfx.light();
        await sleep(550);
      } else if (ev.kind === 'fizzle') {
        fizzling = true;
        sfx.fizzle();
        await sleep(450);
        fizzling = false;
      } else {
        bumping = true;
        sfx.bump();
        await sleep(600);
        bumping = false;
      }
    }
    if (cancelled) return;
    active = -1;

    if (result.outcome === 'success') {
      celebrate = true;
      sfx.win();
      const attempts = Math.max(0, failures);
      wonStars = attempts === 0 ? 3 : attempts === 1 ? 2 : 1;
      if (wonStars > best) {
        profile.stars[def.id] = wonStars;
        save();
      }
      say(['Super gemacht! Es leuchtet!', 'Juhu! Das hast du toll programmiert!', 'Wunderbar! Alles hell!'][Math.floor(Math.random() * 3)]);
      await sleep(900);
      running = false;
      return;
    }

    failures++;
    if (result.outcome === 'bump') {
      errorIdx = result.errorIndex ?? -1;
      say('Hoppla, da komme ich nicht durch! Das rote Raupenteil war es. Versuch es nochmal.');
    } else if (lit.some((l) => !l) && lit.some((l) => l)) {
      say('Fast! Eine Laterne ist noch dunkel.');
    } else {
      say('Fast! Die Laterne ist noch dunkel. Ich brauche noch einen Plan bis zur Laterne und den Stern.');
    }
    if (failures >= 2 && !hint) {
      const sol = solve(level);
      if (sol) {
        hint = pathOf(level, sol);
        await sleep(3800);
        if (!cancelled) say('Kleiner Tipp: Folge der gepunkteten Spur.');
      }
    }
    running = false;
  }

  function retry() {
    celebrate = false;
    wonStars = 0;
    failures = 0;
    hint = null;
    program = [];
    resetBoard();
    say(def.intro);
  }
</script>

<div class="screen">
  <header class="top">
    <button class="round" onclick={onhome} aria-label="Zur Karte"><Icon name="home" /></button>
    <div class="stars" aria-label="{best} von 3 Sternen">
      {#each [0, 1, 2] as i}
        <svg viewBox="-20 -20 40 40"><path d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill={i < best ? '#ffd23f' : '#3a4178'} stroke={i < best ? '#e0a000' : '#6b72aa'} stroke-width="2" stroke-linejoin="round" /></svg>
      {/each}
    </div>
    <button class="round" onclick={() => say(def.intro)} aria-label="Aufgabe anhören"><Icon name="speaker" /></button>
  </header>

  <aside class="palette" aria-label="Kartenvorrat">
    {#each def.palette as cmd}
      <button class="pcard" onclick={() => tapCard(cmd)} disabled={running} aria-label={cmd}>
        <CardIcon {cmd} />
      </button>
    {/each}
  </aside>

  <main class="field">
    <Board {level} figure={profile.figure} {pos} {lit} {bumping} {fizzling} {celebrate} {hint} />
  </main>

  <footer class="bottom">
    <Caterpillar {program} slots={def.slots} {active} error={errorIdx} {selected} disabled={running} onselect={selectSeg} onremove={removeSeg} />
    <button class="go" onclick={play} disabled={running} aria-label="Start">
      <Icon name="play" />
    </button>
  </footer>

  {#if celebrate && !running}
    <div class="win" role="dialog" aria-label="Geschafft">
      <div class="panel">
        <svg class="hero" viewBox="-50 -50 100 100"><Character figure={profile.figure} /></svg>
        <div class="bigstars">
          {#each [0, 1, 2] as i}
            <svg viewBox="-20 -20 40 40" style="animation-delay:{i * 0.25}s" class:on={i < wonStars}><path d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill={i < wonStars ? '#ffd23f' : '#3a4178'} stroke={i < wonStars ? '#e0a000' : '#6b72aa'} stroke-width="2" stroke-linejoin="round" /></svg>
          {/each}
        </div>
        <div class="actions">
          <button class="round big" onclick={retry} aria-label="Nochmal spielen"><Icon name="retry" /></button>
          {#if hasNext}
            <button class="go" onclick={onnext} aria-label="Nächstes Level"><Icon name="next" /></button>
          {:else}
            <button class="go" onclick={onhome} aria-label="Zur Karte"><Icon name="home" /></button>
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .screen {
    --card: clamp(56px, min(9.5vh, 7.5vw), 84px);
    height: 100%;
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 12px 18px;
    padding: 12px max(16px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  }
  .top {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .stars {
    display: flex;
    gap: 4px;
  }
  .stars svg {
    width: 38px;
    height: 38px;
  }
  .palette {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
    padding: 14px;
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.08);
  }
  .pcard {
    width: var(--card);
    height: var(--card);
    padding: 0;
    border: 0;
    background: none;
    transition: transform 0.1s;
  }
  .pcard:active {
    transform: scale(0.9);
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
  .bottom {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }
  .win {
    position: fixed;
    inset: 0;
    background: rgba(12, 15, 38, 0.72);
    display: grid;
    place-items: center;
    z-index: 10;
    animation: fade 0.3s ease-out;
  }
  .panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    padding: 28px 44px;
    border-radius: 32px;
    background: #2c3577;
    border: 4px solid #ffd23f;
  }
  .hero {
    width: 160px;
    height: 160px;
    animation: hop 1s ease-in-out infinite;
  }
  .bigstars {
    display: flex;
    gap: 10px;
  }
  .bigstars svg {
    width: 64px;
    height: 64px;
  }
  .bigstars svg.on {
    animation: pop 0.5s ease-out both;
  }
  .actions {
    display: flex;
    gap: 28px;
    align-items: center;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes hop {
    50% {
      transform: translateY(-12px);
    }
  }
  @keyframes pop {
    from {
      transform: scale(0);
    }
    70% {
      transform: scale(1.3);
    }
  }
</style>
