<script lang="ts">
  import { pyLineParts } from '../engine/python';
  import type { PyLine } from '../engine/types';
  import Icon from './Icon.svelte';

  // Code-Editor der Schreibstube: Zeilen aus Wortkarten, mit Einrück-Pfeil vor jeder Zeile
  let {
    lines,
    slots,
    selected = -1,
    active = [],
    error = -1,
    glowIndent = -1,
    glowCount = -1,
    disabled = false,
    onselect,
    onremove,
    onindent,
    oncount,
  }: {
    lines: PyLine[];
    slots: number;
    selected?: number;
    active?: number[];
    error?: number;
    glowIndent?: number;
    glowCount?: number;
    disabled?: boolean;
    onselect: (n: number) => void;
    onremove: (n: number) => void;
    onindent: (n: number) => void;
    oncount: (n: number) => void;
  } = $props();
</script>

<div class="editor" aria-label="Code">
  {#each lines as l, n (n)}
    {@const code = pyLineParts(l)}
    <div class="row" class:on={active.includes(n)} class:err={n === error} class:sel={n === selected}>
      <span class="num">{n + 1}</span>
      <button class="indent" class:glow={n === glowIndent} onclick={() => onindent(n)} {disabled} aria-label="Zeile {n + 1} einrücken">
        <svg viewBox="-20 -20 40 40" aria-hidden="true">
          {#if l.indent}
            <path d="M10 -8 L-4 -8 L-4 -14 L-16 0 L-4 14 L-4 8 L10 8 Z" fill="currentColor" />
          {:else}
            <path d="M-10 -8 L4 -8 L4 -14 L16 0 L4 14 L4 8 L-10 8 Z" fill="currentColor" />
          {/if}
        </svg>
      </button>
      <button class="code" style="padding-left:{0.2 + l.indent * 1.5}em" onclick={() => onselect(n)} {disabled} aria-label="Zeile {n + 1}">
        {#each code.parts as p, k}
          {#if l.cmd === 'for' && p.tone === 'num'}
            <span class="count" class:glow={n === glowCount} role="button" tabindex="-1" aria-label="Wie oft" onclick={(e) => { e.stopPropagation(); if (!disabled) oncount(n); }} onkeydown={() => {}}>{p.text}</span>
          {:else}
            <span class={p.tone}>{p.text}</span>
          {/if}
        {/each}
      </button>
      {#if n === selected && !disabled}
        <button class="remove" onclick={() => onremove(n)} aria-label="Zeile entfernen"><Icon name="plus" /></button>
      {/if}
    </div>
  {/each}
  {#each { length: Math.max(0, slots - lines.length) } as _, k}
    <div class="row empty"><span class="num">{lines.length + k + 1}</span><span class="slot"></span></div>
  {/each}
</div>

<style>
  .editor {
    height: 100%;
    overflow-y: auto;
    padding: 10px 8px;
    border-radius: 18px;
    background: #0e1230;
    border: 3px solid #3a4178;
    font-family: ui-monospace, 'SF Mono', Menlo, monospace;
    font-size: clamp(15px, 1.65vw, 22px);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    border-radius: 10px;
    padding: 2px 4px;
    min-height: 52px;
  }
  .row.on {
    background: rgba(255, 226, 122, 0.25);
    box-shadow: inset 4px 0 0 #ffe27a;
  }
  .row.err {
    background: rgba(255, 107, 107, 0.3);
    box-shadow: inset 4px 0 0 #ff6b6b;
  }
  .row.sel {
    box-shadow: inset 0 0 0 3px #ffffff;
  }
  .row.err.sel {
    box-shadow: inset 0 0 0 3px #ff6b6b;
  }
  .num {
    width: 1.4em;
    text-align: right;
    color: #5a6094;
    font-size: 0.8em;
    flex: none;
  }
  .indent {
    width: 40px;
    height: 40px;
    flex: none;
    padding: 6px;
    border-radius: 10px;
    border: 0;
    background: rgba(255, 255, 255, 0.1);
    color: #c9cde8;
  }
  .indent svg {
    width: 100%;
    display: block;
  }
  .code {
    flex: 1;
    min-width: 0;
    text-align: left;
    border: 0;
    background: none;
    color: #e8ecff;
    font: inherit;
    padding: 8px 4px;
    white-space: pre;
    overflow: hidden;
  }
  .count {
    display: inline-block;
    min-width: 1.6em;
    text-align: center;
    padding: 2px 6px;
    margin: 0 2px;
    border-radius: 8px;
    background: #ff9a3c;
    color: #1d2147;
    font-weight: 700;
  }
  .remove {
    width: 40px;
    height: 40px;
    flex: none;
    border-radius: 50%;
    border: 3px solid #ffffff;
    background: #ff6b6b;
    padding: 6px;
    color: #ffffff;
    transform: rotate(45deg);
  }
  .slot {
    flex: 1;
    height: 40px;
    margin-left: 50px;
    border: 2px dashed rgba(255, 255, 255, 0.25);
    border-radius: 10px;
  }
  .glow {
    animation: glow 0.9s ease-in-out infinite;
  }
  @keyframes glow {
    50% {
      box-shadow: 0 0 0 4px #ffe27a, 0 0 22px 6px rgba(255, 226, 122, 0.8);
    }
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
  .num-tone,
  .comment {
    color: #7a80b0;
  }
</style>
