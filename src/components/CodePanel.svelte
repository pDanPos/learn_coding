<script lang="ts">
  import { lineActive, type CodeLine } from '../engine/python';
  import type { Ref } from '../engine/types';

  // Code-Brille: das Programm als Python. Antippen einer Zeile lässt Funki sie erklären.
  let {
    lines,
    active = null,
    error = null,
    rulesMode = false,
    onexplain,
  }: { lines: CodeLine[]; active?: Ref | null; error?: Ref | null; rulesMode?: boolean; onexplain: (l: CodeLine) => void } = $props();
</script>

<div class="code" aria-label="Python-Code">
  {#each lines as l, k (k)}
    {#if l.parts.length === 0}
      <div class="blank"></div>
    {:else}
      <button
        class="line"
        class:on={lineActive(l, active, rulesMode)}
        class:err={lineActive(l, error, rulesMode) && !l.header}
        style="padding-left:{0.4 + l.indent * 1.2}em"
        onclick={() => onexplain(l)}
      >
        {#each l.parts as p}<span class={p.tone}>{p.text}</span>{/each}
      </button>
    {/if}
  {/each}
</div>

<style>
  .code {
    height: 100%;
    overflow: auto;
    padding: 10px 6px;
    border-radius: 18px;
    background: #0e1230;
    border: 3px solid #3a4178;
    font-family: ui-monospace, 'SF Mono', Menlo, monospace;
    font-size: clamp(14px, 1.75vw, 20px);
    line-height: 1.25;
  }
  .line {
    display: block;
    width: 100%;
    text-align: left;
    border: 0;
    background: none;
    color: #e8ecff;
    font: inherit;
    padding: 4px 8px;
    border-radius: 8px;
    white-space: pre;
    transition: background 0.15s;
  }
  .line:active {
    background: rgba(255, 255, 255, 0.12);
  }
  .line.on {
    background: rgba(255, 226, 122, 0.25);
    box-shadow: inset 4px 0 0 #ffe27a;
  }
  .line.err {
    background: rgba(255, 107, 107, 0.3);
    box-shadow: inset 4px 0 0 #ff6b6b;
  }
  .blank {
    height: 0.8em;
  }
  .move {
    color: #6cb8ff;
  }
  .light {
    color: #ffd23f;
  }
  .loop {
    color: #ffa65c;
    font-weight: 700;
  }
  .magic {
    color: #b89bff;
    font-weight: 700;
  }
  .rule {
    color: #4fd1c5;
    font-weight: 700;
  }
  .num {
    color: #ffa65c;
  }
  .pad {
    color: #ff8fa3;
  }
  .comment {
    color: #7a80b0;
    font-style: italic;
  }
</style>
