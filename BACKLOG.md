# Backlog

## Regeln für automatische Läufe

- Pro Lauf genau ein Punkt: der oberste, zu dem es noch keinen Pull Request gibt (offen, gemergt oder geschlossen). Die Kennung, z. B. `B01`, steht vorn im PR-Titel und im Branch-Namen.
- Drei oder mehr offene PRs mit `B…`-Kennung oder kein freier Punkt: nichts tun, Lauf beenden.
- Nur Branch und Pull Request. Nie auf `main` pushen, nie mergen, keine GitHub-Actions starten, nichts veröffentlichen.
- Nur das umsetzen, was der Punkt sagt. Neue Ideen als Vorschlag in die PR-Beschreibung, nicht in den Code.
- Den Punkt im selben PR hier abhaken (`[x]`).
- Geht ein Punkt nicht ohne Jos Entscheidung: Entwurfs-PR mit der offenen Frage, ohne geratenen Code.

Die App ist täglich in Benutzung, und ein Merge auf `main` geht nach ein bis zwei Minuten live. Deshalb: keine sichtbaren Änderungen an Bedienung, Texten oder Design, außer der Punkt verlangt es. Das Repo ist öffentlich: keine Namen, privaten Angaben oder Schlüssel in Code, Commits oder PRs. Bei Änderungen an der App `VERSION` in `index.html` und `version.txt` gemeinsam erhöhen. Fertig heißt: `node --check` läuft für jede geänderte JS-Datei durch, und die App startet im Browser ohne neue Konsolenfehler.

## Aufgaben

- [ ] **B07 Barrierefreiheit testen:** Alle Hauptbereiche im Browser in iPad- und iPhone-Größe durchgehen, für eine hochbetagte Person mit schwacher Sicht und unsicherer Hand. Prüfen: Schriftgröße, Kontrast (mindestens 4,5:1, wichtige Texte 7:1), Tastengröße und Abstand (mindestens 60 px), langes oder doppeltes Tippen, versehentliches Wischen, Vorlesen mit VoiceOver (Beschriftungen, Reihenfolge), vergrößerte Schrift, reduzierte Bewegung, verständliche Meldungen, immer ein klarer Weg zurück. Ergebnis mit Schweregrad als `docs/barrierefreiheit.md`. Unsichtbare Mängel wie fehlende Beschriftungen gleich beheben. Sichtbare Änderungen nur vorschlagen, mit Vorher-Nachher-Bild im Browser geprüft, nicht einbauen.
- [ ] **B01 Prüfskript:** `tools/pruefen.sh` prüft die Syntax aller JS-Dateien, gültiges JSON, ob alle eingebundenen Dateien existieren und ob `VERSION` und `version.txt` übereinstimmen.
- [ ] **B02 README:** Aufbau, Dateien und ihre Aufgaben, Veröffentlichung und Versionsnummer beschreiben. Nur Technik, nichts Privates.
- [ ] **B03 Starttest:** Kleiner Browser-Test in `tools/`, der `index.html` lädt, die Hauptbereiche öffnet und bei Konsolenfehlern scheitert. Externe Dienste dabei abfangen.
- [ ] **B04 Fernsehprogramm absichern:** `tools/tv.py` soll eine gute `tv.json` nie durch eine leere oder deutlich kleinere ersetzen. Mit Test und Beispieldaten.
- [ ] **B05 Ausfall ohne Netz:** Prüfen, was die App bei fehlendem oder langsamem Netz zeigt. Hänger und leere Seiten beheben, vorhandene Meldungen weiterverwenden.
- [ ] **B06 Datenverbrauch, nur Bericht:** Messen, was beim Start und im Ruhezustand geladen wird, und als `docs/datenverbrauch.md` mit Vorschlägen festhalten. Kein Code.
