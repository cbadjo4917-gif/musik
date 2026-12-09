/* ---------- Nutzung: Protokoll für das Cockpit und Hilfe bei hektischem Tippen ----------
   Protokolliert wird nur, WAS bedient wird – nie Inhalte (keine Suchwörter, keine Nachrichten, nichts Gesprochenes):
   pro Tag und Seite die Zahl der Besuche, die Verweildauer, wie oft die Seite gleich wieder ohne Auswahl verlassen
   wurde, Tipps ins Leere, hektisches Tippen und wie oft die KI Hilfe angeboten hat. Das Cockpit rechnet daraus aus,
   wo am schnellsten abgebrochen wird und wo es vermutlich hakt. */
(function () {
  if (typeof VORSCHAU !== "undefined" && VORSCHAU) return;
  function heute() { var d = new Date(), p = function (n) { return ("0" + n).slice(-2); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  var log = { tag: heute(), s: {} }, geaendert = false;
  try { var alt = JSON.parse(localStorage.getItem("nutzLog") || "null"); if (alt && alt.tag === heute() && alt.s) log = alt; } catch (e) {}
  function feld(id) { if (log.tag !== heute()) { senden(); log = { tag: heute(), s: {} }; } return log.s[id] || (log.s[id] = { n: 0, t: 0, kurz: 0, tk: 0, leer: 0, hek: 0, hilfe: 0 }); }
  function sichern() { geaendert = true; try { localStorage.setItem("nutzLog", JSON.stringify(log)); } catch (e) {} }

  var besuch = { id: typeof cur !== "undefined" ? cur : "home", seit: Date.now(), akt: 0 }, letzterTipp = { t: 0, zurueck: false };
  function istZurueck(el) { if (!el) return false; var a = el.getAttribute("data-act"), z = el.getAttribute("data-a");
    return el.id === "fback" || a === "fback" || /\bback\b/.test(el.className || "") || (a === "go" && (z === "home" || z === "watchBack")); }
  function istZiel(el) { return !!(el && el.closest && el.closest("[data-act], a, button, input, textarea, select, label, video, iframe, .leaflet-container, .kzbox, .hikbox, #diashow, .spul, .chatbar, .kbs, canvas")); }
  function abschliessen(naechste) {
    var d = Math.round((Date.now() - besuch.seit) / 1000); if (d > 4 * 3600) d = 0;   // Gerät lag unbenutzt herum
    var f = feld(besuch.id); f.n++; f.t += Math.min(d, 1800);
    var perZurueck = Date.now() - letzterTipp.t < 1500 && letzterTipp.zurueck;
    var grenze = besuch.id === "watch" || besuch.id === "tvwatch" ? 20 : 10;      // Video: unter 20 Sekunden wieder weg; sonst: unter 10 Sekunden ohne Auswahl zurück
    if (perZurueck && besuch.akt === 0 && d < grenze && besuch.id !== "home") { f.kurz++; f.tk += d; }
    besuch = { id: naechste, seit: Date.now(), akt: 0 }; sichern();
  }
  var _show = show; show = function (id) { var vorher = cur; _show(id); if (id !== vorher) abschliessen(id); };

  /* Tipps zählen – und Aufgabe 4: zehnmal sehr schnell hintereinander getippt -> die KI fragt, ob sie helfen kann */
  var schnell = [];
  var TEMPO_OK = { key: 1, sugg: 1, kbDo: 1, g: 1, gNew: 1, calc: 1, pinTaste: 1, kaZoom: 1, hiZoom: 1, lesenBuch: 1, buchBl: 1 };   // hier ist schnelles Tippen normal (Tastatur, Spiele, Zoomen)
  document.addEventListener("pointerdown", function (e) {
    var jetzt = Date.now(), act = typeof findAct === "function" ? findAct(e.target) : null, name = act ? act.getAttribute("data-act") : "";
    letzterTipp = { t: jetzt, zurueck: istZurueck(act) };
    if (act && !letzterTipp.zurueck) besuch.akt++;
    if (!istZiel(e.target)) { feld(cur).leer++; sichern(); }
    if (TEMPO_OK[name] || cur === "kbs" || cur === "game" || (e.target.closest && e.target.closest(".kb, .leaflet-container, .spul, input, textarea"))) { schnell = []; return; }
    if (schnell.length && jetzt - schnell[schnell.length - 1] > 700) schnell = [];   // Pause von mehr als 0,7 Sekunden: neu zählen
    schnell.push(jetzt);
    if (schnell.length >= 10) {
      schnell = []; feld(cur).hek++; sichern();
      if (window.kiHilfe && kiHilfe.modus() !== "aus") kiHilfe.anbieten("Sie hat gerade sehr schnell und oft hintereinander auf den Bildschirm getippt – vermutlich reagiert etwas nicht so, wie sie es erwartet, oder sie ist ungeduldig.");
    }
  }, true);
  // welche Knöpfe pro Seite benutzt werden – nur Knopf-Art und kurze Kennung (keine Suchwörter, keine Texte)
  var OHNE = { key: 1, sugg: 1, kbDo: 1, g: 1, gNew: 1, calc: 1, pinTaste: 1, lesenAuf: 1, lvPick: 1, lvTrack: 1, playId: 1, wsPick: 1, gedOpen: 1, chatSend: 1 };
  if (typeof fire === "function") { var _fire = fire; fire = function (el) {
    try { var a = el.getAttribute("data-act") || "", z = el.getAttribute("data-a") || "", k = a + (z && z.length < 20 && !OHNE[a] ? ":" + z : "");
      if (a && !OHNE[a]) { var f = feld(cur); f.k = f.k || {}; if (f.k[k] || Object.keys(f.k).length < 40) { f.k[k] = (f.k[k] || 0) + 1; sichern(); } } } catch (e) {}
    return _fire.apply(this, arguments); }; }
  window.nutzHilfe = function () { feld(cur).hilfe++; sichern(); };   // von der KI gemeldet, wenn sie von sich aus Hilfe anbietet

  function senden() {
    if (!geaendert || typeof SUPA_URL === "undefined") return; geaendert = false;
    try { fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", keepalive: true, headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ an: "_log", text: JSON.stringify({ g: typeof geraetId !== "undefined" ? geraetId : "", n: typeof geraetName !== "undefined" ? geraetName : "", tag: log.tag, s: log.s, app: window.ECHT_GERAET ? 1 : 0 }) }) }).catch(function () { geaendert = true; }); } catch (e) {}
  }
  setInterval(senden, 10 * 60000);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { abschliessen(cur); senden(); } else besuch.seit = Date.now(); });
  window.nutzSenden = senden; window.nutzStand = function () { return log; };
})();
