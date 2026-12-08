/* ---------- Feinschliff für eine 95-jährige Nutzerin (Design-Check Dezember) ----------
   Größere Schrift an den wenigen kleinen Stellen, klare KI-Kachel, weniger Auswahl auf einen Blick,
   nur ein Zurück-Knopf, deutliche Rückmeldung auf jeden Tipp, einfache Spiele zuerst. */
(function () {
  var css = document.createElement("style");
  css.textContent =
    /* 1 KI-Kachel: klar als Knopf erkennbar, Schrift immer lesbar */
    "body.retro:not(.mitte) #home .ht.c13{background:#fff8e8!important;border:4px solid #3b2314!important;box-shadow:0 6px 0 #3b2314!important;border-radius:22px!important;overflow:hidden!important}" +
    "body.minimal #home .ht.c13{background:#fff!important;border:3px solid #17201d!important;box-shadow:0 4px 0 #17201d!important;border-radius:22px!important;overflow:hidden!important}body.minimal #home .ht.c13 .kt{color:#3b1d6e!important;font-size:clamp(24px,3.6vw,34px)!important}body.minimal #home .ht.c13 .ks{color:#333!important;font-size:clamp(19px,2.4vw,22px)!important}" +
    "body.retro:not(.mitte) #home .ht.c13 .kt{color:#3b1d6e!important;text-shadow:none!important;font-size:clamp(24px,3.6vw,34px)!important}body.retro:not(.mitte) #home .ht.c13 .ks{color:#3b2314!important;text-shadow:none!important;font-size:clamp(19px,2.4vw,22px)!important}" +
    "#home .ht.c13.sagt .kt{color:#b3121b!important}" +
    /* 4 Startseite: Bilder und Schrift in den Kacheln größer (der Platz ist da) */
    "@media (min-width:700px){#home .ht:not(.c13){font-size:clamp(22px,calc(var(--rh,100px)*.1),30px)!important;-webkit-hyphens:auto;hyphens:auto;line-height:1.1}#home .ht:not(.c13) .ic{width:clamp(60px,calc(var(--rh,100px)*.46),150px)!important;height:clamp(60px,calc(var(--rh,100px)*.46),150px)!important}}" +
    /* 5 Fernsehen: Sender und laufende Sendung groß */
    "body.retro #tvTiles .tile{font-size:30px!important}body.minimal #tvTiles .tile{font-size:24px!important}#tvTiles .tile .tvnow,#tvTiles .tile small{font-size:21px!important;line-height:1.25;color:#5a3418!important}.tvprev i{font-size:14px!important;padding:2px 7px!important}body.minimal #tvTiles .tile .tvnow,body.minimal #tvTiles .tile small{font-size:18px!important}" +
    "#tv .big small{font-size:19px!important;opacity:1!important}" +
    /* 7 Beschriftungen nie unter 18 px */
    ".big small{font-size:18px}.radioknopf small,.mappe small{font-size:19px!important}#xpBox small,#xpBox .xpt{font-size:19px!important}" +
    /* 8 Suchfeld: dunkle Schrift, Lupe davor */
    ".sbtext{color:#17201d!important;font-weight:700}body.retro .sbtext:before{content:'';display:inline-block;width:26px;height:26px;margin-right:8px;vertical-align:-4px;background:no-repeat center/contain url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2317201d' stroke-width='3' stroke-linecap='round'%3E%3Ccircle cx='10' cy='10' r='6.5'/%3E%3Cpath d='M15 15l6 6'/%3E%3C/svg%3E\")}" +
    /* 9 „Frag mich“-Zeile weg: der KI-Mund ist ohnehin auf jeder Seite */
    ".kihier{display:none!important}" +
    /* 10 nur ein Zurück-Knopf: der unten links */
    "body:has(#fback.on) .screen.active > .big.back,body:has(#fback.on) .screen.active > .kopf > .big.back{display:none!important}" +
    /* 13 Startseite: Lautstärke-Hinweis lesbar, Versionsnummer unsichtbar (5× tippen geht weiter) */
    "#home .hvol{font-size:18px!important;color:#3b2314!important}#home .ver{opacity:0;min-height:26px}" +
    /* 14 Karte: Namen und Umschalter größer */
    ".kaname{font-size:21px!important}.kzname{font-size:19px!important}.kaart div{font-size:21px!important;padding:16px 18px!important;min-height:58px;display:flex;align-items:center}" +
    "#lesen .lkopf small{font-size:18px!important}#geld .kbar small,#kPin .kbar small{font-size:18px!important}#xpBox *{font-size:max(1em,18px)}" +
    /* 16 deutliche Rückmeldung beim Tippen */
    ".pressed{transform:translateY(3px) scale(.96)!important;filter:brightness(.78) saturate(1.3)!important;outline:5px solid #ffd400;outline-offset:2px}" +
    /* 6 weniger auf einen Blick */
    ".feinZu{display:none!important}.feinMehr{margin-top:14px;background:#fff8e8!important;color:#3b2314!important;border:4px dashed #3b2314!important;box-shadow:none!important}";
  document.head.appendChild(css);

  /* 16 leiser Klick bei jedem Tipp auf einen Knopf (nicht während Videos oder KI-Gespräch) */
  var kctx = null, letzterKlick = 0;
  function klick() {
    var j = Date.now(); if (j - letzterKlick < 120) return; letzterKlick = j;
    if (typeof cur !== "undefined" && (cur === "watch" || cur === "tvwatch" || cur === "lvplay")) return; if (window.kiLaeuft && kiLaeuft()) return;
    try { kctx = kctx || window.kiAudio || new (window.AudioContext || window.webkitAudioContext)(); if (kctx.state === "suspended") kctx.resume();
      var o = kctx.createOscillator(), g = kctx.createGain(), t = kctx.currentTime; o.type = "sine"; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(520, t + .05);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(g); g.connect(kctx.destination); o.start(t); o.stop(t + .08); } catch (e) {}
  }
  document.addEventListener("pointerup", function (e) { if (typeof findAct === "function" && findAct(e.target) && !(e.target.closest && e.target.closest(".kb, .sud, .tet"))) klick(); }, true);

  /* 6 Musik: zuerst höchstens 8 Kacheln, der Rest hinter „Mehr Musik anzeigen“ */
  function kuerzen(secId, max, text) {
    var sec = document.getElementById(secId); if (!sec) return;
    var alt = sec.querySelector(".feinMehr"); if (alt) alt.remove(); [].forEach.call(sec.querySelectorAll(".feinZu"), function (e) { e.classList.remove("feinZu"); });
    var gruppen = [].filter.call(sec.querySelectorAll(".tiles"), function (t) { return t.id !== "lvTiles" && t.children.length; }), n = 0, zu = [], letzte = null;
    gruppen.forEach(function (g) { if (n > 0 && n + g.children.length > max) { zu.push(g); var h = g.previousElementSibling; if (h && h.tagName === "H2") zu.push(h); } else { n += g.children.length; letzte = g; } });
    if (!zu.length || !letzte) return;
    zu.forEach(function (e) { e.classList.add("feinZu"); });
    var m = document.createElement("div"); m.className = "big feinMehr"; m.setAttribute("data-act", "feinMehr"); m.setAttribute("data-a", secId); m.textContent = text + " ↓"; letzte.parentNode.insertBefore(m, letzte.nextSibling);
  }
  ACT.feinMehr = function (id) { var sec = document.getElementById(id); [].forEach.call(sec.querySelectorAll(".feinZu"), function (e) { e.classList.remove("feinZu"); }); var m = sec.querySelector(".feinMehr"); if (m) m.remove(); };

  /* 15 Spiele: einfache zuerst; im Cockpit lassen sich die schwierigen ausblenden */
  var EINFACH = ["Memory", "Vogelquiz", "Sprichwörter", "Musik-Quiz", "Drei gewinnt", "Wort raten", "Hauptstädte", "Vier gewinnt"], SCHWER = ["Tetris", "Sudoku", "Schiebepuzzle", "Buchstabensalat", "Kopfrechnen", "Englisch"];
  function spiele() {
    var g = document.getElementById("gameTiles"); if (!g) return; var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {}
    var k = [].slice.call(g.children), name = function (e) { for (var i = 0; i < EINFACH.length + SCHWER.length; i++) { var n = EINFACH.concat(SCHWER)[i]; if (e.textContent.indexOf(n) > -1) return n; } return ""; };
    k.sort(function (p, q) { var x = EINFACH.concat(SCHWER).indexOf(name(p)), y = EINFACH.concat(SCHWER).indexOf(name(q)); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }).forEach(function (e) { g.appendChild(e);
      e.style.display = a.spieleEinfach && SCHWER.indexOf(name(e)) > -1 ? "none" : ""; });
  }

  /* 12 Farben mit fester Bedeutung: Grün heißt „los / abspielen“. „Zufälliger Fakt“ wird blau wie die anderen Lexikon-Knöpfe */
  var lf = document.getElementById("lexFactBtn"); if (lf) { lf.classList.remove("green"); lf.style.background = "#1d4f91"; lf.style.color = "#fff"; }

  var _show = show; show = function (id) { _show(id); if (id === "musik") kuerzen("musik", 8, "Mehr Musik anzeigen"); if (id === "spiele") spiele(); };
  spiele();
})();
