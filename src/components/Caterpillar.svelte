<script lang="ts">
  import type { Command } from '../engine/types';
  import CardIcon from './CardIcon.svelte';

  let {
    program,
    slots,
    active = -1,
    error = -1,
    selected = -1,
    disabled = false,
    onselect,
    onremove,
  }: {
    program: Command[];
    slots: number;
    active?: number;
    error?: number;
    selected?: number;
    disabled?: boolean;
    onselect: (i: number) => void;
    onremove: (i: number) => void;
  } = $props();

  let empty = $derived(Math.max(0, slots - program.length));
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
    {#each program as cmd, i (i + cmd)}
      <div class="seg" class:active={i === active} class:error={i === error} class:selected={i === selected}>
        <button class="card" onclick={() => onselect(i)} {disabled} aria-label="Raupenteil {i + 1}">
          <CardIcon {cmd} />
        </button>
        {#if i === selected && !disabled}
          <button class="remove" onclick={() => onremove(i)} aria-label="Teil entfernen">
            <svg viewBox="-12 -12 24 24"><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" /></svg>
          </button>
        {/if}
      </div>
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
  }
  .seg.active {
    transform: translateY(-6px) scale(1.08);
    filter: drop-shadow(0 0 10px #ffe27a);
  }
  .seg.active::after,
  .seg.error::after,
  .seg.selected::after {
    content: '';
    position: absolute;
    inset: -5px;
    border-radius: 20px;
    border: 5px solid #ffe27a;
    pointer-events: none;
  }
  .seg.error::after {
    border-color: #ff6b6b;
    animation: blink 0.8s ease-in-out infinite;
  }
  .seg.selected {
    animation: wiggle 0.6s ease-in-out infinite;
  }
  .seg.selected::after {
    border-color: #ffffff;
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
    height: 100%;
    display: block;
  }
  .disabled .card {
    opacity: 1;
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
