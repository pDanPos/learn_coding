<script lang="ts">
  import type { Snippet } from 'svelte';

  // Knopf, der erst nach langem Drücken auslöst (für den Elternbereich)
  let { onfire, label, ms = 1500, children }: { onfire: () => void; label: string; ms?: number; children: Snippet } = $props();

  let timer: ReturnType<typeof setTimeout> | null = null;
  let pressing = $state(false);

  function start(e: PointerEvent) {
    e.preventDefault();
    pressing = true;
    timer = setTimeout(() => {
      pressing = false;
      onfire();
    }, ms);
  }
  function stop() {
    pressing = false;
    if (timer) clearTimeout(timer);
    timer = null;
  }
</script>

<button
  class="lp"
  class:pressing
  style="--ms:{ms}ms"
  aria-label={label}
  onpointerdown={start}
  onpointerup={stop}
  onpointerleave={stop}
  onpointercancel={stop}
  oncontextmenu={(e) => e.preventDefault()}
>
  <span class="ring"></span>
  {@render children()}
</button>

<style>
  .lp {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px 8px 10px;
    border-radius: 999px;
    border: 0;
    background: rgba(255, 255, 255, 0.1);
    color: #c9cde8;
    font: inherit;
    font-size: 15px;
    overflow: hidden;
  }
  .ring {
    position: absolute;
    inset: 0;
    background: rgba(255, 210, 63, 0.35);
    transform-origin: left;
    transform: scaleX(0);
  }
  .pressing .ring {
    transform: scaleX(1);
    transition: transform var(--ms) linear;
  }
</style>
