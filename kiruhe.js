/* Spricht die KI, erscheint in der Mitte der sprechende Mund mit dem blinkenden Schild „Ruhe“; alles andere wird unscharf.
   Antippen (egal wo) → die KI hört sofort auf.
   • Auf normalen Seiten bleibt das, solange sie spricht.
   • Wo sie gerade etwas tun oder ansehen soll (Konto mit Geheimzahl, Buch, Karte, Spiel, ein gezeigtes Foto …), kommt der Mund nur KURZ in die Mitte.
   • Danach – und immer, wenn sie aufhört zu sprechen – wandert der Mund sichtbar nach unten zum KI-Knopf: So sieht man, wo die KI „wohnt“. */
(function () {
  if (window.VORSCHAU) return;
  var css = document.createElement("style");
  css.textContent =
    "#kiRuhe{position:fixed;inset:0;z-index:9850;display:none;flex-direction:column;align-items:center;justify-content:center;gap:2vmin;" +
      "background:rgba(10,15,30,.38);-webkit-backdrop-filter:blur(14px) saturate(.8);backdrop-filter:blur(14px) saturate(.8);opacity:0;transition:opacity .35s,background .5s;cursor:pointer;touch-action:manipulation}" +
    "#kiRuhe.on{display:flex}#kiRuhe.sicht{opacity:1}" +
    "#kiRuhe canvas{width:min(52vmin,420px);height:min(52vmin,420px);border-radius:50%;background:radial-gradient(circle,rgba(15,23,42,.85),rgba(15,23,42,.55) 60%,rgba(15,23,42,0) 72%);transition:transform .45s cubic-bezier(.4,0,.2,1);will-change:transform}" +
    "#kiRuhe .krs{font:900 min(13vmin,110px)/1 system-ui,sans-serif;letter-spacing:.06em;padding:2.2vmin 7vmin;border-radius:3vmin;border:1vmin solid #fff;" +
      "background:#dc2626;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.45);animation:krsb .8s steps(1,end) infinite;transition:opacity .25s}" +
    "@keyframes krsb{50%{background:#fff;color:#dc2626;border-color:#dc2626}}" +
    "#kiRuhe small{font:700 min(4.2vmin,30px) system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6);transition:opacity .25s}" +
    /* Flug zum Knopf: Hintergrund wird frei, nur der Mund reist */
    "#kiRuhe.flug{background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none;transition:background .3s}#kiRuhe.flug .krs,#kiRuhe.flug small{opacity:0;transition:opacity .12s}" +
    "#kiRuhe.flug canvas{background:radial-gradient(circle,rgba(250,204,21,.55),rgba(15,23,42,.85) 55%,rgba(15,23,42,0) 72%);box-shadow:0 0 0 6px rgba(250,204,21,.9),0 0 40px 10px rgba(250,204,21,.7)}" +
    ".kispur{position:fixed;z-index:9849;border-radius:50%;pointer-events:none;background:rgba(250,204,21,.55);box-shadow:0 0 18px rgba(250,204,21,.8);animation:kisp .5s ease-out forwards}@keyframes kisp{to{opacity:0;transform:scale(.3)}}" +
    "body.kiruhe #kiFloat{visibility:hidden!important}#kiFloat.kiangekommen{animation:kian .6s ease-out}@keyframes kian{0%{box-shadow:0 0 0 0 rgba(250,204,21,.9)}35%{transform:scale(1.25);box-shadow:0 0 0 18px rgba(250,204,21,.45)}100%{box-shadow:0 0 0 30px rgba(250,204,21,0)}}";
  document.head.appendChild(css);
  var o = document.createElement("div"); o.id = "kiRuhe"; o.setAttribute("role", "button"); o.setAttribute("aria-label", "Ruhe – die KI hört auf");
  o.innerHTML = '<canvas class="kiswarm" width="420" height="420"></canvas><div class="krs">RUHE</div><small>Antippen – dann ist die KI still</small>';
  document.body.appendChild(o);
  var mund = o.querySelector("canvas");
  function stopp(e) {
    // Liegt unter dem Finger ein „Zurück“, geht es sofort zurück (der Butler hört dabei auf) – nicht erst beim zweiten Tippen
    var ziel = null; if (e && document.elementsFromPoint && typeof findAct === "function") { var l = document.elementsFromPoint(e.clientX, e.clientY);
      for (var i = 0; i < l.length; i++) { if (o.contains(l[i])) continue; var z = findAct(l[i]); if (z) { if (window.istZurueckKnopf && istZurueckKnopf(z)) ziel = z; break; } } }
    if (e) { e.preventDefault(); e.stopPropagation(); }
    try { if (window.ACT && ACT.kiStop) ACT.kiStop(); } catch (x) {}
    if (ziel) { weg(true); try { fire(ziel); } catch (x) {} return; }
    if (window.klickSperre) klickSperre(700); weg(); }
  o.addEventListener("pointerdown", stopp); o.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); });

  var KURZ = ["geld", "buch", "karte", "weltraum", "lexart", "photo", "gedicht", "post", "anrufen"], NIE = ["setup", "kbs", "game", "watch", "tvwatch", "lvplay", "results"];   // Videos: nichts verdecken, „Zurück“ muss sofort gehen   // im Spiel: nichts verdecken, nur der blinkende Knopf am Rand
  function etwasOffen() { return !!document.querySelector("#liveZeig.on, #riesig.on, #themaFotos.on, #diashow.on, #hiKarte.on, #voegel.on, #kaZiel.on, .kazielover.on"); }
  function modus() { var c = typeof cur === "undefined" ? "home" : cur; if (NIE.indexOf(c) > -1 || document.querySelector("#nachtruhe.on")) return "nie"; return KURZ.indexOf(c) > -1 || etwasOffen() ? "kurz" : "voll"; }
  var an = false, fliegt = false, zuletzt = 0, seit = 0, kurzFertig = false, stille = 0;
  function her() { if (an || fliegt) return; an = true; seit = Date.now(); mund.style.transform = ""; o.classList.remove("flug"); document.body.classList.add("kiruhe"); o.classList.add("on"); requestAnimationFrame(function () { o.classList.add("sicht"); }); }
  function ende() { an = false; fliegt = false; o.classList.remove("on", "sicht", "flug"); mund.style.transform = ""; document.body.classList.remove("kiruhe"); }
  /* Der Mund wandert zum KI-Knopf unten */
  function weg(sofort) { if (!an || fliegt) return; var f = document.getElementById("kiFloat"); if (f) f.style.visibility = "visible"; var r = f && f.getBoundingClientRect();
    if (!r || !r.width) r = { left: innerWidth - 150, top: innerHeight - 90, width: 120, height: 70 };
    if (sofort) { o.classList.remove("sicht"); an = false; setTimeout(function () { if (!an) ende(); }, sofort ? 0 : 350); document.body.classList.remove("kiruhe"); return; }
    fliegt = true; var m = mund.getBoundingClientRect(), dx = r.left + r.width / 2 - (m.left + m.width / 2), dy = r.top + r.height / 2 - (m.top + m.height / 2), s = Math.max(0.12, Math.min(r.width, r.height) * 0.9 / m.width);
    o.classList.add("flug"); document.body.classList.remove("kiruhe"); mund.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + s + ")";
    // leuchtende Spur auf dem Weg, damit man sieht, wohin der Mund geht
    var cx = m.left + m.width / 2, cy = m.top + m.height / 2; for (var k = 1; k <= 6; k++) (function (k) { setTimeout(function () { var q = k / 7, e = document.createElement("i"), d = Math.max(16, m.width * (1 - q * 0.85) * 0.45);
      e.className = "kispur"; e.style.cssText = "left:" + (cx + dx * q * q - d / 2) + "px;top:" + (cy + dy * q * q - d / 2) + "px;width:" + d + "px;height:" + d + "px"; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 520); }, k * 60); })(k);
    setTimeout(function () { ende(); if (f) { f.style.visibility = ""; f.classList.add("kiangekommen"); setTimeout(function () { f.classList.remove("kiangekommen"); }, 650); } }, 470); }
  setInterval(function () {
    var f = document.getElementById("kiFloat"), spricht = !!(f && /\bspricht\b/.test(f.className)), m = modus(), jetzt = Date.now();
    if (spricht) { if (jetzt - zuletzt > 4000) kurzFertig = false; zuletzt = jetzt; }   // nach einer längeren Pause gilt es als neue Ansage
    if (m === "nie") { if (an) weg(true); return; }
    if (spricht && !an && !fliegt && (m === "voll" || !kurzFertig)) her();
    if (!an || fliegt) return;
    if (m === "kurz" && jetzt - seit > 1800) { kurzFertig = true; weg(); }          // nur kurz zeigen, dann zum Knopf
    else if (!spricht && jetzt - zuletzt > 700) weg();                              // fertig gesprochen: zum Knopf
  }, 100);
})();
