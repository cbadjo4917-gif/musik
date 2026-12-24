# musik

Web-App für ein iPad mit großen Tasten: Post, Anrufe, Musik, Radio, Fernsehen, Lesen, Spiele, Karte, Himmel und eine Sprach-KI. Dazu gehören ein Cockpit für die Familie und eine schlanke iPad-Hülle.

Reines HTML, CSS und JavaScript: kein Build-Schritt, kein `npm install`.

**Das Repo ist öffentlich.** Keine Namen, privaten Angaben, Zugangscodes oder geheimen Schlüssel in Code, Commits oder Pull Requests.

## Aufbau

| Teil | Dateien | Aufgabe |
| --- | --- | --- |
| App | `index.html` und die `.js`-Dateien im Hauptordner | Läuft auf dem iPad |
| Cockpit | `familie.html` | Verwaltung und Fernsteuerung für die Familie |
| iPad-Hülle | `ios/` | Zeigt die veröffentlichte Web-App in einer nativen App |
| Serverfunktionen | `supabase/functions/` | Zwischenserver für Flugdaten und KI |
| Automatik | `.github/workflows/`, `tools/` | Daten holen, Funktionen veröffentlichen, iPad-App bauen |

`index.html` enthält Grundgerüst, Grundfunktionen und Design. Die übrigen Skripte werden als normale `<script>`-Dateien geladen und erweitern die App. Einige umhüllen dabei vorhandene Funktionen wie `show()`. **Die Reihenfolge am Ende von `index.html` ist deshalb wichtig.**

App und Cockpit tauschen sich über eine Supabase-Tabelle aus. Der Datenbank-Schlüssel im Quelltext ist öffentlich. Darum unterschreibt das Cockpit seine Fernbefehle mit dem Zugangscode der Familie (`siegel.js`), und der Verlauf wird damit verschlüsselt (`verlauf.js`). Private Inhalte gehören nicht in dieses Repo.

## Dateien der App

### Start, Schutz und Betrieb

| Datei | Aufgabe |
| --- | --- |
| `waechter.js` | Lädt eine neue Version nach, wenn die App nicht richtig startet |
| `demo.js` | Vorführversion mit erfundenen Daten für Geräte ohne Zugangscode |
| `siegel.js` | Unterschreibt und prüft Fernbefehle (auch im Cockpit genutzt) |
| `akku.js` | Erinnert bei niedrigem Akkustand ans Ladekabel |
| `nutzung.js` | Zählt, welche Bereiche bedient werden, ohne Inhalte |
| `verlauf.js` | Schickt Ereignisse verschlüsselt ans Cockpit |

### Oberfläche und Bedienung

| Datei | Aufgabe |
| --- | --- |
| `bereiche.js` | Startseite, Wetter, Fotoalbum und Bilderrahmen |
| `mitte.js` | Alternatives Design „Mitte“, im Cockpit einschaltbar |
| `ordnung.js` | Aufgeräumter Kopf der Unterseiten |
| `fein.js` | Größere Schrift, Rückmeldung beim Tippen und weiterer Feinschliff |
| `bedienung.js` | Hilfe bei langem Druck, Ergänzungen zum Konto |
| `zurueck.js` | „Zurück“ führt zur zuletzt gezeigten Seite |
| `retro.js` | Gezeichnete Bilder als SVG |
| `kachelbild.js` | Lebendige Bilder auf Kacheln (Test) |
| `symbole.js` | Einheitliche Symbole, nur im Cockpit eingebunden |

### Sprach-KI und Hinweise

| Datei | Aufgabe |
| --- | --- |
| `ki.js` | Sprachgespräch und Funktionen, die die KI in der App auslösen kann |
| `kiruhe.js` | Anzeige, während die KI spricht; Antippen stoppt sie |
| `angebote.js` | Angebote und Überblick im Lauf des Tages |
| `chronik.js` | Verschlüsseltes Familienwissen und Lebens-Chronik |
| `live.js` | Inhalte, Ansagen und Erinnerungen aus dem Cockpit |
| `besuch.js` | Kündigt Besuch an |
| `riesig.js` | Bildschirmfüllende Anzeige aus dem Cockpit |

### Musik, Video und Lesen

| Datei | Aufgabe |
| --- | --- |
| `medien.js` | Übersicht für Musik und Fernsehen |
| `radio.js` | Live-Radiosender |
| `dauermusik.js` | Längeres Musikhören und Ruhezeit |
| `hoerbuch.js` | Hörbücher mit gemerkter Stelle |
| `lesen.js` | Gedichte und Geschichten |
| `spulen.js` | Leiste zum Vor- und Zurückspulen |
| `werbung.js` | Überdeckt Werbung in Videos und schaltet sie stumm |
| `ytersatz.js` | Ersatz-Videoplayer, wenn `www.youtube.com` nicht erreichbar ist |

### Weitere Bereiche

