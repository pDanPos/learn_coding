<script lang="ts">
  type Name = 'home' | 'speaker' | 'play' | 'next' | 'lock' | 'plus' | 'brush' | 'back' | 'retry' | 'bulb' | 'check' | 'trash' | 'hammer' | 'glasses';
  let { name }: { name: Name } = $props();
</script>

<svg viewBox="-30 -30 60 60" aria-hidden="true">
  {#if name === 'home'}
    <path d="M-14 0 L0 -13 L14 0 V14 H4 V4 H-4 V14 H-14 Z" fill="currentColor" />
  {:else if name === 'speaker'}
    <path d="M-14 -6 H-7 L3 -15 V15 L-7 6 H-14 Z" fill="currentColor" />
    <path d="M8 -8 Q14 0 8 8 M12 -13 Q22 0 12 13" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" />
  {:else if name === 'play'}
    <path d="M-9 -15 L15 0 L-9 15 Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round" />
  {:else if name === 'next'}
    <path d="M-14 -5 H2 V-14 L16 0 L2 14 V5 H-14 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
  {:else if name === 'back'}
    <path d="M14 -5 H-2 V-14 L-16 0 L-2 14 V5 H14 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
  {:else if name === 'retry'}
    <path d="M-12 6 A14 14 0 1 0 -8 -10" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" />
    <path d="M-16 -18 L-4 -14 L-12 -4 Z" fill="currentColor" />
  {:else if name === 'bulb'}
    <path d="M0 -18 A12 12 0 0 1 7 4 Q5 6 5 9 H-5 Q-5 6 -7 4 A12 12 0 0 1 0 -18 Z" fill="currentColor" />
    <rect x="-5" y="11" width="10" height="4" rx="2" fill="currentColor" />
    <path d="M-3 17 H3" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
  {:else if name === 'check'}
    <path d="M-15 1 L-4 12 L16 -12" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  {:else if name === 'trash'}
    <path d="M-14 -10 H14 M-5 -10 V-15 H5 V-10" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M-11 -5 H11 L9 16 H-9 Z" fill="currentColor" />
  {:else if name === 'hammer'}
    <rect x="-3" y="-6" width="6" height="24" rx="2" fill="#c9884a" transform="rotate(-35)" />
    <path d="M-14 -14 L2 -20 L8 -6 L-8 0 Z" fill="currentColor" transform="rotate(-35)" />
  {:else if name === 'glasses'}
    <circle cx="-9" cy="2" r="8" stroke="currentColor" stroke-width="4" fill="none" />
    <circle cx="9" cy="2" r="8" stroke="currentColor" stroke-width="4" fill="none" />
    <path d="M-1 1 Q0 -2 1 1 M-17 0 L-21 -6 M17 0 L21 -6" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round" />
  {:else if name === 'lock'}
    <path d="M-8 -2 V-9 A8 8 0 0 1 8 -9 V-2" stroke="currentColor" stroke-width="4" fill="none" />
    <rect x="-12" y="-3" width="24" height="18" rx="4" fill="currentColor" />
  {:else if name === 'plus'}
    <path d="M0 -16 V16 M-16 0 H16" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
  {:else if name === 'brush'}
    <path d="M10 -18 L18 -10 L-2 10 L-10 2 Z" fill="currentColor" />
    <path d="M-10 4 Q-20 6 -18 18 Q-6 20 -4 10 Z" fill="#ff8fb1" />
  {/if}
</svg>

<style>
  /* Breite statt Höhe: Safari löst Prozent-Höhen in Knöpfen nicht immer auf */
  svg {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
    display: block;
  }
</style>
