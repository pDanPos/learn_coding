<script lang="ts">
  import { MAGIC_MAX, type Command } from '../engine/types';
  import CardIcon from './CardIcon.svelte';

  // Die Zauberkiste: ein eigener kleiner Befehl. Jede lila Zauberkarte führt ihren Inhalt aus.
  let {
    magic,
    open,
    selected = -1,
    active = -1,
    error = -1,
    disabled = false,
    ontoggle,
    onselect,
    onremove,
  }: {
    magic: Command[];
    open: boolean;
    selected?: number;
    active?: number;
    error?: number;
    disabled?: boolean;
    ontoggle: () => void;
    onselect: (m: number) => void;
    onremove: (m: number) => void;
  } = $props();

  let empty = $derived(Math.max(0, MAGIC_MAX - magic.length));
</script>

<div class="box" class:open class:running={active >= 0}>
  <button class="lid" onclick={ontoggle} {disabled} aria-label="Zauberkiste öffnen">
    <svg viewBox="-36 -36 72 72" aria-hidden="true">
      <path d="M-24 -4 H24 V22 Q24 28 18 28 H-18 Q-24 28 -24 22 Z" fill="#8b5cf6" stroke="#ffffff" stroke-width="3" />
      <path d="M-27 -4 Q-27 -20 0 -20 Q27 -20 27 -4 Z" fill="#a78bfa" stroke="#ffffff" stroke-width="3" transform={open ? 'rotate(-28 -27 -4) translate(0 -4)' : ''} />
      <path d="M0 2 L6 10 L0 18 L-6 10 Z" fill="#e0f2ff" />
    </svg>
  </button>
  <div class="inner">
    {#each magic as cmd, m (m)}
      <div class="seg" class:active={m === active} class:error={m === error} class:selected={m === selected}>
        <button class="card" onclick={() => onselect(m)} {disabled} aria-label="Zauberkiste Karte {m + 1}">
          <CardIcon {cmd} />
        </button>
        {#if m === selected && !disabled}
          <button class="remove" onclick={() => onremove(m)} aria-label="Karte aus der Zauberkiste entfernen">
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
  .box {
    display: inline-flex;
    align-items: center;
    gap: calc(var(--card) * 0.15);
    align-self: flex-start;
    padding: calc(var(--card) * 0.1) calc(var(--card) * 0.18) calc(var(--card) * 0.1) calc(var(--card) * 0.1);
    background: #4c2f8f;
    border: 4px solid #8b5cf6;
    border-radius: 22px;
    transition: box-shadow 0.2s;
  }
  .box.open {
    box-shadow:
      0 0 0 4px #ffffff,
      0 0 20px 6px rgba(167, 139, 250, 0.8);
  }
  .lid {
    width: calc(var(--card) * 1.05);
    height: calc(var(--card) * 1.05);
    padding: 4px;
    border: 0;
    border-radius: 18px;
    background: rgba(255, 255, 255, 0.12);
  }
  .lid svg {
    width: 100%;
    display: block;
  }
  .inner {
    display: flex;
    gap: calc(var(--card) * 0.12);
  }
  .seg {
    position: relative;
    width: calc(var(--card) * 0.85);
    height: calc(var(--card) * 0.85);
    border-radius: 16px;
    transition: transform 0.2s;
  }
  .seg.slot {
    border: 3px dashed rgba(255, 255, 255, 0.55);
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
    transform: translateY(-5px) scale(1.08);
    filter: drop-shadow(0 0 10px #e9d5ff);
  }
  .seg.active::after,
  .seg.error::after,
  .seg.selected::after {
    content: '';
    position: absolute;
    inset: -5px;
    border-radius: 18px;
    border: 5px solid #ffe27a;
    pointer-events: none;
  }
  .seg.error::after {
    border-color: #ff6b6b;
    animation: blink 0.8s ease-in-out infinite;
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
  @keyframes blink {
    50% {
      opacity: 0.3;
    }
  }
</style>
