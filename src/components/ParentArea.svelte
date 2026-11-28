<script lang="ts">
  import { describeVoice, germanVoices, guessGender, speak, voiceLabel } from '../lib/speech';
  import { app, deleteProfile, save, type Voice } from '../lib/store.svelte';
  import Avatar from './Avatar.svelte';

  let { onclose }: { onclose: () => void } = $props();
  let confirmDelete: string | null = $state(null);
  let confirmReset: string | null = $state(null);

  const names = { fox: 'Fuchs', owl: 'Eule', bear: 'Bär', cat: 'Katze' } as const;

  // Liste der deutschen iPad-Stimmen (iOS liefert sie manchmal erst nach kurzer Zeit)
  // id = voiceURI, weil mehrere Stimmen denselben Namen haben können
  let voiceNames: { id: string; name: string; gender: Voice | null }[] = $state([]);
  function loadVoices() {
    const seen = new Set<string>();
    const list: typeof voiceNames = [];
    for (const v of germanVoices()) {
      const id = v.voiceURI || v.name;
      if (seen.has(id)) continue;
      seen.add(id);
      list.push({ id, name: voiceLabel(v), gender: guessGender(v) });
    }
    voiceNames = list;
  }
  loadVoices();
  setTimeout(loadVoices, 500);
  setTimeout(loadVoices, 1500);

  // Kleiner Zähler, damit die Anzeige der gewählten Stimme neu berechnet wird
  let tick = $state(0);

  function setVoice(id: string, v: Voice) {
    const p = app.profiles.find((x) => x.id === id);
    if (!p) return;
    p.voice = v;
    p.voiceName = undefined;
    save();
    tick++;
    speak('Hallo, so klinge ich.', p);
  }

  function setVoiceName(id: string, name: string) {
    const p = app.profiles.find((x) => x.id === id);
    if (!p) return;
    p.voiceName = name || undefined;
    const g = voiceNames.find((v) => v.id === name)?.gender;
    if (g) p.voice = g;
    save();
    tick++;
    speak('Hallo, so klinge ich.', p);
  }

  const label = (v: { name: string; gender: Voice | null }) =>
    v.name + (v.gender === 'female' ? ' (weiblich)' : v.gender === 'male' ? ' (männlich)' : '');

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
      <p class="muted">Noch keine Profile angelegt. Die Kinder legen ihr Profil über das Plus auf dem Startbildschirm an.</p>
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
          </div>
          <div class="voice">
            <label for="voice-{p.id}">Bestimmte Stimme</label>
            <select id="voice-{p.id}" value={p.voiceName ?? ''} onchange={(e) => setVoiceName(p.id, e.currentTarget.value)}>
              <option value="">Automatisch</option>
              {#each voiceNames as v (v.id)}
                <option value={v.id}>{label(v)}</option>
              {/each}
            </select>
            <button onclick={() => speak('Hallo, so klinge ich.', p)}>Anhören</button>
          </div>
          {#key tick}
            <p class="muted small">Es spricht: {describeVoice(p)}</p>
          {/key}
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
        <li><b>Schönere Stimmen:</b> Auf dem iPad unter Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch eine „Premium“- oder „Erweitert“-Stimme laden (z.B. Anna oder Markus). Das Spiel nimmt automatisch die beste vorhandene.</li>
        <li><b>Neue Stimme geladen, aber nicht in der Liste?</b> Das Spiel ganz schließen (vom unteren Rand nach oben wischen und Funki wegschieben) und neu starten. Das iPad merkt sich die Stimmenliste sonst bis zum Neustart. <button onclick={loadVoices}>Liste neu laden</button></li>
        <li><b>Kein Ton?</b> Stummschalter und Lautstärke prüfen. Ansagen starten erst nach dem ersten Tippen.</li>
        <li>Alle Daten bleiben auf diesem iPad. Es gibt keine Konten und keine Werbung.</li>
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
  select {
    font: inherit;
    font-size: 15px;
    padding: 8px 10px;
    border-radius: 12px;
    border: 1px solid #c9cde8;
    background: #ffffff;
    color: #1d2147;
    max-width: 100%;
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
