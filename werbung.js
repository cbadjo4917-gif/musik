/* ---------- Werbung bei Videos ----------
   YouTube erlaubt eingebetteten Seiten nicht, Werbung zu überspringen oder zu erkennen. Darum ein Trick: Läuft das Video
   laut Player, aber die Filmzeit bewegt sich nicht weiter, läuft (fast immer) Werbung. Dann: schwarzes Bild mit
   „Kurz die Werbung abwarten …“ und Ton aus. Sobald der Film wirklich läuft, ist alles wieder da.
   In der iPad-App wird die Werbung zusätzlich automatisch übersprungen, sobald YouTube das erlaubt. */
(function () {
  var box = document.querySelector("#watch .playerbox"); if (!box) return;
  var css = document.createElement("style");
  css.textContent = "#werbung{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:#000;color:#fff;text-align:center;padding:20px;border-radius:inherit}" +
    "#werbung.an{display:flex}#werbung b{font:800 clamp(24px,4vw,36px)/1.2 Figtree,system-ui,sans-serif}#werbung small{font:600 clamp(17px,2.4vw,21px)/1.3 Figtree,system-ui,sans-serif;opacity:.75}" +
    "#werbung i{width:46px;height:46px;border-radius:50%;border:5px solid rgba(255,255,255,.25);border-top-color:#ffd400;animation:wdreh 1s linear infinite}@keyframes wdreh{to{transform:rotate(360deg)}}" +
    ".playerbox{position:relative}";
  document.head.appendChild(css);
  var o = document.createElement("div"); o.id = "werbung"; o.innerHTML = "<i></i><b>Kurz die Werbung abwarten …</b><small>Der Ton ist so lange aus. Gleich geht es weiter.</small>"; box.appendChild(o);

  var letzteZeit = -1, seitStill = Date.now(), aktiv = false, wirStumm = false;
  function an() { if (aktiv) return; aktiv = true; o.classList.add("an");
    try { if (!player.isMuted()) { player.mute(); wirStumm = true; } } catch (e) {} }
  function aus() { if (!aktiv) return; aktiv = false; o.classList.remove("an");
    try { if (wirStumm) player.unMute(); } catch (e) {} wirStumm = false; }
  window.werbungAktiv = function () { return aktiv; };
  setInterval(function () {
    if (typeof cur === "undefined" || cur !== "watch" || typeof player === "undefined" || !player || !player.getPlayerState) { aus(); letzteZeit = -1; seitStill = Date.now(); return; }
    var st = -1, t = 0; try { st = player.getPlayerState(); t = player.getCurrentTime() || 0; } catch (e) { return; }
    if (st === 2 || st === 0 || st === 5) { aus(); seitStill = Date.now(); letzteZeit = t; return; }   // Pause, Ende, noch nichts geladen: keine Werbung
    if (Math.abs(t - letzteZeit) > 0.2) { letzteZeit = t; seitStill = Date.now(); if (st === 1) aus(); return; }   // Film läuft
    if (Date.now() - seitStill > 2500) an();   // will laufen, aber die Filmzeit steht: Werbung (oder sehr langsames Laden)
  }, 500);
  // neues Video: Zähler zurück
  var _load = window.load; if (typeof _load === "function") window.load = load = function (id, ab) { letzteZeit = -1; seitStill = Date.now(); return _load(id, ab); };
})();
