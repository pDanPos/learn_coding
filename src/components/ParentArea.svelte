<script lang="ts">
  import { P } from '../lib/phrases';
  import { describeVoice, generatedVoices, hasGeneratedVoices, speak } from '../lib/speech';
  import { app, deleteProfile, save, type Voice } from '../lib/store.svelte';
  import Avatar from './Avatar.svelte';

  let { onclose }: { onclose: () => void } = $props();
  let confirmDelete: string | null = $state(null);
  let confirmReset: string | null = $state(null);

  const names = { fox: 'Fuchs', owl: 'Eule', bear: 'Bär', cat: 'Katze' } as const;

  // Sind fertige Sprachdateien vorhanden, sprechen diese; sonst die Stimme des Geräts
  let generated = $state(false);
  hasGeneratedVoices().then((v) => (generated = v));
  let tick = $state(0);

  function setVoice(id: string, v: Voice) {
    const p = app.profiles.find((x) => x.id === id);
    if (!p) return;
    p.voice = v;
    p.voiceName = undefined;
    save();
    tick++;
    speak(P.voiceTest, p);
  }

  function voiceInfo(v: Voice, _tick: number, gen: boolean) {
    if (gen && generatedVoices[v]) return `Es spricht: ${v === 'female' ? 'Kerstin' : 'Thorsten'} (erzeugte Sprachdateien)`;
    return `Es spricht: ${describeVoice(v)} (Sprachausgabe des iPads)`;
  }

  function reset(id: string) {
    const p = app.profiles.find((x) => x.id === id);
    if (p) {
      p.stars = {};
      save();
    }
    confirmReset = null;
  }
</script>

<div class="overlay" role="dialog" aria-label="Elternbereich">
  <div class="sheet">
    <header>
      <h1>Elternbereich</h1>
      <button class="close" onclick={onclose}>Schließen</button>
    </header>

    {#if app.profiles.length === 0}
      <p class="muted">Noch keine Profile angelegt. Beim ersten Start tippt das Kind einfach auf sein Tier. Weitere Kinder kommen später über das Plus auf dem Startbildschirm dazu.</p>
    {/if}

    {#each app.profiles as p (p.id)}
      <section class="profile">
        <svg viewBox="-50 -50 100 100" class="av"><Avatar avatar={p.avatar} /></svg>
        <div class="info">
          <h2>{names[p.avatar]}</h2>
          <p class="muted">{Object.values(p.stars).reduce((a, b) => a + b, 0)} Sterne · Figur: {p.figure.kind === 'funki' ? 'Funki' : 'eigene Figur'}</p>
          <div class="voice">
            <span>Stimme</span>
            <div class="seg">
              <button class:on={p.voice === 'female'} onclick={() => setVoice(p.id, 'female')}>Weiblich</button>
              <button class:on={p.voice === 'male'} onclick={() => setVoice(p.id, 'male')}>Männlich</button>
            </div>
            <button onclick={() => speak(P.voiceTest, p)}>Anhören</button>
          </div>
          <p class="muted small">{voiceInfo(p.voice, tick, generated)}</p>
        </div>
        <div class="danger">
          {#if confirmReset === p.id}
            <button class="warn" onclick={() => reset(p.id)}>Ja, Sterne löschen</button>
            <button onclick={() => (confirmReset = null)}>Abbrechen</button>
          {:else}
            <button onclick={() => (confirmReset = p.id)}>Fortschritt zurücksetzen</button>
          {/if}
          {#if confirmDelete === p.id}
            <button class="warn" onclick={() => deleteProfile(p.id)}>Ja, Profil löschen</button>
            <button onclick={() => (confirmDelete = null)}>Abbrechen</button>
          {:else}
            <button onclick={() => (confirmDelete = p.id)}>Profil löschen</button>
          {/if}
        </div>
      </section>
    {/each}

    <section class="help">
      <h2>Tipps</h2>
      <ul>
        <li><b>Als App installieren:</b> In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Danach startet das Spiel im Vollbild und funktioniert auch ohne Internet.</li>
        <li><b>Kein Ton?</b> Lautstärke prüfen und den Stummschalter bzw. den Stumm-Modus im Kontrollzentrum ausschalten. Ansagen starten erst nach dem ersten Tippen.</li>
        <li>Alle Daten bleiben auf diesem Gerät. Es gibt keine Konten und keine Werbung.</li>
      </ul>
    </section>
  </div>
</div>

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(12, 15, 38, 0.8);
    z-index: 20;
    display: grid;
    place-items: center;
    padding: 16px;
    user-select: text;
    -webkit-user-select: text;
  }
  .sheet {
    width: min(860px, 100%);
    max-height: 100%;
    overflow-y: auto;
    background: #f5f6fb;
    color: #1d2147;
    border-radius: 24px;
    padding: 24px 28px;
    font-size: 17px;
    line-height: 1.5;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  h1 {
    font-size: 26px;
    margin: 0;
  }
  h2 {
    font-size: 19px;
    margin: 0;
  }
  .muted {
    color: #5a5f86;
    margin: 2px 0 0;
  }
  .small {
    font-size: 14px;
  }
  button {
    font: inherit;
    font-size: 15px;
    border-radius: 12px;
    border: 1px solid #c9cde8;
    background: #ffffff;
    color: #1d2147;
    padding: 8px 14px;
  }
  .close {
    background: #2c3577;
    color: #ffffff;
    border-color: #2c3577;
  }
  .profile {
    display: grid;
    grid-template-columns: 64px 1fr auto;
    gap: 16px;
    align-items: start;
    padding: 16px 0;
    border-top: 1px solid #dfe2f0;
  }
  .av {
    width: 64px;
    height: 64px;
  }
  .voice {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 8px;
  }
  .seg {
    display: inline-flex;
  }
  .seg button:first-child {
    border-radius: 12px 0 0 12px;
  }
  .seg button:last-child {
    border-radius: 0 12px 12px 0;
    border-left: 0;
  }
  .seg button.on {
    background: #ffd23f;
    border-color: #e0a000;
    font-weight: 700;
  }
  .danger {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .warn {
    background: #ffe1e1;
    border-color: #e08a8a;
  }
  .help {
    border-top: 1px solid #dfe2f0;
    padding-top: 16px;
  }
  .help ul {
    padding-left: 20px;
    margin: 8px 0 0;
  }
  .help li {
    margin-bottom: 6px;
  }
  @media (max-width: 700px) {
    .profile {
      grid-template-columns: 48px 1fr;
    }
    .danger {
      grid-column: 1 / -1;
      flex-direction: row;
      flex-wrap: wrap;
    }
  }
</style>
