/* Münzschieber – eigener Nachbau des Coin-Dozer-Prinzips, ohne Werbung, ohne Käufe, ohne Geld.
   Tippen = Münze fällt an diese Stelle. Der Schieber schiebt, vorne fallen Münzen in die Schale (gewonnen),
   an den Seitenrändern verschwinden sie im Spalt. Goldmünzen zählen 10. Die Börse füllt sich langsam von selbst nach.
   Eigene kleine Physik (Kreise in der Tischebene), gezeichnet in Perspektive – braucht kein Internet. */
(function () {
  var W = 100, L = 112, R = 5.6, P_MIN = 14, P_MAX = 32, TAKT = 4200;   // Tisch (Einheiten), Münzradius, Schieber-Bereich, ms pro Hin und Zurück
  var GOLD = 10, NACHFUELL_MS = 20000, NACHFUELL_BIS = 20, START = 40;
  var st = null, cv, cx, raf = 0, t0 = 0, letzt = 0, fallend = [], blitz = [], tonCtx = null;

  function laden() { try { var d = JSON.parse(localStorage.getItem("muenzschieber") || "null"); if (d && d.m) return d; } catch (e) {} return null; }
  function speichern() { try { localStorage.setItem("muenzschieber", JSON.stringify({ m: st.m.map(function (c) { return [Math.round(c.x * 10) / 10, Math.round(c.y * 10) / 10, c.g ? 1 : 0]; }), b: st.boerse, gw: st.gewonnen, tag: st.tag, heute: st.heute, rekord: st.rekord, nf: st.nachfuell, wurf: st.wuerfe })); } catch (e) {} }
  function neu() {
    var m = [];   // Tisch gut gefüllt anfangen – vorne fast an der Kante, damit gleich etwas passiert
    for (var y = P_MAX + R + 1; y < L - R * 2.6; y += R * 1.72) for (var x = R + 1 + ((y / (R * 1.72)) % 2) * R * 0.86; x < W - R; x += R * 1.75) m.push({ x: x + (Math.random() - .5), y: y + (Math.random() - .5), g: Math.random() < 0.04 });
    return { m: m, boerse: START, gewonnen: 0, heute: 0, tag: new Date().toDateString(), rekord: 0, nachfuell: Date.now(), wuerfe: 0 };
  }
  function init() {
    var d = laden();
    st = d ? { m: d.m.map(function (a) { return { x: a[0], y: a[1], g: !!a[2] }; }), boerse: d.b, gewonnen: d.gw || 0, heute: d.heute || 0, tag: d.tag, rekord: d.rekord || 0, nachfuell: d.nf || Date.now(), wuerfe: d.wurf || 0 } : neu();
    if (st.tag !== new Date().toDateString()) { st.tag = new Date().toDateString(); st.heute = 0; }
    if (st.m.length < 25) { var n = neu(); st.m = n.m; }
    nachfuellen();
  }
  function nachfuellen() {   // Börse füllt sich von selbst: alle 20 s eine Münze, bis 20 – leer wird es nie lange
    var n = Math.floor((Date.now() - st.nachfuell) / NACHFUELL_MS);
    if (st.boerse >= NACHFUELL_BIS) { st.nachfuell = Date.now(); return; }
    if (n > 0) { st.boerse = Math.min(NACHFUELL_BIS, st.boerse + n); st.nachfuell += n * NACHFUELL_MS; }
  }

  /* ---------- Ton ---------- */
  function ctx() { try { if (window.kiAudio) return kiAudio(); if (!tonCtx) tonCtx = new (window.AudioContext || window.webkitAudioContext)(); return tonCtx; } catch (e) { return null; } }
  function klink(hoch, laut) { var c = ctx(); if (!c) return; try { [1, 2.76].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = (hoch || 2400) * f * (0.97 + Math.random() * 0.06);
      o.connect(g); g.connect(c.destination); var t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((laut || 0.08) / (i + 1), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.25 + i * 0.1); o.start(t); o.stop(t + 0.4); }); } catch (e) {} }
  function gewinnTon(gold) { [0, 70, 140].concat(gold ? [210, 280, 350] : []).forEach(function (d, i) { setTimeout(function () { klink(1800 + i * 260, 0.07); }, d); }); }

  /* ---------- Physik ---------- */
  function schieber(t) { return P_MIN + (P_MAX - P_MIN) * (0.5 - 0.5 * Math.cos(2 * Math.PI * t / TAKT)); }
  function schritt(py) {
    var m = st.m, i, j, a, b, dx, dy, d, ue, k;
    for (k = 0; k < 6; k++) {
      for (i = 0; i < m.length; i++) { a = m[i];
        if (a.y - R < py) a.y = py + R;                       // Schieber drückt
        var rand = a.y > L * 0.72 ? -R * 0.9 : R;             // vorne an den Seiten: Spalt, dort kann eine Münze hinausrutschen
        if (a.x < rand) a.x = rand; if (a.x > W - rand) a.x = W - rand;
        if (a.y < P_MIN + R) a.y = P_MIN + R; }
      for (i = 0; i < m.length; i++) for (j = i + 1; j < m.length; j++) { a = m[i]; b = m[j]; dx = b.x - a.x; dy = b.y - a.y;
        if (dx > 2 * R || dx < -2 * R || dy > 2 * R || dy < -2 * R) continue;
        d = Math.sqrt(dx * dx + dy * dy) || 0.01; ue = 2 * R - d; if (ue <= 0) continue;
        var nx = dx / d, ny = dy / d, wa = 0.5, wb = 0.5;
        if (a.y - R <= py + 0.05) { wa = 0.05; wb = 0.95; } else if (b.y - R <= py + 0.05) { wa = 0.95; wb = 0.05; }   // am Schieber anliegende Münze gibt kaum nach
        if (ny * (b.y - a.y) >= 0 && wa === 0.5) { wa = 0.35; wb = 0.65; }   // nach vorne geschoben wird leichter als nach hinten
        a.x -= nx * ue * wa; a.y -= ny * ue * wa; b.x += nx * ue * wb; b.y += ny * ue * wb; }
    }
    for (i = m.length - 1; i >= 0; i--) { a = m[i];
      if (a.y > L - R * 0.15) { m.splice(i, 1); fallend.push({ x: a.x, y: a.y, g: a.g, z: 0, v: 0, gewonnen: true }); gewonnen(a); }
      else if (a.x < -R * 0.4 || a.x > W + R * 0.4) { m.splice(i, 1); fallend.push({ x: a.x, y: a.y, g: a.g, z: 0, v: 0, gewonnen: false }); }
    }
  }
  function gewonnen(c) {
    var w = c.g ? GOLD : 1; st.boerse += w; st.gewonnen += w; st.heute += w; if (st.heute > st.rekord) st.rekord = st.heute;
    blitz.push({ x: c.x, t: Date.now(), txt: "+" + w, g: c.g }); gewinnTon(c.g);
    if (window.xpAdd && c.g) try { xpAdd(5); } catch (e) {}
    zeigeZahlen(); speichern();
  }
  function werfen(x) {
    nachfuellen();
    if (st.boerse <= 0) { hinweis("Die Börse ist gerade leer – gleich kommt eine neue Münze."); return; }
    st.boerse--; st.wuerfe++;
    var gold = st.wuerfe % 25 === 0;   // jede 25. Münze ist eine Goldmünze
    x = Math.max(R, Math.min(W - R, x));
    st.m.push({ x: x, y: schieber(Date.now() - t0) + R + 0.5, g: gold, fall: 1 });
    if (st.wuerfe % 60 === 0) muenzregen();
    klink(2600, 0.06); zeigeZahlen(); speichern();
  }
  function muenzregen() {   // ab und zu als Belohnung: ein Schwung Münzen regnet auf den Tisch
    hinweis("🎉 Münzregen!"); for (var i = 0; i < 12; i++) (function (i) { setTimeout(function () { if (!st) return; st.m.push({ x: R + Math.random() * (W - 2 * R), y: P_MAX + R + Math.random() * 40, g: i === 0, fall: 1 }); klink(2200 + i * 40, 0.04); }, i * 120); })(i);
  }

  /* ---------- Zeichnen (Perspektive) ---------- */
  var B = 0, H = 0, oben = 0, tief = 0;
  function sk(y) { return 0.64 + 0.36 * (y / L); }   // hinten kleiner, vorne größer
  function px(x, y) { return B / 2 + (x - W / 2) * (B * 0.86 / W) * sk(y); }
  function py_(y) { return oben + tief * (y / L) * (0.82 + 0.18 * y / L); }
  function muenze(x, y, g, z, alpha) {
    var s = sk(y), rx = R * (B * 0.86 / W) * s, ry = rx * 0.58, X = px(x, y), Y = py_(y) - (z || 0) * s * 3;
    cx.globalAlpha = alpha == null ? 1 : alpha;
    cx.fillStyle = g ? "#a16207" : "#8a6d1f"; cx.beginPath(); cx.ellipse(X, Y + ry * 0.28, rx, ry, 0, 0, 7); cx.fill();   // Rand
    var gr = cx.createLinearGradient(X - rx, Y - ry, X + rx, Y + ry);
    if (g) { gr.addColorStop(0, "#fff7c2"); gr.addColorStop(0.45, "#facc15"); gr.addColorStop(1, "#b45309"); }
    else { gr.addColorStop(0, "#fffbe6"); gr.addColorStop(0.5, "#e8c560"); gr.addColorStop(1, "#a8842c"); }
    cx.fillStyle = gr; cx.beginPath(); cx.ellipse(X, Y, rx, ry, 0, 0, 7); cx.fill();
    cx.strokeStyle = g ? "rgba(120,53,15,.55)" : "rgba(110,80,20,.45)"; cx.lineWidth = Math.max(1, rx * 0.07); cx.beginPath(); cx.ellipse(X, Y, rx * 0.74, ry * 0.74, 0, 0, 7); cx.stroke();
    if (g) { cx.fillStyle = "rgba(120,53,15,.75)"; cx.font = "800 " + Math.round(ry * 0.95) + "px system-ui"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText("10", X, Y + 1); }
    cx.globalAlpha = 1;
  }
  function zeichnen(pyS) {
    cx.clearRect(0, 0, B, H);
    // Gehäuse und Tisch
    var hl = px(0, 0), hr = px(W, 0), vl = px(0, L), vr = px(W, L), yo = py_(0), yu = py_(L);
    var bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#1e1b4b"); bg.addColorStop(1, "#0f172a"); cx.fillStyle = bg; cx.fillRect(0, 0, B, H);
    var tg = cx.createLinearGradient(0, yo, 0, yu); tg.addColorStop(0, "#14532d"); tg.addColorStop(1, "#166534");
    cx.fillStyle = tg; cx.beginPath(); cx.moveTo(hl, yo); cx.lineTo(hr, yo); cx.lineTo(vr, yu); cx.lineTo(vl, yu); cx.closePath(); cx.fill();
    // Spalten an den Seiten vorne
    var ys = py_(L * 0.72); cx.fillStyle = "#020617"; [[0, -1], [W, 1]].forEach(function (s) { cx.beginPath(); cx.moveTo(px(s[0], L * 0.72), ys); cx.lineTo(px(s[0], L), yu); cx.lineTo(px(s[0], L) - s[1] * B * 0.035, yu); cx.lineTo(px(s[0], L * 0.72) - s[1] * B * 0.02, ys); cx.closePath(); cx.fill(); });
    // Schale vorne
    cx.fillStyle = "#334155"; cx.fillRect(vl - B * 0.02, yu, vr - vl + B * 0.04, H - yu); cx.fillStyle = "rgba(250,204,21,.18)"; cx.fillRect(vl, yu + 6, vr - vl, H - yu - 6);
    cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(vl, yu); cx.lineTo(vr, yu); cx.stroke();
    // Schieber
    var sy = py_(pyS); var sg = cx.createLinearGradient(0, yo - 30, 0, sy); sg.addColorStop(0, "#cbd5e1"); sg.addColorStop(1, "#94a3b8");
    cx.fillStyle = sg; cx.beginPath(); cx.moveTo(px(0, 0), yo - 34); cx.lineTo(px(W, 0), yo - 34); cx.lineTo(px(W, pyS), sy); cx.lineTo(px(0, pyS), sy); cx.closePath(); cx.fill();
    cx.fillStyle = "#64748b"; cx.fillRect(px(0, pyS), sy, px(W, pyS) - px(0, pyS), Math.max(6, B * 0.012));
    // Seitenwände
    cx.strokeStyle = "#475569"; cx.lineWidth = Math.max(5, B * 0.012); cx.beginPath(); cx.moveTo(hl, yo - 34); cx.lineTo(px(0, L * 0.72), ys); cx.moveTo(hr, yo - 34); cx.lineTo(px(W, L * 0.72), ys); cx.stroke();
    // Münzen von hinten nach vorne
    var alle = st.m.slice().sort(function (a, b) { return a.y - b.y; });
    alle.forEach(function (c) { var z = 0; if (c.fall) { z = c.fall * 14; c.fall = Math.max(0, c.fall - 0.09); if (!c.fall) { delete c.fall; klink(2000 + Math.random() * 600, 0.04); } } muenze(c.x, c.y, c.g, z); });
    // fallende Münzen
    fallend = fallend.filter(function (f) { f.v += 0.9; f.z -= f.v; if (f.gewonnen) f.y += 0.6; return f.z > -60; });
    fallend.forEach(function (f) { muenze(f.x, Math.min(L, f.y), f.g, f.z, Math.max(0, 1 + f.z / 60)); });
    // „+1“-Anzeigen
    var jetzt = Date.now(); blitz = blitz.filter(function (b) { return jetzt - b.t < 1300; });
    blitz.forEach(function (b) { var a = (jetzt - b.t) / 1300; cx.globalAlpha = 1 - a; cx.fillStyle = b.g ? "#fde047" : "#fff"; cx.font = "900 " + Math.round(B * (b.g ? 0.07 : 0.05)) + "px system-ui"; cx.textAlign = "center"; cx.fillText(b.txt, px(b.x, L), yu - 10 - a * 60); cx.globalAlpha = 1; });
    // Tipp-Hinweis oben
    cx.fillStyle = "rgba(255,255,255,.55)"; cx.font = "700 " + Math.round(B * 0.028) + "px system-ui"; cx.textAlign = "center"; cx.fillText("▼  irgendwo auf den Tisch tippen  ▼", B / 2, Math.max(22, yo - 44));
  }

  function groesse() { var platz = window.innerHeight - cv.getBoundingClientRect().top - 175, w = Math.min(cv.parentNode.clientWidth || 800, 900, Math.max(320, platz / 0.78)), dpr = Math.min(2, window.devicePixelRatio || 1); B = w; H = Math.round(w * 0.78);
    cv.width = B * dpr; cv.height = H * dpr; cv.style.width = B + "px"; cv.style.height = H + "px"; cx.setTransform(dpr, 0, 0, dpr, 0, 0); oben = H * 0.13; tief = H * 0.72; }
  function aktiv() { return st && cv && document.body.contains(cv) && !document.getElementById("game").classList.contains("hidden") && cv.offsetParent; }
  function schleife(t) {
    if (!aktiv()) { raf = 0; if (st) speichern(); return; }
    var pyS = schieber(Date.now() - t0); schritt(pyS); zeichnen(pyS);
    if (Date.now() - letzt > 5000) { letzt = Date.now(); nachfuellen(); zeigeZahlen(); speichern(); }
    raf = requestAnimationFrame(schleife);
  }
  function zeigeZahlen() { var z = document.getElementById("mzZahlen"); if (!z || !st) return;
    z.innerHTML = '<span class="mzb">🪙 <b>' + st.boerse + '</b> in der Börse</span><span class="mzg">Heute gewonnen: <b>' + st.heute + "</b>" + (st.rekord > st.heute ? ' · Rekord ' + st.rekord : "") + "</span>"; }
  function hinweis(t) { var h = document.getElementById("mzHinweis"); if (!h) return; h.textContent = t; h.classList.add("on"); clearTimeout(h._t); h._t = setTimeout(function () { h.classList.remove("on"); }, 2600); }

  var css = document.createElement("style");
  css.textContent = ".mzwrap{position:relative;max-width:900px;margin:0 auto;touch-action:manipulation;user-select:none;-webkit-user-select:none}" +
    ".mzwrap canvas{display:block;border-radius:22px;box-shadow:0 10px 30px rgba(0,0,0,.3);cursor:pointer}" +
    ".mzwrap canvas{margin:0 auto}#mzZahlen{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;font-size:26px;margin:4px 4px 12px}#mzZahlen b{font-size:34px}.mzb{background:#fef3c7;border-radius:14px;padding:6px 16px}.mzg{opacity:.85}" +
    "#mzHinweis{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.9);background:rgba(15,23,42,.88);color:#fff;font:800 30px system-ui;padding:16px 26px;border-radius:18px;opacity:0;transition:.25s;pointer-events:none;text-align:center}#mzHinweis.on{opacity:1;transform:translate(-50%,-50%) scale(1)}";
  document.head.appendChild(css);

  window.MUENZ_SPIEL = {
    name: "Münzschieber", icon: "🪙",
    start: function () {
      if (!st) init();
      var a = document.getElementById("gameArea");
      a.innerHTML = '<div id="mzZahlen"></div><div class="mzwrap"><canvas id="mzCv" aria-label="Münzschieber – antippen wirft eine Münze"></canvas><div id="mzHinweis"></div></div>';
      cv = document.getElementById("mzCv"); cx = cv.getContext("2d"); groesse(); zeigeZahlen();
      if (!t0) t0 = Date.now();
      cv.addEventListener("pointerdown", function (e) { e.preventDefault(); ctx(); var r = cv.getBoundingClientRect(), sx = (e.clientX - r.left), yAb = schieber(Date.now() - t0) + R;
        werfen(W / 2 + (sx - B / 2) / ((B * 0.86 / W) * sk(yAb))); });
      if (!raf) raf = requestAnimationFrame(schleife);
    },
    tap: function () {}
  };
  window.addEventListener("resize", function () { if (aktiv()) groesse(); });
})();
