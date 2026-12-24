/* ---------- Feinschliff für eine 95-jährige Nutzerin (Design-Check Dezember) ----------
   Größere Schrift an den wenigen kleinen Stellen, klare KI-Kachel, weniger Auswahl auf einen Blick,
   nur ein Zurück-Knopf, deutliche Rückmeldung auf jeden Tipp, einfache Spiele zuerst. */
(function () {
  var css = document.createElement("style");
  css.textContent =
    /* 1 KI-Kachel: klar als Knopf erkennbar, Schrift immer lesbar */
    "body:not(.mitte) #home .ht.c13{background:radial-gradient(120% 140% at 18% 45%,#27407a 0%,#16264d 45%,#0a1128 100%)!important;border:none!important;border-radius:28px!important;overflow:hidden!important;" +
    "box-shadow:0 10px 26px rgba(10,17,40,.45),0 0 0 3px rgba(125,211,252,.35) inset!important;animation:kiglanz 4.5s ease-in-out infinite}" +
    "@keyframes kiglanz{0%,100%{box-shadow:0 10px 26px rgba(10,17,40,.45),0 0 0 3px rgba(125,211,252,.30) inset}50%{box-shadow:0 12px 34px rgba(56,189,248,.45),0 0 0 4px rgba(125,211,252,.75) inset}}" +
    "body:not(.mitte) #home .ht.c13 .kt{color:#fff!important;text-shadow:0 2px 6px rgba(0,0,0,.5)!important;font-size:clamp(26px,4.2vw,40px)!important;line-height:1.1}" +
    "body:not(.mitte) #home .ht.c13 .ks{color:#cfe6ff!important;text-shadow:none!important;font-size:clamp(17px,2.5vw,23px)!important;max-height:none!important;white-space:normal!important;overflow:visible!important;line-height:1.2}" +
    "body:not(.mitte) #home .ht.c13 .ic canvas{width:calc(var(--rh,100px)*1.15)!important;height:calc(var(--rh,100px)*1.15)!important;max-width:44vw;max-height:44vw}" +
    /* Mund genau in der Mitte: links „Hier tippen“, rechts „Ihr Butler hilft“ */
    "body:not(.mitte) #home .ht.c13{display:grid!important;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)!important;grid-template-rows:1fr!important;align-items:center!important;column-gap:clamp(10px,2vw,24px)!important;padding:0 18px!important;text-align:center}" +
    "body:not(.mitte) #home .ht.c13 .ic{grid-column:2!important;grid-row:1!important}" +
    "body:not(.mitte) #home .ht.c13 .kt{grid-column:1!important;grid-row:1!important;align-self:center!important;text-align:right!important}" +
    "body:not(.mitte) #home .ht.c13 .ks{grid-column:3!important;grid-row:1!important;align-self:center!important;text-align:left!important;margin:0!important}" +
    "body:not(.mitte) #home .ht.c13.sagt .kt{color:#ffd400!important}" +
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

  /* 6 Musik wie ein Buch: jede Gruppe ist eine Seite. Blättern mit den großen Pfeil-Knöpfen oder durch Wischen;
     die nächste Seite schaut rechts schon ein Stück hervor, damit man sieht, dass es weitergeht. */
  function buch(secId) {
    var sec = document.getElementById(secId); if (!sec || sec.querySelector(".buch")) return;
    var gruppen = [].filter.call(sec.querySelectorAll(".tiles"), function (t) { return t.children.length && !t.closest(".buch"); }); if (gruppen.length < 2) return;
    var wrap = document.createElement("div"); wrap.className = "buch"; gruppen[0].parentNode.insertBefore(wrap, gruppen[0].previousElementSibling && gruppen[0].previousElementSibling.tagName === "H2" ? gruppen[0].previousElementSibling : gruppen[0]);
    var seiten = [];
    gruppen.forEach(function (g) { var h = g.previousElementSibling && g.previousElementSibling.tagName === "H2" ? g.previousElementSibling : null, titel = h ? h.textContent.replace(/^[^\wÄÖÜäöü]+/, "").trim() : "", k = [].slice.call(g.children);
      for (var i = 0; i < k.length; i += 8) { var s = document.createElement("div"); s.className = "bseite"; var t = document.createElement("div"); t.className = "tiles";
        k.slice(i, i + 8).forEach(function (e) { t.appendChild(e); }); s.appendChild(t); s.setAttribute("data-titel", titel + (k.length > 8 ? " (" + (i / 8 + 1) + ")" : "")); wrap.appendChild(s); seiten.push(s); }
      if (h) h.remove(); g.remove(); });
    var nav = document.createElement("div"); nav.className = "bnav";
    nav.innerHTML = '<div class="bpf" data-act="buchBl" data-a="' + secId + '" data-b="-1">◀</div><div class="bmit"><b></b><span class="bpunkte"></span></div><div class="bpf" data-act="buchBl" data-a="' + secId + '" data-b="1">▶</div>';
    wrap.parentNode.insertBefore(nav, wrap);
    var punkte = nav.querySelector(".bpunkte"); seiten.forEach(function () { punkte.appendChild(document.createElement("i")); });
    function stand() { var i = Math.round(wrap.scrollLeft / Math.max(1, seiten[0].offsetWidth + 12)); i = Math.max(0, Math.min(seiten.length - 1, i)); wrap._i = i;
      nav.querySelector("b").textContent = seiten[i].getAttribute("data-titel"); [].forEach.call(punkte.children, function (p, k) { p.className = k === i ? "an" : ""; });
      nav.children[0].classList.toggle("aus", i === 0); nav.children[2].classList.toggle("aus", i === seiten.length - 1); }
    wrap.addEventListener("scroll", function () { clearTimeout(wrap._t); wrap._t = setTimeout(stand, 60); }, { passive: true });
    wrap._gehe = function (d) { var i = Math.max(0, Math.min(seiten.length - 1, (wrap._i || 0) + d)); try { wrap.scrollTo({ left: seiten[i].offsetLeft - wrap.offsetLeft, behavior: "smooth" }); } catch (e) { wrap.scrollLeft = seiten[i].offsetLeft - wrap.offsetLeft; } };
    stand();
    // beim ersten Öffnen kurz zeigen, dass sich die Seite bewegen lässt
    setTimeout(function () { if (wrap.scrollLeft < 4) anteasern(wrap); }, 900);
  }
  /* Von selbst: nach 5 Sekunden Ruhe kurz anblättern (zeigen, dass es weitergeht), nach 12 Sekunden Ruhe eine Seite weiter.
     Jede Berührung setzt das zurück; während die Seite sich bewegt, zählt ein Tipp nicht (sonst träfe sie die falsche Kachel). */
  var buchRuhe = Date.now(), buchSchritt = Date.now(), buchAngeteast = false;
  ["pointerdown", "touchstart"].forEach(function (e) { document.addEventListener(e, function () { buchRuhe = Date.now(); buchSchritt = Date.now(); buchAngeteast = false; }, { passive: true, capture: true }); });
  setInterval(function () {
    if (typeof cur === "undefined" || cur !== "musik" || document.hidden || (window.kiLaeuft && kiLaeuft())) { buchRuhe = buchSchritt = Date.now(); return; }
    var w = document.querySelector("#musik .buch"); if (!w || !w._gehe) return;
    var j = Date.now(), seiten = w.querySelectorAll(".bseite").length;
    if (!buchAngeteast && j - buchSchritt > 5000) { buchAngeteast = true; window.tippSperreBis = j + 900;
      anteasern(w); }
    if (j - buchRuhe > 12000 && j - buchSchritt > 12000) { buchSchritt = j; buchAngeteast = false; window.tippSperreBis = j + 900;
      if ((w._i || 0) >= seiten - 1) { try { w.scrollTo({ left: 0, behavior: "smooth" }); } catch (e) { w.scrollLeft = 0; } } else w._gehe(1); }
  }, 1000);
  // kurz ein Stück weiterziehen und zurück – wie das Anheben einer Buchseite (Einrasten dabei kurz aus, sonst springt es sofort zurück)
  function anteasern(w) { if (w._teast) return; w._teast = true; var x = w.scrollLeft; w.style.scrollSnapType = "none";
    try { w.scrollTo({ left: x + 90, behavior: "smooth" }); } catch (e) { w.scrollLeft = x + 90; }
    setTimeout(function () { try { w.scrollTo({ left: x, behavior: "smooth" }); } catch (e) { w.scrollLeft = x; } }, 650);
    setTimeout(function () { w.style.scrollSnapType = ""; w._teast = false; }, 1400); }
  ACT.buchBl = function (id, d) { var w = document.querySelector("#" + id + " .buch"); if (w && w._gehe) w._gehe(+d); };
  var bcss = document.createElement("style");
  bcss.textContent = ".buch{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:2px 2px 10px;margin:0 -2px}.buch::-webkit-scrollbar{display:none}" +
    ".bseite{flex:0 0 90%;scroll-snap-align:start;min-width:0}.bseite:only-child{flex-basis:100%}" +
    ".bnav{display:grid;grid-template-columns:84px 1fr 84px;gap:10px;align-items:center;margin:12px 0 10px}" +
    ".bpf{height:72px;border-radius:18px;background:#ffd400;border:4px solid #17201d;box-shadow:0 4px 0 #17201d;font-size:34px;font-weight:900;color:#17201d;display:flex;align-items:center;justify-content:center}" +
    ".bnav .bpf[data-b=\"1\"]:not(.aus){animation:bpuls 2.4s ease-in-out infinite}@keyframes bpuls{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}" +
    ".bpf.aus{opacity:.25;pointer-events:none;box-shadow:none}.bmit{text-align:center;min-width:0}.bmit b{display:block;font-size:clamp(22px,3.4vw,30px);font-weight:900;line-height:1.15;color:#17201d;font-family:Fraunces,Georgia,serif}" +
    "body.minimal .bmit b{font-family:inherit}.bpunkte{display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap}.bpunkte i{width:14px;height:14px;border-radius:50%;background:#cfc3a8}.bpunkte i.an{background:#17201d;transform:scale(1.25)}";
  document.head.appendChild(bcss);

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

  var _show = show; show = function (id) { _show(id); if (id === "musik") buch("musik"); if (id === "spiele") spiele(); };
  spiele();
})();
