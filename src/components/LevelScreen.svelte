<script lang="ts">
  import { onDestroy } from 'svelte';
  import { parseLevel, run, slotsUsed, type StepEvent } from '../engine/interpreter';
  import { rulesPath, runRules, solveRules } from '../engine/rules';
  import { pathOf, solve } from '../engine/solver';
  import { autoIndent, planPath, tipCode, tipDirect, tipPlan, tipRules, type Tip } from '../engine/tips';
  import { isLoop, LOOP_BODY_MAX, LOOP_MAX, LOOP_MIN, MAGIC_MAX, PADS, type Block, type Card, type Command, type Dir, type LevelDef, type Loop, type Pos, type PyLine, type Ref, type Rule } from '../engine/types';
  import { P } from '../lib/phrases';
  import { sfx } from '../lib/sound';
  import { speak } from '../lib/speech';
  import { save, type Profile } from '../lib/store.svelte';
  import Board from './Board.svelte';
  import CardIcon from './CardIcon.svelte';
  import Caterpillar from './Caterpillar.svelte';
  import Character from './Character.svelte';
  import Icon from './Icon.svelte';
  import MagicBox from './MagicBox.svelte';
  import RuleList from './RuleList.svelte';
  import CodePanel from './CodePanel.svelte';
  import CodeEditor from './CodeEditor.svelte';
  import WordCard from './WordCard.svelte';
  import { parsePy, pyLineParts, rulesToPython, toPython, type CodeLine } from '../engine/python';

  let {
    def,
    profile,
    hasNext,
    onhome,
    onnext,
  }: { def: LevelDef; profile: Profile; hasNext: boolean; onhome: () => void; onnext: () => void } = $props();

  // Das Level wechselt nicht, solange dieser Bildschirm offen ist (App nutzt {#key}).
  // svelte-ignore state_referenced_locally
  const level = parseLevel(def);
  // svelte-ignore state_referenced_locally
  const direct = def.mode === 'direct';
  const copy = (prog: Block[]): Block[] => prog.map((b) => (isLoop(b) ? { repeat: b.repeat, body: [...b.body] } : b));
  // svelte-ignore state_referenced_locally
  let program: Block[] = $state(copy(def.prefilled ?? []));
  // Zauberkiste (Kristallhöhle): eigener Befehl, den die lila Zauberkarte ausführt
  // svelte-ignore state_referenced_locally
  const hasMagic = def.palette.includes('magic');
  // svelte-ignore state_referenced_locally
  let magic: Command[] = $state([...(def.prefilledMagic ?? [])]);
  let boxOpen = $state(false);
  // Seerosenfluss: Funki fliegt von allein, die Kinder legen Wenn-dann-Regeln
  // svelte-ignore state_referenced_locally
  const rulesMode = def.mode === 'rules';
  // svelte-ignore state_referenced_locally
  const initialRules = (): Rule[] => (def.rules ?? []).map((r) => ({ ...r }));
  let rules: Rule[] = $state(initialRules());
  // svelte-ignore state_referenced_locally
  const fixedColors = (def.rules ?? []).map((r) => r.when !== null);
  const padsHere = PADS.filter((p) => level.tiles.some((row) => row.includes(p)));
  let ruleSel = $state(-1);
  // svelte-ignore state_referenced_locally
  let heading: Dir | null = $state(rulesMode ? (def.heading ?? 'right') : null);
  // Schreibstube: Python-Zeilen aus Wortkarten
  // svelte-ignore state_referenced_locally
  const codeMode = def.mode === 'code';
  // svelte-ignore state_referenced_locally
  let lines: PyLine[] = $state((def.prefilledCode ?? []).map((l) => ({ ...l })));
  let lineSel = $state(-1);
  let errLine = $state(-1);
  let tipIndentLine = $state(-1);
  let tipCountLine = $state(-1);
  let parsed = $derived(parsePy(lines));
  let activeLines = $derived.by(() => {
    if (!codeMode || !active || active.i < 0) return [];
    const out = [parsed.lineOf(active)];
    if (active.j !== undefined) out.push(parsed.lineOf({ i: active.i }));
    return out;
  });
  let boxSel = $state(-1);
  /** Ausgewähltes Raupenteil; eine ausgewählte Wiederhole-Karte ({ i }) nimmt neue Karten auf */
  let selected: Ref | null = $state(null);
  let running = $state(false);
  let active: Ref | null = $state(null);
  let errorRef: Ref | null = $state(null);
  let pos: Pos = $state({ ...level.start });
  let lit: boolean[] = $state(level.lanterns.map(() => false));
  let bumping = $state(false);
  let fizzling = $state(false);
  let celebrate = $state(false);
  // Beim Käfer-Level zählt der erste Probelauf nicht als Versuch
  // svelte-ignore state_referenced_locally
  let failures = $state(def.prefilled || def.prefilledCode || def.rules?.some((r) => r.then) ? -1 : 0);
  let hint: Pos[] | null = $state(null);
  let wonStars = $state(0);
  // Tipp-Knopf: leuchtende Karte / Seerose / Start-Knopf; wer einen Tipp nimmt, bekommt höchstens 2 Sterne
  let tipCard: Card | null = $state(null);
  let tipPad = $state(-1);
  let tipGo = $state(false);
  let tipsUsed = $state(false);
  let cancelled = false;
  onDestroy(() => (cancelled = true));

  let best = $derived(profile.stars[def.id] ?? 0);
  // Code-Brille
  let codeOn = $derived(!!profile.code);
  let code = $derived(rulesMode ? rulesToPython(rules, def.heading ?? 'right') : toPython(program, magic, hasMagic));

  function toggleCode() {
    sfx.tap();
    profile.code = !profile.code;
    save();
    if (profile.code) say(P.codeOn);
  }

  function explain(l: CodeLine) {
    sfx.tap();
    if (l.say) say(l.say);
  }
  let used = $derived(slotsUsed(program));

  const say = (t: string) => speak(t, profile);
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  function resetBoard() {
    pos = { ...level.start };
    lit = level.lanterns.map(() => false);
    errorRef = null;
    if (rulesMode) heading = def.heading ?? 'right';
    errLine = -1;
  }

  /* ---------- Schreibstube ---------- */
  function tapWord(card: Card) {
    if (card === 'magic') return;
    resetBoard();
    const cmd: PyLine['cmd'] = card === 'loop' ? 'for' : card;
    if (lineSel >= 0) {
      const l = lines[lineSel];
      l.cmd = cmd;
      if (cmd === 'for') {
        l.indent = 0;
        l.repeat = l.repeat ?? 2;
      }
      lineSel = -1;
      return;
    }
    if (lines.length >= def.slots) return say(P.linesFull);
    lines.push({ cmd, indent: autoIndent(lines, cmd), repeat: cmd === 'for' ? 2 : undefined });
  }

  function selectLine(n: number) {
    if (running) return;
    sfx.tap();
    clearTip();
    lineSel = lineSel === n ? -1 : n;
    if (lineSel >= 0) say(pyLineParts(lines[n]).say);
  }

  function removeLine(n: number) {
    if (running) return;
    sfx.tap();
    lines.splice(n, 1);
    lineSel = -1;
    resetBoard();
  }

  function indentLine(n: number) {
    if (running) return;
    sfx.tap();
    clearTip();
    lines[n].indent = lines[n].indent ? 0 : 1;
    resetBoard();
  }

  function countLine(n: number) {
    if (running) return;
    sfx.tap();
    clearTip();
    const l = lines[n];
    l.repeat = (l.repeat ?? 2) >= LOOP_MAX ? LOOP_MIN : (l.repeat ?? 2) + 1;
    resetBoard();
  }

  async function playCode() {
    lineSel = -1;
    if (lines.length === 0) return say(P.codeEmpty);
    resetBoard();
    if (parsed.error) {
      sfx.bump();
      errLine = parsed.error.line;
      return say(parsed.error.kind === 'indent' ? P.pyIndent : parsed.error.kind === 'emptyFor' ? P.pyEmptyFor : P.pyForInFor);
    }
    running = true;
    const result = run(level, parsed.program);
    await sleep(250);
    for (const ev of result.events) {
      if (cancelled) return;
      await animate(ev);
    }
    if (cancelled) return;
    active = null;
    if (result.outcome === 'success') {
      await win();
      running = false;
      return;
    }
    failures++;
    if (result.outcome === 'bump') {
      errLine = result.errorRef ? parsed.lineOf(result.errorRef) : -1;
      say(P.pyBump);
    } else {
      say(P.pyDark);
    }
    if (failures >= 2 && !hint) {
      hint = planPath(level);
      await sleep(3800);
      if (!cancelled) say(P.hint);
    }
    running = false;
  }

  /** Seerosenfluss: Pfeil in die ausgewählte oder die erste leere Regel legen */
  function tapRuleCard(card: Card) {
    if (card !== 'up' && card !== 'down' && card !== 'left' && card !== 'right') return;
    resetBoard();
    let i = ruleSel >= 0 ? ruleSel : rules.findIndex((r) => !r.then);
    if (i < 0) return say(P.rulesFull);
    rules[i].then = card;
    ruleSel = -1;
  }

  function tapPad(i: number) {
    if (running || fixedColors[i]) return;
    sfx.tap();
    clearTip();
    resetBoard();
    const cur = rules[i].when;
    const k = cur ? padsHere.indexOf(cur) : -1;
    rules[i].when = padsHere[(k + 1) % padsHere.length];
  }

  function selectRule(i: number) {
    if (running) return;
    sfx.tap();
    ruleSel = ruleSel === i ? -1 : i;
  }

  /** Ist gerade eine Wiederhole-Karte geöffnet (nimmt Karten auf)? */
  function openLoop(): number {
    if (selected && selected.j === undefined && isLoop(program[selected.i])) return selected.i;
    return -1;
  }

  function clearTip() {
    tipCard = null;
    tipPad = -1;
    tipGo = false;
    tipIndentLine = -1;
    tipCountLine = -1;
  }

  function showTip() {
    if (running) return;
    sfx.tap();
    clearTip();
    tipsUsed = true;
    let t: Tip | null;
    if (direct) {
      t = tipDirect(level, pos, lit.flatMap((l, i) => (l ? [i] : [])));
    } else if (codeMode) {
      resetBoard();
      t = tipCode(level, lines);
      hint = planPath(level);
    } else if (rulesMode) {
      resetBoard();
      t = tipRules(level, rules);
      const sol = solveRules(level);
      if (sol) hint = rulesPath(level, sol);
    } else {
      resetBoard();
      t = tipPlan(level, program, magic);
      hint = planPath(level);
    }
    if (!t) return say(P.tipNone);
    boxSel = -1;
    ruleSel = -1;
    lineSel = -1;
    if (!direct) selected = null;
    if (t.kind === 'start') {
      tipGo = true;
      say(direct ? P.tipNone : P.tipStart);
    } else if (t.kind === 'next') {
      tipCard = t.card;
      boxOpen = t.into === 'box';
      if (t.into === 'loop') selected = { i: t.at! };
      if (t.into === 'rule') ruleSel = t.at!;
      say(t.into === 'box' ? P.tipBox : t.into === 'loop' ? P.tipLoop : P.tipNext);
    } else if (t.kind === 'wrong') {
      errorRef = t.ref;
      tipCard = t.card ?? null;
      if (t.into === 'box') {
        boxOpen = true;
        boxSel = t.ref.m!;
        say(t.card ? P.tipBoxWrong : P.tipRemove);
      } else if (t.into === 'rule') {
        ruleSel = t.ref.i;
        say(P.tipRuleWrong);
      } else if (codeMode) {
        errLine = t.ref.i;
        lineSel = t.ref.i;
        say(t.card ? P.tipWrong : P.tipRemove);
      } else {
        boxOpen = false;
        selected = t.ref;
        say(t.card ? P.tipWrong : P.tipRemove);
      }
    } else if (t.kind === 'indent') {
      tipIndentLine = t.i;
      say(P.tipIndent);
    } else if (t.kind === 'count') {
      if (codeMode) tipCountLine = t.i;
      else errorRef = { i: t.i };
      say(P.tipCount);
    } else {
      tipPad = t.i;
      say(P.tipPad);
    }
  }

  function tapCard(card: Card) {
    if (running) return;
    sfx.tap();
    clearTip();
    if (direct) {
      if (card !== 'loop' && card !== 'magic') void stepDirect(card);
      return;
    }
    if (rulesMode) return tapRuleCard(card);
    if (codeMode) return tapWord(card);
    resetBoard();

    if (boxOpen) {
      if (card === 'loop' || card === 'magic') return say(P.noMagicInBox);
      if (boxSel >= 0) {
        magic[boxSel] = card;
        boxSel = -1;
      } else if (magic.length < MAGIC_MAX) {
        magic.push(card);
      } else {
        say(P.boxFull);
      }
      return;
    }

    const loopIdx = openLoop();

    if (card === 'loop') {
      if (loopIdx >= 0 || (selected && selected.j !== undefined)) {
        say(P.noLoopInLoop);
        return;
      }
      if (selected) {
        // einfache Karte durch Wiederhole-Karte ersetzen
        program[selected.i] = { repeat: LOOP_MIN, body: [] };
        selected = { i: selected.i };
        say(P.loopAdded);
        return;
      }
      if (used >= def.slots) return say(P.full);
      program.push({ repeat: LOOP_MIN, body: [] });
      selected = { i: program.length - 1 };
      say(P.loopAdded);
      return;
    }

    if (loopIdx >= 0) {
      const loop = program[loopIdx] as Loop;
      if (loop.body.length >= LOOP_BODY_MAX) return say(P.loopFull);
      if (used >= def.slots) return say(P.full);
      loop.body.push(card);
      return;
    }
    if (selected) {
      const b = program[selected.i];
      if (selected.j !== undefined && isLoop(b)) b.body[selected.j] = card;
      else program[selected.i] = card;
      selected = null;
      return;
    }
    if (used >= def.slots) return say(P.full);
    program.push(card);
  }

  function toggleBox() {
    if (running) return;
    sfx.tap();
    boxOpen = !boxOpen;
    boxSel = -1;
    selected = null;
    if (boxOpen) say(P.boxOpen);
  }

  function selectBox(m: number) {
    if (running) return;
    sfx.tap();
    boxOpen = true;
    selected = null;
    boxSel = boxSel === m ? -1 : m;
  }

  function removeBox(m: number) {
    if (running) return;
    sfx.tap();
    magic.splice(m, 1);
    boxSel = -1;
    resetBoard();
  }

  function selectSeg(r: Ref) {
    if (running || direct) return;
    sfx.tap();
    boxOpen = false;
    boxSel = -1;
    const same = selected && selected.i === r.i && selected.j === r.j;
    selected = same ? null : r;
  }

  function removeSeg(r: Ref) {
    if (running) return;
    sfx.tap();
    const b = program[r.i];
    if (r.j !== undefined && isLoop(b)) b.body.splice(r.j, 1);
    else program.splice(r.i, 1);
    selected = r.j !== undefined ? { i: r.i } : null;
    resetBoard();
  }

  function cycleCount(i: number) {
    if (running) return;
    const b = program[i];
    if (!isLoop(b)) return;
    sfx.tap();
    b.repeat = b.repeat >= LOOP_MAX ? LOOP_MIN : b.repeat + 1;
    resetBoard();
  }

  async function animate(ev: StepEvent) {
    active = ev.ref;
    await sleep(120);
    if (ev.kind === 'move') {
      pos = ev.to;
      sfx.move();
      await sleep(450);
    } else if (ev.kind === 'light') {
      lit[ev.lantern] = true;
      sfx.light();
      await sleep(550);
    } else if (ev.kind === 'turn') {
      heading = ev.dir;
      sfx.tap();
      await sleep(380);
    } else if (ev.kind === 'fizzle') {
      fizzling = true;
      sfx.fizzle();
      await sleep(450);
      fizzling = false;
    } else {
      bumping = true;
      sfx.bump();
      await sleep(600);
      bumping = false;
    }
  }

  async function win() {
    celebrate = true;
    sfx.win();
    const attempts = Math.max(0, failures);
    wonStars = direct || attempts === 0 ? 3 : attempts === 1 ? 2 : 1;
    if (tipsUsed) wonStars = Math.min(wonStars, 2);
    if (wonStars > best) {
      profile.stars[def.id] = wonStars;
      save();
    }
    say(P.win[Math.floor(Math.random() * P.win.length)]);
    await sleep(900);
  }

  /** Welt 0: Karte sofort ausführen und in der Raupe festhalten */
  async function stepDirect(card: Command) {
    sfx.unlock();
    clearTip();
    running = true;
    const litNow = lit.flatMap((l, i) => (l ? [i] : []));
    const res = run(level, [card], { from: { pos, lit: litNow } });
    const ev = res.events[0];
    if (ev.kind !== 'bump' && program.length < def.slots) program.push(card);
    await animate({ ...ev, ref: { i: program.length - 1 } });
    if (cancelled) return;
    active = null;
    if (ev.kind === 'bump') say(P.bumpDirect);
    if (res.outcome === 'success') await win();
    running = false;
  }

  function restartDirect() {
    if (running) return;
    sfx.tap();
    program = [];
    resetBoard();
  }

  async function playRules() {
    ruleSel = -1;
    if (rules.some((r) => r.then && !r.when)) return say(P.ruleNoColor);
    if (rules.every((r) => !r.then)) return say(P.rulesEmpty);
    resetBoard();
    running = true;
    const result = runRules(level, rules);
    await sleep(250);
    for (const ev of result.events) {
      if (cancelled) return;
      await animate(ev);
      if (ev.kind === 'move') active = null;
    }
    if (cancelled) return;
    active = null;
    if (result.outcome === 'success') {
      await win();
      running = false;
      return;
    }
    failures++;
    if (result.outcome === 'bump') {
      errorRef = result.errorRef ?? null;
      say(errorRef ? P.ruleBump : P.ruleBumpStart);
    } else {
      say(P.ruleLoop);
    }
    if (failures >= 2 && !hint) {
      const sol = solveRules(level);
      if (sol) {
        hint = rulesPath(level, sol);
        await sleep(3800);
        if (!cancelled) say(P.hint);
      }
    }
    running = false;
  }

  async function play() {
    if (running) return;
    sfx.unlock();
    clearTip();
    if (rulesMode) return playRules();
    if (codeMode) return playCode();
    selected = null;
    if (program.length === 0) return say(P.empty);
    if (program.some((b) => isLoop(b) && b.body.length === 0)) return say(P.loopEmpty);
    const usesMagic = program.some((b) => b === 'magic' || (isLoop(b) && b.body.includes('magic')));
    if (usesMagic && magic.length === 0) return say(P.boxEmpty);
    boxOpen = false;
    boxSel = -1;
    resetBoard();
    running = true;
    const result = run(level, program, { magic });
    await sleep(250);
    for (const ev of result.events) {
      if (cancelled) return;
      await animate(ev);
    }
    if (cancelled) return;
    active = null;

    if (result.outcome === 'success') {
      await win();
      running = false;
      return;
    }

    failures++;
    if (result.outcome === 'bump') {
      errorRef = result.errorRef ?? null;
      say(P.bump);
    } else if (lit.some((l) => !l) && lit.some((l) => l)) {
      say(P.oneDark);
    } else {
      say(P.stillDark);
    }
    if (failures >= 2 && !hint) {
      const sol = solve(level, 40);
      if (sol) {
        hint = pathOf(level, sol);
        await sleep(3800);
        if (!cancelled) say(P.hint);
      }
    }
    running = false;
  }

  function retry() {
    celebrate = false;
    wonStars = 0;
    failures = 0;
    tipsUsed = false;
    clearTip();
    hint = null;
    program = [];
    selected = null;
    magic = [];
    rules = initialRules().map((r, i) => (fixedColors[i] ? { when: r.when, then: null } : { when: null, then: null }));
    ruleSel = -1;
    lines = [];
    lineSel = -1;
    boxOpen = false;
    boxSel = -1;
    resetBoard();
    say(def.intro);
  }
