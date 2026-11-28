<svelte:options namespace="svg" />

<script lang="ts">
  import type { Figure } from '../lib/store.svelte';

  // Zeichnet die Spielfigur im Bereich -50..50. Muss innerhalb eines <svg> stehen.
  let { figure }: { figure: Figure } = $props();

  const shapes = {
    round: 'M0 -28 A28 28 0 1 1 0 28 A28 28 0 1 1 0 -28 Z',
    square: 'M-15 -27 H15 Q27 -27 27 -15 V15 Q27 27 15 27 H-15 Q-27 27 -27 15 V-15 Q-27 -27 -15 -27 Z',
    drop: 'M0 -34 C14 -18 28 -4 28 8 A28 24 0 0 1 -28 8 C-28 -4 -14 -18 0 -34 Z',
    peak: 'M0 -32 Q5 -32 29 20 Q32 28 22 28 H-22 Q-32 28 -29 20 Q-5 -32 0 -32 Z',
  };

  function shade(hex: string, f: number) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
    return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
  }
</script>

<circle r="48" fill="#ffe98a" opacity="0.1" />
<circle r="38" fill="#ffe98a" opacity="0.14" />
<ellipse cx="-19" cy="-20" rx="13" ry="9" fill="#ffffff" fill-opacity="0.85" transform="rotate(-30 -19 -20)" />
<ellipse cx="19" cy="-20" rx="13" ry="9" fill="#ffffff" fill-opacity="0.85" transform="rotate(30 19 -20)" />

{#if figure.kind === 'funki'}
  <path d="M-8 -24 Q-14 -38 -18 -40 M8 -24 Q14 -38 18 -40" stroke="#1d2350" stroke-width="2.5" fill="none" stroke-linecap="round" />
  <circle cx="-18" cy="-40" r="3.5" fill="#ff8fb1" />
  <circle cx="18" cy="-40" r="3.5" fill="#ff8fb1" />
  <circle r="25" fill="#ffd23f" />
  <path d="M-25 8 Q0 18 25 8 A25 25 0 0 1 -25 8 Z" fill="#ffb627" />
  <circle cx="-9" cy="-5" r="5" fill="#1d2350" />
  <circle cx="9" cy="-5" r="5" fill="#1d2350" />
  <circle cx="-7.5" cy="-6.5" r="1.7" fill="#ffffff" />
  <circle cx="10.5" cy="-6.5" r="1.7" fill="#ffffff" />
  <path d="M-7 5 Q0 11 7 5" stroke="#1d2350" stroke-width="2.5" fill="none" stroke-linecap="round" />
  <circle cx="-16" cy="3" r="3.5" fill="#ff8fb1" opacity="0.7" />
  <circle cx="16" cy="3" r="3.5" fill="#ff8fb1" opacity="0.7" />
{:else}
  {@const f = figure}
  <path d={shapes[f.shape]} fill={f.color} stroke={shade(f.color, 0.8)} stroke-width="2.5" />
  <!-- Augen -->
  {#if f.eyes === 'round'}
    <circle cx="-10" cy="-3" r="8" fill="#ffffff" />
    <circle cx="10" cy="-3" r="8" fill="#ffffff" />
    <circle cx="-8.5" cy="-2" r="4" fill="#1d2350" />
    <circle cx="11.5" cy="-2" r="4" fill="#1d2350" />
  {:else if f.eyes === 'happy'}
    <path d="M-16 -2 Q-10 -10 -4 -2 M4 -2 Q10 -10 16 -2" stroke="#1d2350" stroke-width="3" fill="none" stroke-linecap="round" />
  {:else if f.eyes === 'dots'}
    <circle cx="-9" cy="-3" r="3.5" fill="#1d2350" />
    <circle cx="9" cy="-3" r="3.5" fill="#1d2350" />
  {:else}
    <circle cx="0" cy="-4" r="11" fill="#ffffff" />
    <circle cx="1" cy="-3" r="5.5" fill="#1d2350" />
    <circle cx="3" cy="-5" r="1.8" fill="#ffffff" />
  {/if}
  <path d="M-7 10 Q0 16 7 10" stroke="#1d2350" stroke-width="2.5" fill="none" stroke-linecap="round" />
  <circle cx="-17" cy="8" r="3.5" fill="#ff8fb1" opacity="0.7" />
  <circle cx="17" cy="8" r="3.5" fill="#ff8fb1" opacity="0.7" />
  <!-- Extra -->
  {#if f.extra === 'crown'}
    <path d="M-15 -26 L-15 -42 L-7 -34 L0 -46 L7 -34 L15 -42 L15 -26 Z" fill="#ffd23f" stroke="#e0a000" stroke-width="2" stroke-linejoin="round" />
    <circle cx="0" cy="-36" r="2.5" fill="#ff8fb1" />
  {:else if f.extra === 'hat'}
    <path d="M-22 -26 H22" stroke="#2d2f55" stroke-width="5" stroke-linecap="round" />
    <path d="M-12 -27 L-10 -46 H10 L12 -27 Z" fill="#2d2f55" />
    <rect x="-11" y="-33" width="22" height="4" fill="#ff8fb1" />
  {:else if f.extra === 'glasses'}
    <circle cx="-10" cy="-3" r="10" fill="none" stroke="#2d2f55" stroke-width="2.5" />
    <circle cx="10" cy="-3" r="10" fill="none" stroke="#2d2f55" stroke-width="2.5" />
    <path d="M0 -3 H0.1" stroke="#2d2f55" stroke-width="2.5" />
  {:else if f.extra === 'bow'}
    <path d="M0 -28 L-14 -38 Q-18 -28 -14 -20 Z M0 -28 L14 -38 Q18 -28 14 -20 Z" fill="#ff5fa2" />
    <circle cx="0" cy="-28" r="4" fill="#ff8fb1" />
  {/if}
{/if}
