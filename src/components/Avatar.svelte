<svelte:options namespace="svg" />

<script lang="ts">
  import type { Avatar } from '../lib/store.svelte';

  // Tierbild für ein Profil, im Bereich -50..50
  let { avatar }: { avatar: Avatar } = $props();
</script>

{#if avatar === 'fox'}
  <path d="M-30 -20 L-22 -46 L-6 -28 Z M30 -20 L22 -46 L6 -28 Z" fill="#f07b2c" />
  <circle r="32" fill="#f58a3a" />
  <path d="M-30 6 Q-14 4 0 14 Q14 4 30 6 Q22 30 0 32 Q-22 30 -30 6 Z" fill="#fff1e0" />
  <circle cx="-11" cy="-4" r="4.5" fill="#1d2350" />
  <circle cx="11" cy="-4" r="4.5" fill="#1d2350" />
  <circle cx="0" cy="12" r="4.5" fill="#1d2350" />
{:else if avatar === 'owl'}
  <path d="M-26 -24 L-20 -42 L-8 -28 Z M26 -24 L20 -42 L8 -28 Z" fill="#7a5a3a" />
  <circle r="32" fill="#9c7650" />
  <circle cx="-12" cy="-4" r="11" fill="#ffffff" />
  <circle cx="12" cy="-4" r="11" fill="#ffffff" />
  <circle cx="-12" cy="-4" r="5" fill="#1d2350" />
  <circle cx="12" cy="-4" r="5" fill="#1d2350" />
  <path d="M-5 8 L5 8 L0 16 Z" fill="#ffb627" />
{:else if avatar === 'bear'}
  <circle cx="-24" cy="-24" r="11" fill="#8a5a36" />
  <circle cx="24" cy="-24" r="11" fill="#8a5a36" />
  <circle cx="-24" cy="-24" r="5" fill="#c99a6e" />
  <circle cx="24" cy="-24" r="5" fill="#c99a6e" />
  <circle r="32" fill="#a06a40" />
  <ellipse cx="0" cy="12" rx="14" ry="11" fill="#d9b088" />
  <circle cx="-11" cy="-6" r="4.5" fill="#1d2350" />
  <circle cx="11" cy="-6" r="4.5" fill="#1d2350" />
  <ellipse cx="0" cy="7" rx="5" ry="3.5" fill="#1d2350" />
{:else}
  <path d="M-28 -14 L-26 -44 L-6 -30 Z M28 -14 L26 -44 L6 -30 Z" fill="#8f96b8" />
  <circle r="32" fill="#a7aecb" />
  <ellipse cx="-11" cy="-4" rx="4" ry="6" fill="#1d2350" />
  <ellipse cx="11" cy="-4" rx="4" ry="6" fill="#1d2350" />
  <path d="M-4 8 L4 8 L0 12 Z" fill="#ff8fb1" />
  <path d="M-30 6 H-12 M-30 13 H-12 M30 6 H12 M30 13 H12" stroke="#ffffff" stroke-width="2" stroke-linecap="round" />
{/if}
