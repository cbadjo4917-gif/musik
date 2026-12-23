# Barrierefreiheit: Prüfbericht (B07)

Stand: Version 299, Dezember 2026. Maßstab: hochbetagte Person mit schwacher Sicht und unsicherer Hand.

## Wie geprüft wurde

- Alle 51 Seiten der App in iPad-Größe (820 × 1180) und iPhone-Größe (393 × 852), in Chromium mit Touch, Vorführmodus mit erfundenen Daten. Alle Aufrufe nach außen waren abgefangen.
- Je Seite automatisch gemessen: Schriftgröße, Kontrast, Größe und Abstand der Tippflächen, Namen und Rollen der Knöpfe. Dazu Bildschirmfotos der Hauptbereiche angesehen.
- Echte Touch-Abläufe: kurz, lang, doppelt, zitternd tippen, wischen.

**Nicht geprüft:** echtes VoiceOver und Safari auf dem Gerät. Bereiche, die Daten aus dem Netz brauchen (Wetter, Flugdaten, Suchergebnisse, Lexikontext, Videos), waren leer oder zeigten ihre Fehlermeldung. Die einzelnen Spiele und die eingeblendeten Fenster (Diashow, Flugzeug-Karte, Ruhe-Fläche) wurden nicht durchgespielt. Kontrast über Fotos lässt sich so nicht messen.

Schweregrade: **hoch** = kann die Bedienung verhindern oder zu Fehlern führen, **mittel** = erschwert deutlich, **niedrig** = Feinschliff.

## Behoben (unsichtbar, in `zugang.js`)

| Schwere | Mangel | Jetzt |
| --- | --- | --- |
| hoch | Von 503 geprüften Knöpfen hatten nur 59 eine Rolle. VoiceOver las sie als bloßen Text. | Alle haben eine Rolle. |
| hoch | Knöpfe mit nur einem Zeichen hatten keinen brauchbaren Namen: Mikrofon, Pfeil zurück, Karte +/−, Löschen, Satzzeichen, Tag vor/zurück, KI-Kreis. | Name in Worten, z. B. „Letztes Zeichen löschen“. |
| mittel | Fotos in Post und Album ohne Beschreibung. | „Foto ansehen“, „Foto in groß“. Rein schmückende Bilder werden übergangen. |
| mittel | Gewählter Reiter oder Bereich war nur an der Farbe erkennbar. | Auswahl-Zustand wird mitgegeben. |
| mittel | Punkte der Geheimzahl waren stumm. | Beim Ansteuern lesbar („2 von 4 Ziffern eingegeben“). Bewusst keine Ansage von selbst. |
| niedrig | Verschlossene Türchen hießen nur „Schloss“, Eingabefelder der Einrichtung hatten keinen Namen. | „Türchen 24, noch zu“; Felder benannt. |

Kontrolle: Auf allen 51 Seiten sind Maße, Schriftgrößen und Kontraste vorher und nachher gleich.

## Vorschläge (sichtbar, nicht eingebaut)

Bilder jeweils: iPad vorher, iPad nachher, iPhone vorher, iPhone nachher.

### 1. „Nein, zurück“ bei Rückfragen wieder zeigen (hoch)

Bei „Anrufen?“ und „Abschicken?“ steht nur der grüne Ja-Knopf. Der vorhandene Knopf „Nein, zurück“ wird ausgeblendet, weil unten links „Zurück“ steht. Bei einer Ja/Nein-Frage sollte die Antwort „Nein“ direkt darunter stehen.

![Anrufen](bilder/b07-callok.png)

### 2. Radiotasten auf der Musik-Seite größer (hoch)

Tasten 43 px hoch (iPhone 42 px), nötig 60. Schrift 16 bis 17 px, Zusatzzeilen 12 bis 15 px. Vorschlag: 62 px, Schrift 22 px, Zusatzzeilen ab 18 px. Auf dem iPhone überdeckt die Skala den Hinweistext schon heute; das löst der Vorschlag nicht, dort müsste der Hinweis kürzer werden oder die Skala entfallen.

![Musik](bilder/b07-musik.png)

### 3. Tastatur: Hinweise lesbar, obere Knöpfe höher (mittel)

