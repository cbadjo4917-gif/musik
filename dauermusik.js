/* ---------- Musik zum Zuhören (Klassik, alte Weihnachtslieder) + Ruhezeit ----------
   Von selbst: Hat sie das iPad 2 Stunden lang nicht benutzt (weder angetippt noch mit der KI gesprochen), startet alle 15 Minuten
   10 Minuten Musik – ohne Nachfrage, mit kurzer Ansage. Tippt sie auf „Musik aus“, ist das Benutzung: dann 2 Stunden keine Musik von selbst.
   Auf Wunsch über die KI (musik_laufen_lassen) läuft ein Musiksender eine halbe Stunde lang.
   Riesiger Knopf „Musik aus“ über allem. Alle 10 Minuten wird die Musik leiser und die KI fragt kurz, ob sie weiterlaufen soll.
   Ruhezeit: Sagt sie, dass sie schlafen will, ist eine Stunde lang Ruhe – keine Angebote, keine Flugzeuge, keine Musik, keine Hinweise. */
(function () {
  var SENDER = {
    klassik: { name: "Klassische Musik", url: "https://stream.klassikradio.de/live/mp3-128/stream.klassikradio.de/", suche: "" },
    weihnachten: { name: "Alte Weihnachtslieder", url: "", suche: "weihnacht" }
  };
  var DAUER = 30 * 60000, FRAGE_ALLE = 10 * 60000, dauer = DAUER, vonSelbst = false;
  var UNBENUTZT = 120 * 60000, TAKT = 15 * 60000, LAENGE = 10 * 60000, frageAbstand = 2 * 60000;
  // Takt der Musik von selbst stellt sich ein: schaltet sie schnell aus → größere Abstände (bis 60 Min.); läuft die Musik durch → wieder enger (bis 15 Min.)
  function takt() { try { return +localStorage.getItem("musikTakt") || TAKT; } catch (e) { return TAKT; } }
  function taktSetzen(t) { try { localStorage.setItem("musikTakt", Math.round(Math.max(TAKT, Math.min(60 * 60000, t)))); } catch (e) {} }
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
  window.dauermusikStart = function (a, selbst) {
    art = a === "weihnachten" ? "weihnachten" : "klassik"; vonSelbst = !!selbst; dauer = selbst ? LAENGE : DAUER;
    if (window.ruheJetzt && ruheJetzt()) return false;
    try { if (typeof player !== "undefined" && player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    $("dmName").textContent = SENDER[art].name; box.classList.add("on"); start = frageZuletzt = Date.now(); leise = false; frageAbstand = 2 * 60000;
    streamFuer(art).then(function (u) { if (!dauermusikLaeuft()) return; audio.src = u; audio.volume = 1; if (window.vollLaut) vollLaut(); var p = audio.play(); if (p && p.catch) p.catch(function () {}); });
    clearInterval(uhr); uhr = setInterval(pruefen, 5000); if (window.statusSenden) setTimeout(statusSenden, 1500); return true;
  };
  window.dauermusikStopp = function () { var war = box.classList.contains("on"); clearInterval(uhr); box.classList.remove("on"); if (war && window.statusSenden) setTimeout(statusSenden, 1500); try { audio.pause(); audio.removeAttribute("src"); audio.load(); } catch (e) {} };
  ACT.dmAus = function () { if (window.verlauf) verlauf("musik", "Musik ausgeschaltet nach " + Math.round((Date.now() - start) / 60000) + " Min."); if (vonSelbst && Date.now() - start < 5 * 60000) taktSetzen(takt() * 1.5); dauermusikStopp(); try { localStorage.setItem("angefasst", Date.now()); } catch (e) {} if (window.kiMessung) kiMessung("musik_aus", { nach: Math.round((Date.now() - start) / 60000) }); };
  // nach dem Ausschalten der Musik von selbst: die KI fragt, was sie stattdessen möchte (der Tipp ist eine Berührung – die KI darf sprechen)
  var _dmAus = ACT.dmAus; ACT.dmAus = function (a) { var warSelbst = vonSelbst, lief = dauermusikLaeuft(), war = art; _dmAus();
    if (a === "fern" || !lief || !warSelbst || (window.ruheJetzt && ruheJetzt())) return;
    try { if (window.kiErzaehle) kiErzaehle("(Sie hat die Musik (" + SENDER[war].name + "), die von selbst lief, gerade ausgeschaltet. Frag sie kurz und herzlich, in ein, zwei Sätzen, was sie stattdessen möchte: " +
      "zum Beispiel ihren Kontostand sehen, etwas anderes machen (ein Spiel, ein Gedicht, einen Film, die Post) – oder ob die Musik doch weiterlaufen soll. " +
      "Je nach Antwort: Kontostand → app_oeffnen mit bereich „konto“; Musik wieder an → musik_laufen_lassen (art „" + war + "“); etwas anderes → passend öffnen. Will sie einfach Ruhe, nimm es freundlich hin.)"); } catch (e) {} };
  ACT.dmStart = function (a) { if (window.verlauf) verlauf("musik", "Musik vom Cockpit gestartet"); try { localStorage.setItem("musikSelbst", Date.now()); } catch (e) {} dauermusikStart(a, true); };
  // vom Cockpit: sofort alles still – Musik, Radio, Film/Video, Vorlesen, KI (ohne Rückfrage der KI)
  ACT.allesStill = function () {
    try { dauermusikStopp(); } catch (e) {} try { if (window.radioAus) radioAus(); } catch (e) {}
    try { if (typeof player !== "undefined" && player) { if (player.stopVideo) player.stopVideo(); else if (player.pauseVideo) player.pauseVideo(); } } catch (e) {}
    try { document.querySelectorAll("audio,video").forEach(function (m) { try { m.pause(); } catch (e) {} }); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {} try { if (window.kiBeenden && window.kiLaeuft && kiLaeuft()) kiBeenden(); } catch (e) {}
    if (["watch", "tvwatch", "lvplay", "weltraum", "radio"].indexOf(cur) > -1) show("home");
    if (window.verlauf) verlauf("cockpit", "Vom Cockpit: alles still (Musik/Film/Radio aus)");
  };
  if (typeof FERN_NO !== "undefined") FERN_NO.dmAus = 0;
  // einmalig nach dem Update: gleich anfangen, statt 2 Stunden zu warten
  setTimeout(function () { try { if (localStorage.getItem("musikErststart") || !window.ECHT_GERAET) return; localStorage.setItem("musikErststart", "1"); localStorage.setItem("angefasst", Date.now() - 3 * 3600000); localStorage.removeItem("musikSelbst"); vonSelbstPruefen(); } catch (e) {} }, 30000);
  function pruefen() {
    if (!dauermusikLaeuft()) return;
    var ki = window.kiLaeuft && kiLaeuft();
    if (ki && !leise) { leise = true; audio.volume = 0.15; } else if (!ki && leise) { leise = false; audio.volume = 1; }   // spricht die KI, wird die Musik leise
    if (Date.now() - start > dauer) { if (vonSelbst) taktSetzen(takt() * 0.8); dauermusikStopp(); return; }                                                      // nach einer halben Stunde endet sie von selbst (spart Daten)
    if (!ki && Date.now() - frageZuletzt > frageAbstand) { frageZuletzt = Date.now(); frageAbstand = Math.min(10 * 60000, frageAbstand * 2);   // 2, 4, 8, 10 … Minuten: stellt sich selbst ein, damit es nicht nervt
      try { if (window.kiErzaehle) kiErzaehle("(Die Musik – " + SENDER[art].name + " – läuft jetzt seit " + Math.round((Date.now() - start) / 60000) + " Minuten. Frag sie ganz kurz und freundlich, in einem Satz, ob die Musik weiterlaufen soll. Sagt sie nein oder genug, ruf musik_aus auf. Sagt sie ja oder nichts, sag nichts weiter.)"); } catch (e) {} }
  }
  // von selbst: nach 2 Stunden ohne Benutzung alle 15 Minuten 10 Minuten Musik
  function vonSelbstPruefen() {
    var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}") || {}; } catch (e) {}
    if (a.musikVonSelbst !== true ||   /* von selbst Musik: nur noch, wenn im Cockpit ausdrücklich eingeschaltet */ dauermusikLaeuft() || (window.ruheJetzt && ruheJetzt())) return;
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes(); if (m < 9 * 60 || m > 19 * 60 + 50) return;
    var essen = [a.mittag || "12:00", a.abend || "18:00"].some(function (z) { var p = z.split(":"), s = +p[0] * 60 + (+p[1] || 0); return m >= s - 5 && m < s + 60; }); if (essen) return;   // beim Essen ist sie nicht da
    var nr = document.getElementById("nachtruhe"); if (nr && nr.classList.contains("on")) return;
    if (window.VORSCHAU) return;   // in der Cockpit-Vorschau nie von selbst Musik
    if ((window.laeuftEtwas && laeuftEtwas()) || (window.kiLaeuft && kiLaeuft()) || ["game", "kbs", "confirm"].indexOf(cur) > -1) return;
    var angefasst = 0, zuletzt = 0; try { angefasst = +localStorage.getItem("angefasst") || 0; zuletzt = +localStorage.getItem("musikSelbst") || 0; } catch (e) {}
    if (!angefasst) { try { localStorage.setItem("angefasst", Date.now()); } catch (e) {} return; }
    if (Date.now() - angefasst < UNBENUTZT || Date.now() - zuletzt < takt()) return;
    try { localStorage.setItem("musikSelbst", Date.now()); } catch (e) {}
    var weihn = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6), art2 = weihn && Math.random() < 0.6 ? "weihnachten" : "klassik";
    if (!dauermusikStart(art2, true)) return;
    if (window.verlauf) verlauf("musik", "Musik von selbst gestartet: " + SENDER[art2].name);
    var satz = (art2 === "weihnachten" ? "Ich mache Ihnen ein paar schöne alte Weihnachtslieder an." : "Ich mache Ihnen ein bisschen schöne Musik an.") + " Wenn Sie lieber Ruhe möchten, tippen Sie einfach auf den roten Knopf.";
    setTimeout(function () { if (!dauermusikLaeuft()) return; audio.volume = 0.2; if (window.kiVorlesen && kiVorlesen(satz)) {} else if (window.sag) sag(satz);
      setTimeout(function () { if (dauermusikLaeuft() && !(window.kiLaeuft && kiLaeuft())) audio.volume = 1; }, 7000); }, 2500);
  }
  window.__musikSelbstPruefen = vonSelbstPruefen; setInterval(function () { try { vonSelbstPruefen(); } catch (e) {} }, 60000);
  // Ruhezeit
  window.ruheJetzt = function () { try { return +localStorage.getItem("ruheBis") > Date.now(); } catch (e) { return false; } };
  window.ruheAn = function (minuten) { var m = Math.max(10, Math.min(240, +minuten || 60)); if (window.verlauf) verlauf("ruhe", "Ruhezeit für " + m + " Min. (sie wollte schlafen)"); try { localStorage.setItem("ruheBis", Date.now() + m * 60000); } catch (e) {} dauermusikStopp(); return m; };
})();