| Datei | Aufgabe |
| --- | --- |
| `konto.js` | Konto-Ansicht (nur Anzeige, keine Bankverbindung) |
| `heim.js` | Veranstaltungen und Speiseplan |
| `spiele.js` | Spiele |
| `muenzen3d.js` | Münzschieber in 3D |
| `voegel.js` | Vögel zählen |
| `karte.js` | Karte der Umgebung |
| `welt.js` | Sehenswürdigkeiten und Welterbestätten entdecken |
| `himmel.js` | Flugzeuge und Raumstation ISS |
| `weltraum.js` | Flug durchs Sonnensystem |

### Weitere Seiten

- `cockpit.html` und `jo.html` leiten auf `familie.html` weiter.
- `amsterdam-bingo.html` ist eine eigenständige Seite und nicht Teil der App.

### Fremde Bibliotheken

`leaflet/` (Karte), `satellite.min.js` (ISS-Bahn), `vendor/three.min.js` und `vendor/rapier.min.js` (3D und Physik für den Münzschieber). Nicht von Hand ändern.

## Daten

| Datei | Inhalt | Pflege |
| --- | --- | --- |
| `tv.json` | Fernsehprogramm | Automatisch durch `tools/tv.py` |
| `welt-orte.json` | UNESCO-Welterbestätten | Von Hand aus der Ausgabe von `tools/orte.py` |
| `heim.json` | Veranstaltungen und Speiseplan | Von Hand |
| `erwaehnungen.json` | Themen, die die KI ansprechen soll | Von Hand |
| `termine.json` | Termine, zurzeit leer | Von Hand |
| `version.txt` | Nummer der veröffentlichten Version | Bei jeder Änderung an der App |

## Lokal starten

```bash
python3 -m http.server 8000
```

Dann `http://localhost:8000/?demo=1` öffnen. `?demo=1` erzwingt die Vorführversion mit erfundenen Daten, bis der Tab geschlossen oder `?demo=0` aufgerufen wird.

Auch lokal sprechen App und Cockpit mit den echten Diensten. Zum Testen deshalb keinen echten Zugangscode verwenden und bei automatischen Tests alle externen Aufrufe abfangen.

## Veröffentlichung

Die Web-App liegt auf GitHub Pages. **Jeder Merge auf `main` geht nach ein bis zwei Minuten live**, auch auf dem täglich benutzten iPad. Änderungen daher über Branch und Pull Request.

Syntax vor dem Merge prüfen, einmal je geänderter Datei:

```bash
node --check ki.js
```

### Versionsnummer

Bei jeder Änderung an der App dieselbe neue Zahl an drei Stellen eintragen:

1. `VERSION` in `index.html`
2. `version.txt`
3. `?v=…` bei den eigenen Skripten in `index.html`, damit der Browser keine alten Dateien aus dem Zwischenspeicher nimmt

Die App vergleicht `VERSION` regelmäßig mit `version.txt` und lädt sich bei einer Abweichung neu, aber nicht mitten im Video. Stimmen beide nach der Veröffentlichung nicht überein, lädt sie unnötig neu (höchstens dreimal je Version und Sitzung).

`familie.html` hat eigene `?v=…`-Nummern für `siegel.js` und `symbole.js`. Ändert sich eine dieser Dateien, dort die Nummer ebenfalls erhöhen.

### GitHub Actions

| Ablauf | Start | Wirkung |
| --- | --- | --- |
| `tv.yml` | Zweimal täglich, von Hand oder bei Änderung an `tv.yml` oder `tools/tv.py` | Holt das Programm und committet `tv.json` |
| `himmel.yml` | Bei Änderung an `supabase/functions/` oder `himmel.yml` auf `main`, oder von Hand | Veröffentlicht alle drei Serverfunktionen |
| `orte.yml` | Von Hand | Gibt die Welterbestätten im Protokoll aus, speichert nichts |
| `ios.yml` | Von Hand | Prüft oder baut die iPad-App |

`tv.yml` startet bei passenden Änderungen auf jedem Branch und committet dann auch dort.

Geheime Schlüssel stehen in den Actions-Secrets. Welche ein Ablauf braucht, steht in der jeweiligen Datei.

## Serverfunktionen

| Funktion | Aufgabe |
| --- | --- |
| `himmel` | Flugzeuge, Strecken, Flugzeugfotos und ISS-Bahndaten für einen festen Ort |
| `kidemo` | Kurzlebige Zugänge zur Sprach-KI für die Vorführversion, mit Tageslimit |
| `kiassist` | KI-Assistent im Cockpit, nur mit Zugangscode und mit Tageslimit |

## iPad-App

Die Hülle in `ios/` ist in Swift geschrieben; das Xcode-Projekt erzeugt XcodeGen aus `ios/project.yml`. Weil sie die veröffentlichte Web-App lädt, braucht eine Änderung an der Web-App keinen neuen Build.

| Datei in `ios/Nahbei/` | Aufgabe |
| --- | --- |
| `NahbeiApp.swift` | Einstieg |
| `WebAnsicht.swift` | Zeigt die Web-App und sperrt Links nach außen |
| `AdminAnsicht.swift` | Admin-Menü und Gerätesperre |
| `WLANAutomatik.swift` | Automatische WLAN-Anmeldung |

`ios.yml` kennt drei Ziele: `pruefen` (nur bauen), `testflight` (hochladen) und `adhoc` (`.ipa` für den Apple Configurator).