„(noch leer …)“ hat Kontrast 2,8:1, „Vorschläge erscheinen hier“ 2,7:1. „Zurück“ und Mikrofon sind 50 px hoch, „Suchen“ 54 px. Vorschlag: dunkle Schrift ab 20 px, Knöpfe 64 px. Die Buchstabentasten werden dafür etwas niedriger, bleiben aber über 60 px hoch (auf dem iPhone sind sie 59 px breit).

![Tastatur](bilder/b07-kbs.png)

### 4. Lexikon-Bereiche höher (mittel)

Auswahlknöpfe 49 px hoch, Quellenangabe 15 px mit Kontrast 4,2:1. Vorschlag: 60 px und 18 px dunkel.

![Lexikon](bilder/b07-lexart.png)

### Weitere Funde ohne Bild

| Schwere | Fund | Vorschlag |
| --- | --- | --- |
| mittel | Vergrößern mit zwei Fingern ist gesperrt (`user-scalable=no`), und alle Schriften sind feste Pixel: Die Schriftgröße aus den iPad-Einstellungen wirkt nicht. | Eigene Stufe „Schrift größer“. Im Versuch mit 150 % Grundschrift passte der Text in einigen Kacheln nicht mehr (iPhone-Start 5 von 9). |
| mittel | Langsames Doppeltippen (rund 0,8 s Abstand) löst auf dem iPhone den Knopf aus, der auf der neuen Seite an derselben Stelle liegt (Familie → Anrufen). Schnelles Doppeltippen ist abgefangen. | Sperre nach Seitenwechsel von 0,6 auf etwa 1 s erhöhen. |
| mittel | „Bewegung reduzieren“ wird fast nirgends beachtet: Leuchten der KI-Kachel, wippender Zurück-Pfeil, pulsierendes Türchen laufen weiter. | Dauerbewegungen bei dieser Einstellung abschalten. |
| mittel | Tippflächen unter 60 px: „Bitte melden“ (48), Reiter im Fernsehprogramm (52), „Krimis heute“ / „Alle Sender“ (51), „Neu“ im Spiel (51), „Suchen“ / „Alles zeigen“ auf dem iPhone (50), „Meine Sammlung“ (48), Karten-Knöpfe (53 bis 58), Datumszeile am Start (50). | Mindesthöhe 60 px. |
| mittel | Abstand unter 8 px zwischen Tippflächen auf der Tastatur und im Adventskalender. | Auf der Tastatur 8 px, sofern die Tasten 60 px behalten. |
| mittel | Himmel-Seite: Hinweise mit 14 bis 16 px. | Ab 18 px. |
| niedrig | Wichtige Texte unter 7:1: Sendername auf der TV-Fläche (3,7), bunte Musik- und Filmkacheln (5 bis 6,7), Konto-Kachel (4,9), „Antworten“ (5,2), Notruf-Zeile (6,5). | Farben eine Stufe dunkler. |
| niedrig | „NEU!“ auf der Familien-Kachel ist oben angeschnitten, 16 px. | Schild ganz in die Kachel setzen, 18 px. |
| niedrig | Nach einem Seitenwechsel springt der VoiceOver-Zeiger nicht gezielt zur neuen Überschrift. | Erst am Gerät ausprobieren, dann den Fokus setzen. |

## In Ordnung

- **Tippen:** kurz, lang (löst nach 0,9 s einmal aus), schnell doppelt und mit 14 px Zittern führt genau einmal zum Ziel.
- **Wischen:** senkrecht rollt nur, quer vom Rand löst nichts aus.
- **Weg zurück:** Auf jeder Seite ist ein Zurück-Knopf sichtbar und frei antippbar. Das Ziel (vorige Seite) wurde nur im Code nachgelesen.
- **Meldungen:** Die gesehenen Fehlermeldungen sind freundlich und ohne Fachwörter.
- **Breite:** Keine Seite läuft seitlich über.

## Am Gerät noch zu prüfen

1. VoiceOver einschalten: Start, Post, eine Unterhaltung, Tastatur, Geheimzahl.
2. Ruhe-Fläche der KI mit VoiceOver antippen: Sie reagiert nur auf direkte Berührung, nicht auf einen Klick. Ob VoiceOver sie auslöst, ließ sich hier nicht feststellen.
