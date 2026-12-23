#!/usr/bin/env bash
# Prüft das Repo vor einem Merge. Ändert nichts, lädt nichts aus dem Netz. Braucht nur Node.
# Aufruf:  bash tools/pruefen.sh      Rückgabe 0 = alles gut, 1 = Fehler gefunden, 2 = Node fehlt
#   1. Syntax aller JS-Dateien (node --check)
#   2. alle JSON-Dateien sind gültig
#   3. alle eingebundenen eigenen Dateien existieren (auch Groß-/Kleinschreibung)
#   4. VERSION in index.html und version.txt stimmen überein
set -u
cd "$(dirname "$0")/.." || exit 2
command -v node >/dev/null 2>&1 || { echo "Node fehlt: bitte Node.js installieren." >&2; exit 2; }

node - <<'JS'
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");

// Dürfen fehlen: { Datei: Grund }
const DARF_FEHLEN = { "geld.json": "nur Ersatzweg, private Daten gehören nicht in dieses Repo" };
// Fremde Bibliotheken: nur Syntax prüfen, nicht nach eingebundenen Dateien durchsuchen
const FREMD = /^(vendor|leaflet)\/|\.min\.js$/;

const dateien = [];
(function lauf(ordner) {
  for (const e of fs.readdirSync(ordner || ".", { withFileTypes: true })) {
    if (e.name === ".git" || e.name === "node_modules") continue;
    const p = ordner ? ordner + "/" + e.name : e.name;
    if (e.isDirectory()) lauf(p); else dateien.push(p);
  }
})("");
dateien.sort();
const vorhanden = new Set(dateien), lies = (p) => fs.readFileSync(p, "utf8");

let gesamt = 0;
function abschnitt(titel, fehler, hinweise) {
  console.log((fehler.length ? "FEHLER  " : "ok      ") + titel);
  fehler.forEach((f) => console.log("        - " + f));
  (hinweise || []).forEach((h) => console.log("        Hinweis: " + h));
  gesamt += fehler.length;
}

// 1. JS-Syntax
const js = dateien.filter((p) => /\.(js|mjs|cjs)$/.test(p));
abschnitt("JS-Syntax (" + js.length + " Dateien)", js.flatMap((p) => {
  const r = spawnSync(process.execPath, ["--check", "./" + p], { encoding: "utf8" });
  if (r.status === 0) return [];
  const aus = r.stderr || String(r.error || "");
  const zeile = (/:(\d+)\r?\n/.exec(aus) || [])[1], art = (/^\w*Error: .*$/m.exec(aus) || ["unbekannter Fehler"])[0];
  return [p + (zeile ? ":" + zeile : "") + "  " + art];
}));

// 2. JSON
const json = dateien.filter((p) => p.endsWith(".json"));
abschnitt("JSON gültig (" + json.length + " Dateien)", json.flatMap((p) => {
  try { JSON.parse(lies(p)); return []; } catch (e) { return [p + "  " + e.message]; }
}));

// 3. Eingebundene Dateien. Erkannt werden feste Pfade; zusammengesetzte Adressen lassen sich so nicht prüfen.
const MUSTER = [
  /<(?:script|link|img|iframe|a|source|audio|video)\b[^>]*?\s(?:src|href)\s*=\s*"([^"]*)"/gi,
  /<(?:script|link|img|iframe|a|source|audio|video)\b[^>]*?\s(?:src|href)\s*=\s*'([^']*)'/gi,
  /http-equiv="refresh"[^>]*?url=([^"'>\s]+)/gi,
  /\b(?:fetch|import|Worker)\(\s*["'`]([^"'`]*)["'`]/g,
  /\.(?:src|href)\s*=\s*["'`]([^"'`]*)["'`]/g,
];
const fehlt = [], hinweise = new Set(), gefunden = new Set();
for (const p of dateien.filter((p) => /\.(html|js)$/.test(p) && !FREMD.test(p))) {
  const text = lies(p).replace(/<!--[\s\S]*?-->/g, (k) => k.replace(/[^\n]/g, " "));   // Zeilennummern bleiben erhalten
  for (const m of MUSTER) for (const t of text.matchAll(m)) {
    const ziel = t[1].trim().replace(/[?#].*$/s, "");
    // Nur eigene Dateien mit Endung: keine Adressen (https:, data:, tel: …), keine Textbausteine
    if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(ziel) || !/^[\w./-]+\.\w+$/.test(ziel)) continue;
    const datei = path.posix.normalize(path.posix.join(path.posix.dirname(p), ziel));
    gefunden.add(datei);
    if (vorhanden.has(datei)) continue;
    if (DARF_FEHLEN[datei]) hinweise.add(datei + " fehlt absichtlich (" + DARF_FEHLEN[datei] + ")");
    else fehlt.push(p + ":" + text.slice(0, t.index).split("\n").length + "  " + datei + " gibt es nicht");
  }
}
abschnitt("Eingebundene Dateien (" + gefunden.size + " verschiedene)", [...new Set(fehlt)], [...hinweise]);

// 4. Version
const inHtml = (/\bVERSION\s*=\s*["']([^"']*)["']/.exec(vorhanden.has("index.html") ? lies("index.html") : "") || [])[1];
const inTxt = vorhanden.has("version.txt") ? lies("version.txt").trim() : undefined;
const vf = [];
if (inHtml === undefined) vf.push("VERSION in index.html nicht gefunden");
if (inTxt === undefined) vf.push("version.txt fehlt");
if (!vf.length && !/^\d+$/.test(inTxt)) vf.push('version.txt enthält keine reine Zahl: "' + inTxt + '"');
if (!vf.length && inHtml !== inTxt) vf.push("index.html hat " + inHtml + ", version.txt hat " + inTxt);
abschnitt("Version" + (vf.length ? "" : " (" + inTxt + ")"), vf);

console.log(gesamt ? "\n" + gesamt + " Fehler gefunden." : "\nAlles in Ordnung.");
process.exitCode = gesamt ? 1 : 0;
JS
