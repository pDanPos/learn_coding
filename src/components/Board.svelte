<script lang="ts">
  import type { Dir, ParsedLevel, Pos } from '../engine/types';
  import type { Figure } from '../lib/store.svelte';
  import Character from './Character.svelte';
  import { PAD_COLORS } from './PadIcon.svelte';

  let {
    level,
    figure,
    pos,
    lit,
    bumping = false,
    fizzling = false,
    celebrate = false,
    hint = null,
    theme = 'wiese',
    heading = null,
    ontile,
  }: {
    level: ParsedLevel;
    figure: Figure;
    pos: Pos;
    lit: boolean[];
    bumping?: boolean;
    fizzling?: boolean;
    celebrate?: boolean;
    hint?: Pos[] | null;
    theme?: string;
    /** Seerosenfluss: Richtung, in die die Figur gerade fliegt */
    heading?: Dir | null;
    /** Werkstatt: Feld wurde angetippt */
    ontile?: (x: number, y: number) => void;
  } = $props();
  const ROT = { right: 0, down: 90, left: 180, up: 270 } as const;

  // Kachelfarben je Welt: [Rand, hell, dunkel]
  const THEMES: Record<string, [string, string, string]> = {
    start: ['#3b3570', '#5a5199', '#4a4285'],
    wiese: ['#244a37', '#3d7a56', '#2f5e45'],
    wald: ['#102c22', '#23503d', '#1a3f30'],
    hoehle: ['#1e1f3d', '#3a3d6b', '#30335c'],
    fluss: ['#123a52', '#22658a', '#1c5878'],
    schreib: ['#3a2a1e', '#6b5040', '#5c4436'],
  };
  let colors = $derived(THEMES[theme] ?? THEMES.wiese);

  const S = 100;
  let hintPath = $derived(
    hint && hint.length > 1 ? 'M' + hint.map((p) => `${p.x * S + S / 2} ${p.y * S + S / 2}`).join(' L') : '',
  );
</script>

<svg
  class="board"
  viewBox="-10 -10 {level.width * S + 20} {level.height * S + 20}"
  preserveAspectRatio="xMidYMid meet"
  role="img"
  aria-label="Spielfeld"
