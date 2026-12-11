/* Design „Mitte“: Die Künstliche Intelligenz steht groß in der Mitte der Startseite,
   alle anderen Bereiche liegen frei (ohne Kacheln und Ränder) im Kreis drum herum.
   Einschalten im Cockpit unter „Design“. Unterseiten behalten den 70er-Look. */
(function () {
  var D = "minimal"; try { D = localStorage.getItem("design") || "minimal"; } catch (e) {}
  if (D !== "mitte") return;
  document.body.classList.add("mitte");

  var st = document.createElement("style");
  st.textContent = [
    "body.mitte #home .hgrid{display:block!important;position:relative;flex:1 1 auto;min-height:0;margin:4px 0 0}",
    "body.mitte #home .ht{position:absolute!important;left:0;top:0;width:max-content!important;max-width:var(--iw,150px);height:auto!important;min-height:0!important;transform:translate(-50%,-50%)!important;" +
      "background:none!important;border:none!important;box-shadow:none!important;padding:0!important;margin:0!important;border-radius:0!important;" +
      "color:#3b2314!important;text-shadow:none!important;font-family:Fraunces,Georgia,serif;font-weight:900;font-size:clamp(19px,calc(var(--iw,150px)*.165),26px);line-height:1.12;" +
      "display:flex!important;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;gap:8px;animation:none!important;order:0!important;grid-column:auto!important;overflow:visible!important;transition:transform .12s}",
    "body.mitte #home .ht:active{transform:translate(-50%,-50%) scale(.93)!important}",
    "body.mitte #home .ht .ic.rbild,body.mitte #home .ht .mic{width:calc(var(--iw,150px)*.66)!important;height:calc(var(--iw,150px)*.66)!important;margin:0!important;display:block;filter:drop-shadow(0 4px 0 rgba(59,35,20,.28))}",
    "body.mitte #home .ht .mic svg{width:100%;height:100%;display:block}",
    /* Adventskalender als normaler Punkt im Kreis */
    "body.mitte #home .ht.advw .ag{display:none!important}body.mitte #home .ht.advw .at{text-align:center!important;color:#3b2314!important;text-shadow:none!important;font-size:inherit!important}",
    "body.mitte #home .ht.advw .at br{display:none}body.mitte #home .ht.advw .at small{color:#b2462a!important;font-size:.7em!important}",
    "body.mitte #home .ht.advw::before,body.mitte #home .ht.advw::after{display:none!important}",
    /* KI in der Mitte */
    "body.mitte #home .ht.c13{width:auto!important;min-width:var(--ks,300px);max-width:var(--kmax,400px)!important;display:flex!important;flex-direction:column!important;align-items:center;gap:4px;z-index:2}",
    "body.mitte #home .ht.c13 .ic{width:var(--ks,300px)!important;height:var(--ks,300px)!important}",
    "body.mitte #home .ht.c13 .ic canvas{width:var(--ks,300px)!important;height:var(--ks,300px)!important;margin:0!important;clip-path:circle(46%)}",
    "body.mitte #home .ht.c13 .kt{font-size:clamp(24px,calc(var(--ks,300px)*.1),34px)!important;text-align:center;color:#4c1d95!important;margin-top:-6px;white-space:normal}",
    "body.mitte #home .ht.c13 .ks{display:none!important;text-align:center;white-space:normal;max-height:none!important;font-size:clamp(16px,calc(var(--ks,300px)*.065),21px)!important}",
    /* ein ganz zarter Kreis als Führung, damit klar ist: alles gehört zur Mitte */
    "body.mitte #home .hgrid::before{content:'';position:absolute;left:50%;top:50%;width:var(--rx2,600px);height:var(--ry2,700px);transform:translate(-50%,-50%);border-radius:50%;" +
      "border:2px dashed rgba(122,74,42,.18);pointer-events:none}"
  ].join("");
  document.head.appendChild(st);

  /* Punkte auf einer Ellipse mit gleichem Abstand entlang des Rands verteilen (nicht nach Winkel, sonst drängeln sie sich an den Seiten) */
  function punkte(n, rx, ry) {
    var N = 720, len = [0], px = [], py = [];
    for (var i = 0; i <= N; i++) { var t = -Math.PI / 2 + i / N * 2 * Math.PI; px.push(rx * Math.cos(t)); py.push(ry * Math.sin(t));
      if (i) len.push(len[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1])); }
    var ges = len[N], out = [], j = 0;
    for (var k = 0; k < n; k++) { var ziel = ges * k / n; while (j < N && len[j] < ziel) j++; out.push([px[j], py[j]]); }
    return out;
  }

  function anordnen() {
    var home = document.getElementById("home"); if (!home || !home.classList.contains("active")) return;
    var g = home.querySelector(".hgrid"); if (!g) return;
    var W = g.clientWidth, H = g.clientHeight; if (W < 200 || H < 200) return;
    var ki = g.querySelector(".ht.c13");
    var rest = [].filter.call(g.querySelectorAll(".ht"), function (e) { return e !== ki && getComputedStyle(e).display !== "none"; });
    var n = rest.length || 1;
    var iw = Math.max(112, Math.min(170, Math.min(W, H) * 0.2));
    var ih = iw * 0.66 + 8 + iw * 0.165 * 2.4;          // Bild + Abstand + bis zu zwei Zeilen Text
    var rx = W / 2 - iw / 2 - 4, ry = H / 2 - ih / 2 - 4;
    // Abstand zwischen Nachbarn prüfen; wenn es eng wird, Punkte kleiner machen
    var umfang = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    if (umfang / n < ih * 1.22) { iw = Math.max(96, umfang / n / 1.22 / (ih / iw)); ih = iw * 0.66 + 8 + iw * 0.165 * 2.4; rx = W / 2 - iw / 2 - 4; ry = H / 2 - ih / 2 - 4; }
    var ks = Math.max(150, Math.min(2 * rx - iw * 1.3, 2 * ry - ih * 1.25 - 96, Math.min(W, H) * 0.5) * 0.86);
    g.style.setProperty("--iw", iw.toFixed(0) + "px"); g.style.setProperty("--ks", ks.toFixed(0) + "px");
    g.style.setProperty("--kmax", (ks * 0.85).toFixed(0) + "px"); g.style.setProperty("--rx2", (2 * rx).toFixed(0) + "px"); g.style.setProperty("--ry2", (2 * ry).toFixed(0) + "px");
    var p = punkte(n, rx, ry);
    rest.forEach(function (e, i) {
      e.style.left = (W / 2 + p[i][0]).toFixed(1) + "px"; e.style.top = (H / 2 + p[i][1]).toFixed(1) + "px";
      if (e.classList.contains("advw") && !e.querySelector(".mic") && window.retroBild) {
        var s = document.createElement("span"); s.className = "mic"; s.innerHTML = window.retroBild("advent"); e.insertBefore(s, e.firstChild);
      }
    });
    if (ki) { ki.style.left = W / 2 + "px"; ki.style.top = (H / 2 + 10) + "px"; }
  }
  window.mitteAnordnen = anordnen;
  var breit0 = window.innerWidth;   // in der Cockpit-Vorschau nur bei echter Breitenänderung neu anordnen (sonst Flacker-Schleife auf dem iPhone)
  window.addEventListener("resize", function () { if (window.parent !== window && window.innerWidth === breit0) return; breit0 = window.innerWidth; setTimeout(anordnen, 30); });
  window.addEventListener("orientationchange", function () { setTimeout(anordnen, 350); });
  setInterval(anordnen, 1000); setTimeout(anordnen, 80); setTimeout(anordnen, 700);
  var _sh = show; show = function (id) { _sh(id); if (id === "home") setTimeout(anordnen, 0); };
})();