</script>

<div class="screen" class:code={codeOn && !codeMode} class:writer={codeMode}>
  <header class="top">
    <button class="round" onclick={onhome} aria-label="Zur Karte"><Icon name="home" /></button>
    <div class="stars" aria-label="{best} von 3 Sternen">
      {#each [0, 1, 2] as i}
        <svg viewBox="-20 -20 40 40"><path d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill={i < best ? '#ffd23f' : '#3a4178'} stroke={i < best ? '#e0a000' : '#6b72aa'} stroke-width="2" stroke-linejoin="round" /></svg>
      {/each}
    </div>
    <div class="tools">
      {#if !codeMode}<button class="round glasses" class:on={codeOn} onclick={toggleCode} aria-label="Code-Brille"><Icon name="glasses" /></button>{/if}
      <button class="round tip" onclick={showTip} disabled={running} aria-label="Tipp"><Icon name="bulb" /></button>
      <button class="round" onclick={() => say(def.intro)} aria-label="Aufgabe anhören"><Icon name="speaker" /></button>
    </div>
  </header>

  <aside class="palette" class:two={def.palette.length > 5 && !codeMode} class:words={codeMode} aria-label="Kartenvorrat">
    {#each def.palette as cmd}
      <button class="pcard" class:glow={tipCard === cmd} onclick={() => tapCard(cmd)} disabled={running} aria-label={cmd}>
        {#if codeMode}<WordCard {cmd} />{:else}<CardIcon {cmd} />{/if}
      </button>
    {/each}
  </aside>

  <main class="field">
    <Board {level} theme={def.id.split('-')[0]} figure={profile.figure} {pos} {lit} {bumping} {fizzling} {celebrate} {hint} {heading} />
  </main>
  {#if codeMode}
    <aside class="codecol editorcol">
      <CodeEditor
        {lines}
        slots={def.slots}
        selected={lineSel}
        active={activeLines}
        error={errLine}
        glowIndent={tipIndentLine}
        glowCount={tipCountLine}
        disabled={running}
        onselect={selectLine}
        onremove={removeLine}
        onindent={indentLine}
        oncount={countLine}
      />
    </aside>
  {:else if codeOn}
    <aside class="codecol">
      {#if code.length}
        <CodePanel lines={code} {active} error={errorRef} {rulesMode} onexplain={explain} />
      {:else}
        <CodePanel lines={[{ indent: 0, parts: [{ text: '# noch leer', tone: 'comment' }], say: P.codeEmpty }]} onexplain={explain} />
      {/if}
    </aside>
  {/if}

  <footer class="bottom">
    {#if hasMagic}
      <MagicBox
        {magic}
        open={boxOpen}
        selected={boxSel}
        active={active?.m ?? -1}
        error={errorRef?.m ?? -1}
        disabled={running}
        ontoggle={toggleBox}
        onselect={selectBox}
        onremove={removeBox}
      />
    {/if}
    <div class="row">
    {#if codeMode}
      <span></span>
    {:else if rulesMode}
      <RuleList
        {rules}
        fixed={fixedColors}
        selected={ruleSel}
        active={active?.i ?? -1}
        error={errorRef?.i ?? -1}
        disabled={running}
        glowPad={tipPad}
        onpad={tapPad}
        onselect={selectRule}
      />
    {:else}
    <Caterpillar
      {program}
      slots={direct ? program.length : def.slots}
      {used}
      {active}
      error={errorRef}
      {selected}
      disabled={running}
      onselect={selectSeg}
      onremove={removeSeg}
      oncount={cycleCount}
    />
    {/if}
    {#if direct}
      <button class="round big" onclick={restartDirect} disabled={running} aria-label="Von vorne">
        <Icon name="retry" />
      </button>
    {:else}
      <button class="go" class:glow={tipGo} onclick={play} disabled={running} aria-label="Start">
        <Icon name="play" />
      </button>
    {/if}
    </div>
  </footer>

  {#if celebrate && !running}
    <div class="win" role="dialog" aria-label="Geschafft">
      <div class="panel">
        <svg class="hero" viewBox="-50 -50 100 100"><Character figure={profile.figure} /></svg>
        <div class="bigstars">
          {#each [0, 1, 2] as i}
            <svg viewBox="-20 -20 40 40" style="animation-delay:{i * 0.25}s" class:on={i < wonStars}><path d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill={i < wonStars ? '#ffd23f' : '#3a4178'} stroke={i < wonStars ? '#e0a000' : '#6b72aa'} stroke-width="2" stroke-linejoin="round" /></svg>
          {/each}
        </div>
        <div class="actions">
          <button class="round big" onclick={retry} aria-label="Nochmal spielen"><Icon name="retry" /></button>
          {#if hasNext}
            <button class="go" onclick={onnext} aria-label="Nächstes Level"><Icon name="next" /></button>
          {:else}
            <button class="go" onclick={onhome} aria-label="Zur Karte"><Icon name="home" /></button>
          {/if}
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .screen {
    --card: clamp(56px, min(9.5vh, 7.5vw), 84px);
    height: 100%;
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 12px 18px;
    padding: var(--top) max(16px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  }
  .top {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .stars {
    display: flex;
    gap: 4px;
  }
  .stars svg {
    width: 38px;
    height: 38px;
  }
  .palette {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
    padding: 14px;
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.08);
  }  /* viele Karten: zwei Spalten, damit nichts in die Raupe ragt */
  .palette.two {
    display: grid;
    grid-template-columns: repeat(2, var(--card));
    align-content: center;
    gap: 10px;
  }

  .pcard {
    width: var(--card);
    height: var(--card);
    padding: 0;
    border: 0;
    background: none;
    transition: transform 0.1s;
  }
  .glow {
    animation: glow 0.9s ease-in-out infinite;
    border-radius: 16px;
  }
  .go.glow {
    border-radius: 50%;
  }
  @keyframes glow {
    50% {
      transform: scale(1.12);
      box-shadow: 0 0 0 5px #ffe27a, 0 0 26px 8px rgba(255, 226, 122, 0.8);
    }
  }
  .tools {
    display: flex;
    gap: 12px;
  }
  .tip {
    color: #ffe27a;
  }
  .glasses.on {
    background: #ffe27a;
    color: #1d2147;
  }
  .screen.code {
    grid-template-columns: auto minmax(0, 1fr) clamp(240px, 30vw, 340px);
  }
  .codecol {
    min-height: 0;
    min-width: 0;
  }
  .screen.writer {
    grid-template-columns: auto minmax(0, 1fr) clamp(280px, 34vw, 400px);
  }
  .screen.writer .editorcol {
    grid-row: 2 / 4;
    grid-column: 3;
  }
  .screen.writer .bottom {
    grid-column: 1 / 3;
  }
  .palette.words .pcard {
    width: calc(var(--card) * 2.3);
  }
  .pcard:active {
    transform: scale(0.9);
  }
  .field {
    position: relative;
    min-width: 0;
    min-height: 0;
  }
  .field > :global(svg) {
    position: absolute;
    inset: 0;
  }
  .bottom {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }
  .win {
    position: fixed;
    inset: 0;
    background: rgba(12, 15, 38, 0.72);
    display: grid;
    place-items: center;
    z-index: 10;
    animation: fade 0.3s ease-out;
  }
  .panel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    padding: 28px 44px;
    border-radius: 32px;
    background: #2c3577;
    border: 4px solid #ffd23f;
  }
  .hero {
    width: 160px;
    height: 160px;
    animation: hop 1s ease-in-out infinite;
  }
  .bigstars {
    display: flex;
    gap: 10px;
  }
  .bigstars svg {
    width: 64px;
    height: 64px;
  }
  .bigstars svg.on {
    animation: pop 0.5s ease-out both;
  }
  .actions {
    display: flex;
    gap: 28px;
    align-items: center;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes hop {
    50% {
      transform: translateY(-12px);
    }
  }
  @keyframes pop {
    from {
      transform: scale(0);
    }
    70% {
      transform: scale(1.3);
    }
  }
</style>
