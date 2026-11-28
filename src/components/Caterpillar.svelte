<script lang="ts">
  import { isLoop, type Block, type Ref } from '../engine/types';
  import CardIcon from './CardIcon.svelte';

  let {
    program,
    slots,
    used,
    active = null,
    error = null,
    selected = null,
    disabled = false,
    onselect,
    onremove,
    oncount,
  }: {
    program: Block[];
    slots: number;
    used: number;
    active?: Ref | null;
    error?: Ref | null;
    selected?: Ref | null;
    disabled?: boolean;
    onselect: (r: Ref) => void;
    onremove: (r: Ref) => void;
    oncount: (i: number) => void;
  } = $props();

  const same = (a: Ref | null, i: number, j?: number) => !!a && a.i === i && a.j === j;
  let empty = $derived(Math.max(0, slots - used));
</script>

<div class="caterpillar" class:disabled>
  <svg class="head" viewBox="-50 -56 100 106" aria-hidden="true">
    <path d="M-10 -36 Q-16 -48 -22 -48 M10 -36 Q16 -48 22 -48" stroke="#2f7a44" stroke-width="4" fill="none" stroke-linecap="round" />
    <circle cx="-22" cy="-48" r="5" fill="#ff8fb1" />
    <circle cx="22" cy="-48" r="5" fill="#ff8fb1" />
    <circle r="40" fill="#7bd389" stroke="#3d9a5a" stroke-width="4" />
    <circle cx="-13" cy="-6" r="7" fill="#1d2350" />
    <circle cx="13" cy="-6" r="7" fill="#1d2350" />
    <circle cx="-11" cy="-8" r="2.4" fill="#ffffff" />
    <circle cx="15" cy="-8" r="2.4" fill="#ffffff" />
    <path d="M-10 12 Q0 20 10 12" stroke="#1d2350" stroke-width="3.5" fill="none" stroke-linecap="round" />
  </svg>
  <div class="body">
    {#each program as block, i (i)}
      {#if isLoop(block)}
        <div class="loop" class:open={same(selected, i)} class:error={same(error, i)}>
          <button class="loophead" onclick={() => onselect({ i })} {disabled} aria-label="Wiederhole-Karte {i + 1}">
            <svg viewBox="-24 -24 48 48" aria-hidden="true">
              <path d="M-11 6 A13 13 0 1 1 7 11" stroke="#ffffff" stroke-width="5.5" fill="none" stroke-linecap="round" />
              <path d="M1 4 L14 7 L5 18 Z" fill="#ffffff" />
            </svg>
          </button>
          <button class="dots" onclick={() => oncount(i)} {disabled} aria-label="{block.repeat} mal">
            {#each { length: block.repeat } as _}
              <span></span>
            {/each}
          </button>
          <div class="inner">
            {#each block.body as cmd, j (j)}
              <div class="seg" class:active={same(active, i, j)} class:error={same(error, i, j)} class:selected={same(selected, i, j)}>
                <button class="card" onclick={() => onselect({ i, j })} {disabled} aria-label="Raupenteil {i + 1}.{j + 1}">
                  <CardIcon {cmd} />
                </button>
                {#if same(selected, i, j) && !disabled}
                  <button class="remove" onclick={() => onremove({ i, j })} aria-label="Teil entfernen">
                    <svg viewBox="-12 -12 24 24"><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" /></svg>
                  </button>
                {/if}
              </div>
            {/each}
            {#if same(selected, i)}
              <div class="seg slot inslot" aria-hidden="true"></div>
            {/if}
          </div>
          {#if same(selected, i) && !disabled}
            <button class="remove" onclick={() => onremove({ i })} aria-label="Wiederhole-Karte entfernen">
              <svg viewBox="-12 -12 24 24"><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" /></svg>
            </button>
          {/if}
        </div>
      {:else}
        <div class="seg" class:active={same(active, i)} class:error={same(error, i)} class:selected={same(selected, i)}>
          <button class="card" onclick={() => onselect({ i })} {disabled} aria-label="Raupenteil {i + 1}">
            <CardIcon cmd={block} />
          </button>
          {#if same(selected, i) && !disabled}
            <button class="remove" onclick={() => onremove({ i })} aria-label="Teil entfernen">
              <svg viewBox="-12 -12 24 24"><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" /></svg>
            </button>
          {/if}
        </div>
      {/if}
    {/each}
    {#each { length: empty } as _}
      <div class="seg slot" aria-hidden="true"></div>
    {/each}
  </div>
</div>

<style>
  .caterpillar {
    display: flex;
    align-items: center;
    min-width: 0;
  }
  .head {
    width: var(--card);
    height: var(--card);
    flex: none;
    margin-right: calc(var(--card) * -0.25);
    z-index: 1;
    position: relative;
  }
  .body {
    display: flex;
    align-items: center;
    gap: calc(var(--card) * 0.12);
    padding: calc(var(--card) * 0.14) calc(var(--card) * 0.18) calc(var(--card) * 0.14) calc(var(--card) * 0.35);
    background: #5fbf73;
    border: 4px solid #3d9a5a;
    border-radius: 999px;
    min-width: 0;
  }
  .seg {
    position: relative;
    width: var(--card);
    height: var(--card);
    flex: none;
    border-radius: 18px;
    transition: transform 0.2s;
  }
  .seg.slot {
    border: 3px dashed rgba(255, 255, 255, 0.7);
  }
  .card {
    width: 100%;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    display: block;
  }
  .seg.active {
    transform: translateY(-6px) scale(1.08);
    filter: drop-shadow(0 0 10px #ffe27a);
  }
  .seg.active::after,
  .seg.error::after,
  .seg.selected::after,
  .loop.error::after {
    content: '';
    position: absolute;
    inset: -5px;
    border-radius: 20px;
    border: 5px solid #ffe27a;
    pointer-events: none;
  }
  .seg.error::after,
  .loop.error::after {
    border-color: #ff6b6b;
    animation: blink 0.8s ease-in-out infinite;
  }
  .seg.selected {
    animation: wiggle 0.6s ease-in-out infinite;
  }
  .seg.selected::after {
    border-color: #ffffff;
  }
  .seg.error.selected::after {
    border-color: #ff6b6b;
  }
  .remove {
    position: absolute;
    top: -16px;
    right: -16px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 3px solid #ffffff;
    background: #ff6b6b;
    padding: 6px;
    z-index: 2;
  }
  .remove svg {
    width: 100%;
    display: block;
  }
  /* Wiederhole-Karte */
  .loop {
    position: relative;
    display: grid;
    grid-template-columns: auto auto;
    grid-template-rows: 1fr auto;
    align-items: center;
    column-gap: calc(var(--card) * 0.1);
    padding: calc(var(--card) * 0.08) calc(var(--card) * 0.1);
    min-height: calc(var(--card) * 1.1);
    background: #ff9a3c;
    border: 4px solid #d9741a;
    border-radius: 22px;
    transition: box-shadow 0.2s;
  }
  .loop.open {
    box-shadow:
      0 0 0 4px #ffffff,
      0 0 18px 6px rgba(255, 210, 63, 0.7);
  }
  .loophead {
    grid-row: 1;
    grid-column: 1;
    justify-self: center;
    width: calc(var(--card) * 0.6);
    padding: 0;
    border: 0;
    background: none;
  }
  .loophead svg {
    width: 100%;
    display: block;
  }
  /* großer Knopf für die Anzahl, gut mit Kinderfingern zu treffen */
  .dots {
    grid-row: 2;
    grid-column: 1;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 7px;
    padding: 10px;
    margin-top: 6px;
    border: 3px solid #ffffff;
    border-radius: 16px;
    background: #c95f10;
    width: calc(var(--card) * 1.05);
    min-height: calc(var(--card) * 0.8);
    align-content: center;
    justify-items: center;
    box-shadow: 0 4px 0 #8f420a;
  }
  .dots:active {
    transform: translateY(3px);
    box-shadow: 0 1px 0 #8f420a;
  }
  .dots span {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #ffffff;
  }
  .inner {
    grid-row: 1 / 3;
    grid-column: 2;
    display: flex;
    gap: calc(var(--card) * 0.1);
    padding: calc(var(--card) * 0.08);
    min-width: calc(var(--card) * 0.5);
    min-height: calc(var(--card) + 8px);
    align-items: center;
    background: #ffd9b0;
    border-radius: 16px;
  }
  .inslot {
    border-color: rgba(196, 106, 28, 0.6) !important;
  }
  @keyframes wiggle {
    25% {
      transform: rotate(-4deg);
    }
    75% {
      transform: rotate(4deg);
    }
  }
  @keyframes blink {
    50% {
      opacity: 0.3;
    }
  }
</style>