>
  <rect x="-10" y="-10" width={level.width * S + 20} height={level.height * S + 20} rx="26" fill={colors[0]} />
  {#each level.tiles as row, y}
    {#each row as tile, x}
      <rect x={x * S} y={y * S} width={S} height={S} fill={(x + y) % 2 ? colors[2] : colors[1]} />
      {#if tile === 'F'}
        <g transform="translate({x * S + 30} {y * S + 32})">
          <circle r="7" fill="#ff8fb1" /><circle r="3" fill="#ffe27a" />
        </g>
        <g transform="translate({x * S + 68} {y * S + 70})">
          <circle r="6" fill="#c8a0ff" /><circle r="2.5" fill="#ffe27a" />
        </g>
      {:else if tile === 'T'}
        <g transform="translate({x * S + 50} {y * S + 50})">
          <rect x="-6" y="10" width="12" height="26" rx="3" fill="#6b4a2e" />
          <circle cx="0" cy="-6" r="26" fill="#2e7d4f" />
          <circle cx="-14" cy="4" r="16" fill="#348a58" />
          <circle cx="14" cy="4" r="16" fill="#2a7348" />
        </g>
      {:else if tile === 'r' || tile === 'b' || tile === 'y'}
        <g transform="translate({x * S + 50} {y * S + 50})">
          <path d="M0 0 L40 -8 A41 41 0 1 1 35 -21 Z" fill={PAD_COLORS[tile][0]} stroke={PAD_COLORS[tile][1]} stroke-width="4" stroke-linejoin="round" />
          <path d="M-20 8 Q0 0 20 8" stroke={PAD_COLORS[tile][1]} stroke-width="3" fill="none" stroke-linecap="round" opacity=".6" />
        </g>
      {:else if theme === 'fluss' && tile === '.' && (x * 7 + y * 3) % 4 === 0}
        <path d="M{x * S + 22} {y * S + 58} q14 -10 28 0 t28 0" stroke="#5fb3d9" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55" />
      {:else if tile === 'R'}
        <g transform="translate({x * S + 50} {y * S + 50})">
          <ellipse cx="0" cy="10" rx="28" ry="20" fill="#7d84a8" />
          <ellipse cx="-6" cy="4" rx="12" ry="6" fill="#9aa1c4" />
        </g>
      {/if}
    {/each}
  {/each}

  {#if hintPath}
    <path d={hintPath} stroke="#ffe27a" stroke-width="7" stroke-dasharray="3 16" stroke-linecap="round" fill="none" opacity="0.8" />
  {/if}

  {#each level.lanterns as l, i}
    <g transform="translate({l.x * S + 50} {l.y * S + 50})" class:lit={lit[i]}>
      {#if lit[i]}
        <circle r="46" fill="#ffe98a" opacity="0.25" class="halo" />
        <circle r="32" fill="#ffe98a" opacity="0.3" />
      {/if}
      <path d="M0 -40 V-28" stroke={lit[i] ? '#c9b26a' : '#8b90b8'} stroke-width="3" />
      <path d="M-14 -28 H14 L18 -20 H-18 Z" fill={lit[i] ? '#d9822b' : '#5b5f8a'} />
      <rect x="-16" y="-20" width="32" height="36" rx="8" fill={lit[i] ? '#ffe27a' : '#3b4070'} stroke={lit[i] ? '#f0a530' : '#6b70a0'} stroke-width="3" />
      <path d="M-16 16 H16 L12 24 H-12 Z" fill={lit[i] ? '#d9822b' : '#5b5f8a'} />
    </g>
  {/each}

  <g class="mover" style="transform: translate({pos.x * S + 50}px, {pos.y * S + 50}px)">
    {#if heading}
      <g class="heading" style="transform: rotate({ROT[heading]}deg)">
        <path d="M40 -12 L58 0 L40 12 Z" fill="#ffe27a" stroke="#c99a00" stroke-width="2.5" stroke-linejoin="round" />
      </g>
    {/if}
    <g class="figure" class:bump={bumping} class:fizzle={fizzling} class:celebrate>
      <g class="bob"><Character {figure} /></g>
    </g>
  </g>
  {#if ontile}
    {#each level.tiles as row, y}
      {#each row as _, x}
        <rect
          class="hit"
          x={x * S}
          y={y * S}
          width={S}
          height={S}
          role="button"
          tabindex="0"
          aria-label="Feld {x + 1}, {y + 1}"
          onclick={() => ontile(x, y)}
          onkeydown={(e) => e.key === 'Enter' && ontile(x, y)}
        />
      {/each}
    {/each}
  {/if}
</svg>

<style>
  .hit {
    fill: transparent;
    cursor: pointer;
  }
  .hit:focus {
    outline: none;
  }
  .hit:active {
    fill: rgba(255, 255, 255, 0.18);
  }
  .board {
    width: 100%;
    height: 100%;
    display: block;
  }
  .mover {
    transition: transform 0.42s cubic-bezier(0.45, 0, 0.3, 1.2);
  }
  .heading {
    transition: transform 0.25s ease-out;
  }
  .bob {
    animation: bob 2.4s ease-in-out infinite;
  }
  .bump {
    animation: wobble 0.5s ease-in-out;
  }
  .fizzle {
    animation: puff 0.4s ease-out;
  }
  .celebrate {
    animation: spin 0.9s ease-in-out infinite;
  }
  .halo {
    animation: pulse 1.6s ease-in-out infinite;
    transform-origin: center;
    transform-box: fill-box;
  }
  @keyframes bob {
    50% {
      transform: translateY(-4px);
    }
  }
  @keyframes wobble {
    20% {
      transform: translateX(-8px) rotate(-12deg);
    }
    40% {
      transform: translateX(8px) rotate(10deg);
    }
    60% {
      transform: translateX(-5px) rotate(-6deg);
    }
    80% {
      transform: translateX(3px);
    }
  }
  @keyframes puff {
    50% {
      transform: scale(1.15);
      opacity: 0.6;
    }
  }
  @keyframes spin {
    50% {
      transform: translateY(-12px) scale(1.1);
    }
  }
  @keyframes pulse {
    50% {
      transform: scale(1.15);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .mover {
      transition-duration: 0.01s;
    }
    .bob,
    .halo,
    .celebrate {
      animation: none;
    }
  }
</style>
