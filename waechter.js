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
