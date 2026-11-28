<script lang="ts">
  import type { Rule } from '../engine/types';
  import CardIcon from './CardIcon.svelte';
  import PadIcon from './PadIcon.svelte';

  // Die Regeln im Seerosenfluss: [Seerose] ⇒ [Pfeil], also „Wenn ich auf dieser Seerose bin, dann fliege ich dorthin“
  let {
    rules,
    fixed,
    selected = -1,
    active = -1,
    error = -1,
    glowPad = -1,
    disabled = false,
    onpad,
    onselect,
  }: {
    rules: Rule[];
    /** Regeln, deren Farbe vorgegeben ist */
    fixed: boolean[];
    selected?: number;
    active?: number;
    error?: number;
    /** Tipp: diese Seerose leuchtet */
    glowPad?: number;
    disabled?: boolean;
    onpad: (i: number) => void;
    onselect: (i: number) => void;
  } = $props();
</script>

<div class="rules">
  {#each rules as r, i (i)}
    <div class="rule" class:active={i === active} class:error={i === error} class:selected={i === selected}>
      <button class="pad" class:glow={i === glowPad} class:fixed={fixed[i]} onclick={() => onpad(i)} disabled={disabled || fixed[i]} aria-label="Farbe der Seerose {i + 1}">
        <PadIcon pad={r.when} />
      </button>
      <svg class="then" viewBox="-20 -20 40 40" aria-hidden="true">
        <path d="M-14 -6 H2 V-14 L16 0 L2 14 V6 H-14 Z" fill="#ffffff" opacity=".85" />
      </svg>
      <button class="act" class:slot={!r.then} onclick={() => onselect(i)} {disabled} aria-label="Pfeil der Regel {i + 1}">
        {#if r.then}<CardIcon cmd={r.then} />{/if}
      </button>
    </div>
  {/each}
</div>

<style>
  .rules {
    display: flex;
    flex-wrap: wrap;
    gap: calc(var(--card) * 0.3);
    flex: 1;
  }
  .rule {
    position: relative;
    display: flex;
    align-items: center;
    gap: calc(var(--card) * 0.12);
    padding: calc(var(--card) * 0.1) calc(var(--card) * 0.16);
    background: #1b4d63;
    border: 4px solid #2f8fb0;
    border-radius: 22px;
    transition: transform 0.2s;
  }
  .rule.active {
    transform: translateY(-5px) scale(1.05);
    box-shadow: 0 0 18px 4px rgba(255, 226, 122, 0.7);
    border-color: #ffe27a;
  }
  .rule.error {
    border-color: #ff6b6b;
    animation: blink 0.8s ease-in-out infinite;
  }
  .rule.selected {
    border-color: #ffffff;
    box-shadow: 0 0 0 3px #ffffff;
  }
  .pad,
  .act {
    width: var(--card);
    height: var(--card);
    padding: 0;
    border: 0;
    background: none;
    border-radius: 16px;
  }
  .pad:not(.fixed) {
    background: rgba(255, 255, 255, 0.1);
  }
  .pad:disabled {
    opacity: 1;
  }
  .act.slot {
    border: 3px dashed rgba(255, 255, 255, 0.55);
  }
  .rule.error.selected {
    border-color: #ff6b6b;
    box-shadow: 0 0 0 3px #ff6b6b;
  }
  .pad.glow {
    animation: glow 0.9s ease-in-out infinite;
  }
  @keyframes glow {
    50% {
      transform: scale(1.12);
      box-shadow: 0 0 0 5px #ffe27a, 0 0 26px 8px rgba(255, 226, 122, 0.8);
    }
  }
  .then {
    width: calc(var(--card) * 0.45);
  }
  @keyframes blink {
    50% {
      border-color: transparent;
    }
  }
</style>
