/* Wächter: läuft getrennt von der eigentlichen App. Hat die App einen Fehler und startet nicht richtig,
   lädt der Wächter alle 2 Minuten nach, ob es eine neue Version gibt, und lädt dann neu – so repariert sich das iPad von selbst. */
(function () {
  var V = (document.currentScript && /v=(\d+)/.exec(document.currentScript.src) || [])[1] || "";
  function pruefen() {
    var kaputt = typeof window.cur === "undefined" || typeof window.show !== "function" || typeof window.checkUpdate !== "function";
    if (!kaputt) return;
    fetch("version.txt?w=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (v) {
      v = (v || "").trim(); if (!/^\d+$/.test(v) || v === V) return;
      location.replace(location.pathname + "?v=" + v + (/vorschau=1/.test(location.search) ? "&vorschau=1" : ""));
    }).catch(function () {});
  }
  setTimeout(pruefen, 20000); setInterval(pruefen, 120000);
})();

/* Schutz gegen „Durchtippen“: Wird beim Antippen ein Fenster oder Schild geschlossen, darf der gleich folgende Klick
   nicht auf dem landen, was darunter liegt (sonst öffnet sich ungewollt die Startseite, ein Bereich o. ä.).
   klickSperre() verschluckt für kurze Zeit alle Klicks. */
(function () {
  var bis = 0, ausnahme = null;
  window.klickSperre = function (ms, ausser) { bis = Date.now() + (ms || 600); ausnahme = ausser || null; };
  ["click", "mouseup"].forEach(function (ev) { document.addEventListener(ev, function (e) {
    if (Date.now() < bis && !(ausnahme && ausnahme.contains && ausnahme.contains(e.target))) { e.stopPropagation(); e.stopImmediatePropagation(); if (e.cancelable && ev !== "touchend") e.preventDefault(); } }, true); });
})();
