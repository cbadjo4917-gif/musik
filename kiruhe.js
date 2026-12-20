/* Spricht die KI, wird alles andere unscharf. In der Mitte: der sprechende Mund und ein blinkendes Schild „Ruhe“.
   Antippen (egal wo) → die KI hört sofort auf.
   Ausnahmen: Wenn sie gerade etwas Bestimmtes anschaut (Foto von der Familie, Riesig-Anzeige, Konto, Buch, Karte, Film …),
   bleibt das sichtbar – dann gibt es wie bisher nur den blinkenden Stopp-Knopf. */
(function () {
  if (window.VORSCHAU) return;
  var css = document.createElement("style");
  css.textContent =
    "#kiRuhe{position:fixed;inset:0;z-index:9850;display:none;flex-direction:column;align-items:center;justify-content:center;gap:2vmin;" +
      "background:rgba(10,15,30,.38);-webkit-backdrop-filter:blur(14px) saturate(.8);backdrop-filter:blur(14px) saturate(.8);opacity:0;transition:opacity .35s;cursor:pointer;touch-action:manipulation}" +
    "#kiRuhe.on{display:flex}#kiRuhe.sicht{opacity:1}" +
    "#kiRuhe canvas{width:min(52vmin,420px);height:min(52vmin,420px);border-radius:50%;background:radial-gradient(circle,rgba(15,23,42,.85),rgba(15,23,42,.55) 60%,rgba(15,23,42,0) 72%)}" +
    "#kiRuhe .krs{font:900 min(13vmin,110px)/1 system-ui,sans-serif;letter-spacing:.06em;padding:2.2vmin 7vmin;border-radius:3vmin;border:1vmin solid #fff;" +
      "background:#dc2626;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.45);animation:krsb .8s steps(1,end) infinite}" +
    "@keyframes krsb{50%{background:#fff;color:#dc2626;border-color:#dc2626}}" +
    "#kiRuhe small{font:700 min(4.2vmin,30px) system-ui,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6)}" +
    "body.kiruhe #kiFloat{visibility:hidden!important}";
  document.head.appendChild(css);
  var o = document.createElement("div"); o.id = "kiRuhe"; o.setAttribute("role", "button"); o.setAttribute("aria-label", "Ruhe – die KI hört auf");
  o.innerHTML = '<canvas class="kiswarm" width="420" height="420"></canvas><div class="krs">RUHE</div><small>Antippen – dann ist die KI still</small>';
  document.body.appendChild(o);
  function stopp(e) { if (e) { e.preventDefault(); e.stopPropagation(); } weg(true); try { if (window.ACT && ACT.kiStop) ACT.kiStop(); } catch (x) {} }
  o.addEventListener("pointerdown", stopp); o.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); });

  var NICHT = ["geld", "buch", "karte", "weltraum", "watch", "tvwatch", "lvplay", "lexart", "game", "photo", "setup", "kbs"];
  function etwasOffen() { return [].some.call(document.querySelectorAll("#liveZeig.on, #riesig.on, #themaFotos.on, #diashow.on, #hiKarte.on, #nachtruhe.on, #voegel.on, #kaZiel.on, .kazielover.on"), function () { return true; }); }
  var zuletzt = 0, an = false;
  function weg(sofort) { if (!an) return; an = false; document.body.classList.remove("kiruhe"); o.classList.remove("sicht"); setTimeout(function () { if (!an) o.classList.remove("on"); }, sofort ? 0 : 350); }
  function her() { if (an) return; an = true; document.body.classList.add("kiruhe"); o.classList.add("on"); requestAnimationFrame(function () { o.classList.add("sicht"); }); }
  setInterval(function () {
    var f = document.getElementById("kiFloat"), spricht = !!(f && /\bspricht\b/.test(f.className));
    var erlaubt = typeof cur === "undefined" || (NICHT.indexOf(cur) < 0 && cur !== "ki") ? !etwasOffen() : false;
    if (cur === "ki") erlaubt = !etwasOffen();
    if (spricht && erlaubt) { zuletzt = Date.now(); her(); }
    else if (an && (!erlaubt || Date.now() - zuletzt > 1500)) weg();   // kurze Pausen zwischen Sätzen überbrücken
  }, 150);
})();
