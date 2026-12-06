/* ---------- Bedienhilfe und Konto-Ergänzungen ----------
   1) Finger bleibt lange liegen: Hinweis mit Hand-Animation, die Seite zeigt kurz, dass es darunter weitergeht.
   2) Konto: rotes S als Zeichen, Umsätze der letzten Monate zum Blättern. */
(function () {
  /* ---------- 1) Langer Druck ---------- */
  var css = document.createElement("style");
  css.textContent = "#lpHint{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 120px);transform:translateX(-50%);z-index:70;background:#17201d;color:#fff;border-radius:22px;padding:16px 20px;" +
    "display:none;align-items:center;gap:16px;width:min(92vw,380px);box-sizing:border-box;box-shadow:0 12px 30px rgba(0,0,0,.4);font-size:22px;font-weight:800;line-height:1.3;pointer-events:none;opacity:0;transition:opacity .3s}" +
    "#lpHint.on{display:flex;opacity:1}#lpHint .hand{position:relative;flex:none;width:54px;height:84px}#lpHint .hand i{position:absolute;left:50%;margin-left:-3px;top:4px;bottom:4px;width:6px;border-radius:6px;background:rgba(255,255,255,.25)}" +
    "#lpHint .hand b{position:absolute;left:50%;margin-left:-17px;width:34px;height:34px;border-radius:50%;background:#fcd34d;box-shadow:0 0 0 6px rgba(252,211,77,.3);animation:lpw 1.6s ease-in-out infinite}" +
    "@keyframes lpw{0%{top:50px}45%{top:0}55%{top:0}100%{top:50px}}#lpHint small{display:block;font-size:17px;font-weight:600;color:#d6d3cc;margin-top:3px}" +
    "#lpRing{position:fixed;z-index:69;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:4px solid #fcd34d;pointer-events:none;display:none;animation:lpr 1s ease-out infinite}" +
    "@keyframes lpr{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.4);opacity:0}}";
  document.head.appendChild(css);
  var hint = document.createElement("div"); hint.id = "lpHint"; hint.innerHTML = '<div class="hand"><i></i><b></b></div><div id="lpTxt"></div>'; document.body.appendChild(hint);
  var ring = document.createElement("div"); ring.id = "lpRing"; document.body.appendChild(ring);
  var tm = null, x0 = 0, y0 = 0, zuletzt = 0, wegT = null;
  function weg() { hint.classList.remove("on"); ring.style.display = "none"; }
  function zeigen(x, y) {
    var scrollbar = document.documentElement.scrollHeight - window.innerHeight > 60, unten = window.scrollY > document.documentElement.scrollHeight - window.innerHeight - 40;
    $("lpTxt").innerHTML = scrollbar ? (unten ? "Finger auf den Bildschirm legen und nach <u>unten</u> schieben" : "Finger auf den Bildschirm legen und nach <u>oben</u> schieben") +
      "<small>" + (unten ? "Dann kommt wieder der Anfang der Seite." : "Darunter gibt es noch mehr zum Antippen.") + "</small>" : "Zum Öffnen nur kurz antippen<small>Nicht lange drücken – kurz drauf und wieder los.</small>";
    hint.querySelector(".hand b").style.animationDirection = unten ? "reverse" : "normal";
    ring.style.left = x + "px"; ring.style.top = y + "px"; ring.style.display = "block"; hint.classList.add("on");
    if (scrollbar) {   // die Seite bewegt sich kurz, damit man sieht, dass es weitergeht
      var y1 = window.scrollY, d = unten ? -160 : 160;
      try { window.scrollTo({ top: y1 + d, behavior: "smooth" }); setTimeout(function () { window.scrollTo({ top: y1, behavior: "smooth" }); }, 900); } catch (e) { window.scrollTo(0, y1 + d); setTimeout(function () { window.scrollTo(0, y1); }, 900); }
    }
    clearTimeout(wegT); wegT = setTimeout(weg, 4200);
  }
  document.addEventListener("touchstart", function (e) {
    clearTimeout(tm); if (e.touches.length !== 1) return;
    var t = e.target; if (t.closest && t.closest("input,textarea,canvas,.kb,#kbs,.tet,.tetpad,.sud,#gameArea .gopts")) return;
    if (typeof cur !== "undefined" && (cur === "watch" || cur === "tvwatch" || cur === "kbs" || cur === "game")) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    tm = setTimeout(function () { if (Date.now() - zuletzt < 15000) return; zuletzt = Date.now(); zeigen(x0, y0); }, 750);
  }, { passive: true });
  document.addEventListener("touchmove", function (e) { if (!tm) return; var t = e.touches[0]; if (Math.abs(t.clientX - x0) > 12 || Math.abs(t.clientY - y0) > 12) { clearTimeout(tm); tm = null; ring.style.display = "none"; } }, { passive: true });
  document.addEventListener("touchend", function () { clearTimeout(tm); tm = null; ring.style.display = "none"; }, { passive: true });
  window.addEventListener("scroll", function () { if (hint.classList.contains("on") && Date.now() - zuletzt > 1600) weg(); }, { passive: true });

  /* ---------- 2) Konto ---------- */
  var S_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true" class="sbank"><rect x="6" y="6" width="88" height="88" rx="24" fill="#fff"/><rect x="6" y="6" width="88" height="88" rx="24" fill="none" stroke="rgba(0,0,0,.15)" stroke-width="3"/>' +
    '<text x="50" y="76" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="900" font-size="74" fill="#d0021b">S</text></svg>';
  window.S_SVG = S_SVG;
  var gcss = document.createElement("style");
  gcss.textContent = ".bhead{display:flex;align-items:center;gap:12px}.bhead .sbank{width:40px;height:40px;flex:none}" +
    "#home .ht[data-a=geld] .ic svg.sbank{width:60px;height:60px;filter:drop-shadow(0 2px 0 rgba(0,0,0,.25))}" +
    ".umsatz{max-height:52vh;overflow-y:auto;-webkit-overflow-scrolling:touch;border-top:1px solid #eee}.umon{position:sticky;top:0;background:#f3f1ec;font-size:18px;font-weight:800;color:#555;padding:8px 16px;z-index:1}" +
    ".urow{display:grid;grid-template-columns:54px minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px 16px;border-bottom:1px solid #f0f0f0;font-size:20px}.urow .ud{font-size:16px;color:#777;font-weight:700}.urow .un{-webkit-hyphens:auto;hyphens:auto;overflow-wrap:break-word;line-height:1.25}.urow .ub{font-weight:800;white-space:nowrap;text-align:right}" +
    ".urow .ub.in{color:#15803d}.urow .ub.out{color:#b91c1c}.uhint{font-size:15px;color:#888;padding:8px 16px 12px}";
  document.head.appendChild(gcss);
  function kontoKachel() { var ic = document.querySelector('#home .ht[data-a="geld"] .ic'); if (ic && !ic.querySelector(".sbank")) { ic.className = "ic"; ic.innerHTML = S_SVG; } }
  kontoKachel(); setTimeout(kontoKachel, 300); setTimeout(kontoKachel, 1500);
  // Umsätze: entweder von Jo eingetragen (geld.umsaetze) oder aus den monatlichen Posten der letzten Monate gebildet
  function umsaetze(g) {
    if (g.umsaetze && g.umsaetze.length) return g.umsaetze.map(function (u) { return { d: new Date(u.datum), n: u.name, b: Number(u.betrag) || 0 }; }).filter(function (u) { return !isNaN(u.d); });
    var l = [], heute = new Date();
    for (var m = 0; m < 6; m++) {
      var mon = new Date(heute.getFullYear(), heute.getMonth() - m, 1);
      (g.eingaenge || []).forEach(function (x) { var d = new Date(mon.getFullYear(), mon.getMonth(), x.tag || 1); if (d <= heute) l.push({ d: d, n: x.name, b: +x.betrag || 0 }); });
      (g.ausgaben || []).forEach(function (x) { var d = new Date(mon.getFullYear(), mon.getMonth(), x.tag || 3); if (d <= heute) l.push({ d: d, n: x.name, b: -(+x.betrag || 0) }); });
    }
    return l;
  }
  function umsatzListe(g) {
    var box = document.querySelector("#geldBox .bank"); if (!box || box.querySelector(".umsatz")) return;
    var l = umsaetze(g).sort(function (a, b) { return b.d - a.d; }); if (!l.length) return;
    var sec = document.createElement("div"); sec.className = "bsec"; sec.textContent = "Umsätze der letzten Monate"; box.appendChild(sec);
    var u = document.createElement("div"); u.className = "umsatz"; var monat = "";
    l.forEach(function (x) { var mt = x.d.toLocaleDateString("de-DE", { month: "long", year: "numeric" });
      if (mt !== monat) { monat = mt; var h = document.createElement("div"); h.className = "umon"; h.textContent = mt; u.appendChild(h); }
      var r = document.createElement("div"); r.className = "urow"; var a = document.createElement("span"); a.className = "ud"; a.textContent = ("0" + x.d.getDate()).slice(-2) + "." + ("0" + (x.d.getMonth() + 1)).slice(-2) + ".";
      var n = document.createElement("span"); n.className = "un"; n.textContent = x.n; var b = document.createElement("span"); b.className = "ub " + (x.b < 0 ? "out" : "in"); b.textContent = (x.b < 0 ? "− " : "+ ") + euro(Math.abs(x.b));
      r.appendChild(a); r.appendChild(n); r.appendChild(b); u.appendChild(r); });
    box.appendChild(u);
    if (!(g.umsaetze && g.umsaetze.length)) { var hi = document.createElement("div"); hi.className = "uhint"; hi.textContent = "Regelmäßige Ein- und Ausgänge, nach Monaten geordnet."; box.appendChild(hi); }
  }
  // nach dem Laden der Kontoanzeige ergänzen
  var hd = setInterval(function () { if (typeof cur === "undefined") return;
    if (cur === "geld" && typeof geldData !== "undefined" && geldData) { var bh = document.querySelector("#geldBox .bhead"); if (bh && !bh.querySelector(".sbank")) bh.insertAdjacentHTML("afterbegin", S_SVG); umsatzListe(geldData); } }, 400);
})();
