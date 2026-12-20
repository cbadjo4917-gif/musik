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
    "#kiRuhe canvas{width:min(52vmin,420px);height:min(52vmin,420px);border-radius:50%;background:radial-gradient(circle,rgba(15,23,42,.85),rgba(15,23,42,.55) 60%,rgba(15,23,42,0) 72%);transition:transform .7s cubic-bezier(.5,0,.3,1);will-change:transform}" +
    "#kiRuhe .krs{font:900 min(13vmin,110px)/1 system-ui,sans-serif;letter-spacing:.06em;padding:2.2vmin 7vmin;border-radius:3vmin;border:1vmin solid #fff;" +
      "background:#dc2626;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.45);animation:krsb .8s steps(1,end) infinite;transition:opacity .25s}" +
    "@keyframes krsb{50%{background:#fff;color:#dc2626;border-color:#dc2626}}" +
    "#kiRuhe small{font:700 min(4.2vmin,30px) system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6);transition:opacity .25s}" +
    /* Flug zum Knopf: Hintergrund wird frei, nur der Mund reist */
    "#kiRuhe.flug{background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none}#kiRuhe.flug .krs,#kiRuhe.flug small{opacity:0}" +
    "body.kiruhe #kiFloat{visibility:hidden!important}#kiFloat.kiangekommen{animation:kian .5s ease-out}@keyframes kian{40%{transform:scale(1.18)}}";
  document.head.appendChild(css);
  var o = document.createElement("div"); o.id = "kiRuhe"; o.setAttribute("role", "button"); o.setAttribute("aria-label", "Ruhe – die KI hört auf");
  o.innerHTML = '<canvas class="kiswarm" width="420" height="420"></canvas><div class="krs">RUHE</div><small>Antippen – dann ist die KI still</small>';
  document.body.appendChild(o);
  var mund = o.querySelector("canvas");
  function stopp(e) { if (e) { e.preventDefault(); e.stopPropagation(); } weg(true); try { if (window.ACT && ACT.kiStop) ACT.kiStop(); } catch (x) {} }
  o.addEventListener("pointerdown", stopp); o.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); });

  var KURZ = ["geld", "buch", "karte", "weltraum", "watch", "tvwatch", "lvplay", "lexart", "game", "photo", "gedicht", "post", "anrufen"], NIE = ["setup", "kbs"];
  function etwasOffen() { return !!document.querySelector("#liveZeig.on, #riesig.on, #themaFotos.on, #diashow.on, #hiKarte.on, #voegel.on, #kaZiel.on, .kazielover.on"); }
  function modus() { var c = typeof cur === "undefined" ? "home" : cur; if (NIE.indexOf(c) > -1 || document.querySelector("#nachtruhe.on")) return "nie"; return KURZ.indexOf(c) > -1 || etwasOffen() ? "kurz" : "voll"; }
  var an = false, fliegt = false, zuletzt = 0, seit = 0, kurzFertig = false, stille = 0;
  function her() { if (an || fliegt) return; an = true; seit = Date.now(); mund.style.transform = ""; o.classList.remove("flug"); document.body.classList.add("kiruhe"); o.classList.add("on"); requestAnimationFrame(function () { o.classList.add("sicht"); }); }
  function ende() { an = false; fliegt = false; o.classList.remove("on", "sicht", "flug"); mund.style.transform = ""; document.body.classList.remove("kiruhe"); }
  /* Der Mund wandert zum KI-Knopf unten */
  function weg(sofort) { if (!an || fliegt) return; var f = document.getElementById("kiFloat"), r = f && f.getBoundingClientRect();
    if (sofort || !r || !r.width || !/\bon\b/.test(f.className)) { o.classList.remove("sicht"); an = false; setTimeout(function () { if (!an) ende(); }, sofort ? 0 : 350); document.body.classList.remove("kiruhe"); return; }
    fliegt = true; var m = mund.getBoundingClientRect(), dx = r.left + r.width / 2 - (m.left + m.width / 2), dy = r.top + r.height / 2 - (m.top + m.height / 2), s = Math.max(0.12, Math.min(r.width, r.height) * 0.9 / m.width);
    o.classList.add("flug"); mund.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + s + ")";
    setTimeout(function () { ende(); if (f) { f.classList.add("kiangekommen"); setTimeout(function () { f.classList.remove("kiangekommen"); }, 550); } }, 720); }
  setInterval(function () {
    var f = document.getElementById("kiFloat"), spricht = !!(f && /\bspricht\b/.test(f.className)), m = modus(), jetzt = Date.now();
    if (spricht) { if (jetzt - zuletzt > 4000) kurzFertig = false; zuletzt = jetzt; }   // nach einer längeren Pause gilt es als neue Ansage
    if (m === "nie") { if (an) weg(true); return; }
    if (spricht && !an && !fliegt && (m === "voll" || !kurzFertig)) her();
    if (!an || fliegt) return;
    if (m === "kurz" && jetzt - seit > 2300) { kurzFertig = true; weg(); }          // nur kurz zeigen, dann zum Knopf
    else if (!spricht && jetzt - zuletzt > 1500) weg();                              // fertig gesprochen: zum Knopf
  }, 150);
})();
