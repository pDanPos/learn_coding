<script lang="ts">
  import type { Command } from '../engine/types';

  let { cmd }: { cmd: Command } = $props();
  const rotation = { right: 0, down: 90, left: 180, up: 270 } as const;
</script>

<svg viewBox="-36 -36 72 72" class="card" aria-hidden="true">
  {#if cmd === 'light'}
    <rect x="-32" y="-32" width="64" height="64" rx="15" fill="#ffcc33" stroke="#e0a000" stroke-width="3" />
    <path d="M0 -19 L5.5 -6 L19 -6 L8 2.5 L12 16 L0 8 L-12 16 L-8 2.5 L-19 -6 L-5.5 -6 Z" fill="#ffffff" />
  {:else}
    <rect x="-32" y="-32" width="64" height="64" rx="15" fill="#4aa3ff" stroke="#2a78d0" stroke-width="3" />
    <path d="M-17 -7 H3 V-17 L20 0 L3 17 V7 H-17 Z" fill="#ffffff" transform="rotate({rotation[cmd]})" />
  {/if}
</svg>

<style>
  .card {
    width: 100%;
    height: 100%;
    display: block;
  }
</style>
