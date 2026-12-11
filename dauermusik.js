/* ---------- Musik zum Zuhören (Klassik, alte Weihnachtslieder) + Ruhezeit ----------
   Die KI fragt von sich aus, ob sie Musik anmachen soll. Bei Ja läuft ein Musiksender eine halbe Stunde lang.
   Riesiger Knopf „Musik aus“ über allem. Alle 10 Minuten wird die Musik leiser und die KI fragt kurz, ob sie weiterlaufen soll.
   Ruhezeit: Sagt sie, dass sie schlafen will, ist eine Stunde lang Ruhe – keine Angebote, keine Flugzeuge, keine Musik, keine Hinweise. */
(function () {
  var SENDER = {
    klassik: { name: "Klassische Musik", url: "https://stream.klassikradio.de/live/mp3-128/stream.klassikradio.de/", suche: "" },
    weihnachten: { name: "Alte Weihnachtslieder", url: "", suche: "weihnacht" }
  };
  var DAUER = 30 * 60000, FRAGE_ALLE = 10 * 60000;
  var css = document.createElement("style");
  css.textContent = "#dmBox{position:fixed;inset:0;z-index:9000;background:rgba(30,18,10,.9);display:none;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding:30px;text-align:center}" +
    "#dmBox.on{display:flex}#dmName{color:#fff8e8;font:900 40px Fraunces,Georgia,serif}#dmNote{font-size:110px;animation:dmw 2.4s ease-in-out infinite}@keyframes dmw{50%{transform:scale(1.12) rotate(-6deg)}}" +
    "#dmAus{background:#b3261e;color:#fff;border:6px solid #fff;border-radius:40px;font:900 52px Figtree,sans-serif;padding:34px 60px;min-width:70%;box-shadow:0 10px 30px rgba(0,0,0,.5)}#dmHinweis{color:#f3e3c8;font:600 22px Figtree,sans-serif}";
  document.head.appendChild(css);
  var box = document.createElement("div"); box.id = "dmBox";
  box.innerHTML = '<div id="dmNote">🎵</div><div id="dmName"></div><div id="dmAus" data-act="dmAus">■ Musik aus</div><div id="dmHinweis">Einfach hier tippen, dann ist sofort Ruhe.</div>';
  document.body.appendChild(box);
  var audio = new Audio(); audio.preload = "none";
  var start = 0, frageZuletzt = 0, art = "", leise = false, uhr = null;
  function $(i) { return document.getElementById(i); }
  function streamFuer(a) {
    var s = SENDER[a] || SENDER.klassik; if (s.url) return Promise.resolve(s.url);
    return fetch("https://de1.api.radio-browser.info/json/stations/search?name=" + encodeURIComponent(s.suche) + "&hidebroken=true&order=clickcount&reverse=true&limit=15")
      .then(function (r) { return r.json(); }).then(function (l) {
        var x = (l || []).filter(function (s) { return s.url_resolved && /^https:/.test(s.url_resolved) && /mp3|aac/i.test(s.codec || "mp3"); })[0];
        return x ? x.url_resolved : SENDER.klassik.url; }).catch(function () { return SENDER.klassik.url; });
  }
  window.dauermusikLaeuft = function () { return box.classList.contains("on"); };
  window.dauermusikStart = function (a) {
    art = a === "weihnachten" ? "weihnachten" : "klassik";
    if (window.ruheJetzt && ruheJetzt()) return false;
    try { if (typeof player !== "undefined" && player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    $("dmName").textContent = SENDER[art].name; box.classList.add("on"); start = frageZuletzt = Date.now(); leise = false;
    streamFuer(art).then(function (u) { if (!dauermusikLaeuft()) return; audio.src = u; audio.volume = 1; var p = audio.play(); if (p && p.catch) p.catch(function () {}); });
    clearInterval(uhr); uhr = setInterval(pruefen, 5000); return true;
  };
  window.dauermusikStopp = function () { clearInterval(uhr); box.classList.remove("on"); try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (e) {} };
  ACT.dmAus = function () { dauermusikStopp(); if (window.kiMessung) kiMessung("musik_aus", { nach: Math.round((Date.now() - start) / 60000) }); };
  if (typeof FERN_NO !== "undefined") FERN_NO.dmAus = 0;
  function pruefen() {
    if (!dauermusikLaeuft()) return;
    var ki = window.kiLaeuft && kiLaeuft();
    if (ki && !leise) { leise = true; audio.volume = 0.15; } else if (!ki && leise) { leise = false; audio.volume = 1; }   // spricht die KI, wird die Musik leise
    if (Date.now() - start > DAUER) { dauermusikStopp(); return; }                                                      // nach einer halben Stunde endet sie von selbst (spart Daten)
    if (!ki && Date.now() - frageZuletzt > FRAGE_ALLE) { frageZuletzt = Date.now();
      try { if (window.kiErzaehle) kiErzaehle("(Die Musik – " + SENDER[art].name + " – läuft jetzt seit " + Math.round((Date.now() - start) / 60000) + " Minuten. Frag sie ganz kurz und freundlich, in einem Satz, ob die Musik weiterlaufen soll. Sagt sie nein oder genug, ruf musik_aus auf. Sagt sie ja oder nichts, sag nichts weiter.)"); } catch (e) {} }
  }
  // Ruhezeit
  window.ruheJetzt = function () { try { return +localStorage.getItem("ruheBis") > Date.now(); } catch (e) { return false; } };
  window.ruheAn = function (minuten) { var m = Math.max(10, Math.min(240, +minuten || 60)); try { localStorage.setItem("ruheBis", Date.now() + m * 60000); } catch (e) {} dauermusikStopp(); return m; };
})();
