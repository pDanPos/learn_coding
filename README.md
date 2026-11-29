# Funki und die Welt der Lichter

Ein Lernspiel fürs iPad, mit dem Kinder ab 5 Jahren spielerisch programmieren lernen, ganz ohne Lesen.
Das Glühwürmchen Funki (oder eine selbst gebaute Figur) soll Laternen anzünden. Die Kinder legen Bildkarten
zu einer „Raupe“ zusammen, drücken Start und sehen zu, ob ihr Plan aufgeht.

## Stand: Prototyp

- **Welt 0 „Funki kennenlernen“** mit 3 Leveln: Jede Karte wirkt sofort, die Raupe merkt sich die Schritte.
- **Welt 1 „Blumenwiese“** mit 5 Leveln: Reihenfolge planen, Hindernisse umfliegen, zwei Laternen, ein Fehler-such-Level.
- **Welt 2 „Glühwald“** mit 6 Leveln: Schleifen mit der orangen Wiederhole-Karte (Punkte antippen = wie oft), inklusive Fehler-such-Level. Öffnet sich, sobald die Blumenwiese geschafft ist.
- **Welt 3 „Kristallhöhle“** mit 5 Leveln: eigene Befehle mit der Zauberkiste. Lila Kiste antippen, Karten hineinlegen, dann macht jede Zauberkarte in der Raupe alles aus der Kiste. Öffnet sich nach dem Glühwald.
- **Welt 4 „Seerosenfluss“** mit 5 Leveln: Wenn-dann-Regeln. Funki fliegt von allein geradeaus; neben jede farbige Seerose legt man einen Pfeil („Wenn rote Seerose, dann hoch“). Ab Level 4 wählen die Kinder auch die Farbe (Seerose antippen). Level 5 ist ein Fehler-such-Level. Öffnet sich nach der Kristallhöhle.
- **Welt 5 „Funkis Werkstatt“** (Hammer-Knopf auf der Weltkarte, öffnet sich nach dem Seerosenfluss): Die Kinder bauen eigene Gärten mit Funki, Laternen, Bäumen, Steinen und Blumen. Beim Haken prüft das Spiel, ob Funki alle Laternen erreichen kann, dann spielt das Kind seinen Garten selbst. Alle Kinder auf dem iPad sehen alle Gärten (mit Tierbild des Erbauers) und können sie sich gegenseitig als Rätsel stellen. Umbauen kann nur, wer den Garten gebaut hat; Löschen per langem Druck.
- **Welt 6 „Funkis Schreibstube“** mit 6 Leveln (öffnet sich nach dem Seerosenfluss): Code-Puzzle in Python mit deutschen Befehlsnamen. Statt Bildkarten gibt es Wortkarten (`rechts()`, `licht()`, `for`), jede wird eine Code-Zeile. Nach `for` rückt der Editor automatisch ein; mit dem kleinen Pfeil vor jeder Zeile rückt man ein oder aus, die orange Zahl sagt, wie oft. Einrück-Fehler erklärt Funki. Zwei Fehler-such-Level (falsches Wort, falsch eingerückt).
- **Profile** mit Tierbild (Fuchs, Eule, Bär, Katze), bis zu vier Kinder.
- **Figuren-Werkstatt:** Funki wählen oder eine eigene Figur aus Form, Farbe, Augen und Extra bauen.
- **Generierte Sprachansagen** mit einer weiblichen (Kerstin) und einer männlichen Stimme (Thorsten), im Elternbereich pro Kind wählbar. Die Sprachdateien erzeugt der Build mit der freien Sprachsynthese [Piper](https://github.com/rhasspy/piper); ohne diese Dateien (z.B. beim lokalen Entwickeln) spricht die Sprachausgabe des Geräts.
- **Elternbereich** (Schloss lange drücken): Stimme, Fortschritt zurücksetzen, Profil löschen.
- **Hilfe:** Nach zwei Fehlversuchen zeigt eine gepunktete Spur den Weg. Der Glühbirnen-Knopf oben rechts gibt jederzeit einen Tipp: Er zeigt den Weg und lässt die nächste richtige Karte leuchten (oder markiert ein falsches Teil rot, eine Seerose, deren Farbe nicht passt, oder den Start-Knopf). Wer einen Tipp nimmt, bekommt höchstens zwei Sterne.
- **Code-Brille:** Der Brillen-Knopf oben rechts zeigt das Programm als Python mit deutschen Befehlsnamen (`rechts()`, `for i in range(3):`, `def zauber():`, `if seerose == rot:`). Beim Abspielen leuchtet die passende Zeile mit, ein Fehler wird rot. Tippt man eine Zeile an, erklärt Funki sie. Die Einstellung merkt sich jedes Profil.
- Läuft als Web-App, lässt sich auf den Home-Bildschirm legen und funktioniert offline.

## Bedienung

| Aktion | So geht's |
| --- | --- |
| Karte an die Raupe hängen | Karte links antippen |
| Karte austauschen | Raupenteil antippen, dann neue Karte antippen |
| Karte entfernen | Raupenteil antippen, dann das rote ✕ |
| Wiederhole-Karte füllen | Orange Karte antippen, sie leuchtet; neue Karten landen darin. Nochmal antippen schließt sie |
| Wie oft wiederholen | Auf die weißen Punkte der Wiederhole-Karte tippen (2 bis 6) |
| Programm starten | Grüner Knopf |
| Aufgabe nochmal hören | Lautsprecher oben rechts |

## Entwickeln

```bash
npm install
npm run dev      # Entwicklungsserver, im WLAN auch vom iPad erreichbar
npm test         # Spiellogik testen (jedes Level wird auf Lösbarkeit geprüft)
npm run check    # Typprüfung
npm run build    # fertige App in dist/
```

### Aufbau

```
src/engine/     Spiellogik ohne Oberfläche: Level, Interpreter, Löser, Tests
src/lib/        Speichern (localStorage), Sprachausgabe, Geräusche
src/components/ Bildschirme und Bausteine (Svelte 5 + SVG)
public/         App-Symbol, Manifest, Service Worker für den Offline-Betrieb
```

Ein neues Level ist ein Eintrag in `src/engine/levels.ts`. Die Karte wird als Text beschrieben
(`S` Start, `L` Laterne, `T` Baum, `R` Stein, `F` Blume, `.` Wiese). Die Tests prüfen automatisch,
dass jedes Level mit den erlaubten Karten lösbar ist.

## Aufs iPad bringen

1. Unter *Settings → Pages* als Quelle „GitHub Actions“ wählen.
2. Nach jedem Push auf `main` wird die App unter `https://<benutzer>.github.io/learn_coding/` veröffentlicht.
3. Auf dem iPad in Safari öffnen, „Teilen“ → „Zum Home-Bildschirm“.

## Neue Sätze

Alle gesprochenen Sätze stehen in `src/lib/phrases.ts` (die Level-Ansagen in `src/engine/levels.ts`).
Beim Veröffentlichen listet `scripts/list-phrases.ts` alle Sätze auf, und `scripts/gen_audio.py`
erzeugt daraus MP3-Dateien unter `public/audio/<female|male>/`. Neue Sätze bekommen so automatisch Ton.
