/* ---------- „Zurück“ führt dorthin, wo sie vorher war ----------
   Bisher hatte jede Seite ein festes Ziel für „Zurück“. Öffnet aber die KI oder das Cockpit eine Seite (z. B. das Lexikon,
   während sie gerade Flugzeuge anschaut), soll „Zurück“ wieder zu den Flugzeugen führen – nicht in die Lexikon-Übersicht.
   Darum merkt sich die App den Weg und geht mit „Zurück“ genau einen Schritt zurück. Ohne Weg gilt das feste Ziel wie bisher. */
(function () {
  var weg = [], zurueckGerade = false;
  var NICHT = { kbs: 1, confirm: 1, sent: 1, setup: 1, ki: 1, photo: 1 };   // Zwischenschritte (Tastatur, Bestätigung …) überspringen
  var _show = show; show = function (id) {
    var vorher = cur; _show(id);
    if (id === vorher) return;
    if (id === "home") { weg = []; return; }                                 // am Start beginnt der Weg neu
    if (!zurueckGerade && vorher && !NICHT[vorher]) { weg.push(vorher); if (weg.length > 30) weg.shift(); }
  };
  window.wegZurueck = function () {
    while (weg.length) { var z = weg.pop(); if (z !== cur && document.getElementById(z)) { zurueckGerade = true; try { show(z); } finally { zurueckGerade = false; } return true; } }
    return false;
  };
  function istZurueck(el) { if (!el) return false; var a = el.getAttribute("data-act");
    return el.id === "fback" || (/(^|\s)back(\s|$)/.test(el.className || "") && (a === "go" || a === "fback")); }
  window.istZurueckKnopf = function (el) { return istZurueck(el) || /zurueck/i.test((el && el.getAttribute("data-act")) || ""); };
  var _fire = fire; fire = function (el) {
    // Zurück beendet auch ein laufendes Gespräch – sonst öffnet der Butler die Seite womöglich gleich wieder
    if (istZurueckKnopf(el) && cur !== "ki") { try { if (window.kiLaeuft && kiLaeuft() && ACT.kiStop) ACT.kiStop(); } catch (e) {} }
    if (istZurueck(el) && weg.length) { var j = Date.now(); if (j - lastShow < 600 || j < (window.tippSperreBis || 0)) return;
      if (j - (window.__zurLetzt || 0) < 500) return; window.__zurLetzt = j;   // doppelt getippt
      if (wegZurueck()) return; }
    return _fire.apply(this, arguments);
  };
  window.wegStand = function () { return weg.slice(); };
})();
