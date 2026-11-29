<script lang="ts">
  import { PY_NAME } from '../engine/python';
  import type { Card } from '../engine/types';
  import CardIcon from './CardIcon.svelte';

  // Wortkarte der Schreibstube: kleines Bild plus das Python-Wort
  let { cmd }: { cmd: Card } = $props();
  let word = $derived(cmd === 'loop' ? 'for' : cmd === 'magic' ? 'zauber()' : PY_NAME[cmd] + '()');
  let tone = $derived(cmd === 'loop' ? 'loop' : cmd === 'light' ? 'light' : cmd === 'magic' ? 'magic' : 'move');
</script>

<span class="word {tone}">
  <span class="icon"><CardIcon {cmd} /></span>
  <span class="text">{word}</span>
</span>

<style>
  .word {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    height: 100%;
    padding: 6px 12px 6px 6px;
    border-radius: 14px;
    background: #0e1230;
    border: 3px solid currentColor;
    font-family: ui-monospace, 'SF Mono', Menlo, monospace;
    font-size: clamp(16px, 2vw, 22px);
    font-weight: 700;
  }
  .icon {
    width: calc(var(--card) * 0.62);
    flex: none;
  }
  .move {
    color: #6cb8ff;
  }
  .light {
    color: #ffd23f;
  }
  .loop {
    color: #ffa65c;
  }
  .magic {
    color: #b89bff;
  }
</style>
