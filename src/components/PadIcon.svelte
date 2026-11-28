<script lang="ts" module>
  import type { Pad } from '../engine/types';
  export const PAD_COLORS: Record<Pad, [string, string]> = {
    r: ['#ff5d73', '#c2304a'],
    b: ['#4aa3ff', '#1f6fc4'],
    y: ['#ffd23f', '#c99a00'],
  };
</script>

<script lang="ts">
  // Eine Seerose: farbig, oder leer (gestrichelt), wenn die Farbe noch fehlt
  let { pad }: { pad: Pad | null } = $props();
</script>

<svg viewBox="-36 -36 72 72" aria-hidden="true">
  {#if pad}
    <path d="M0 0 L30 -6 A30 30 0 1 1 26 -15 Z" fill={PAD_COLORS[pad][0]} stroke={PAD_COLORS[pad][1]} stroke-width="3" stroke-linejoin="round" />
    <path d="M-14 4 Q0 -2 14 4" stroke={PAD_COLORS[pad][1]} stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".6" />
  {:else}
    <circle r="28" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-dasharray="7 6" />
    <circle r="4" fill="rgba(255,255,255,.6)" />
  {/if}
</svg>

<style>
  svg {
    width: 100%;
    aspect-ratio: 1;
    height: auto;
    display: block;
  }
</style>
