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
    if (typeof findAct === "function" && findAct(t)) return;   // auf einem Knopf zählt langes Drücken jetzt als Tippen – kein Hinweis nötig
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
    if (cur === "geld" && typeof geldData !== "undefined" && geldData && !document.querySelector("#geldBox .kb2")) { var bh = document.querySelector("#geldBox .bhead"); if (bh && !bh.querySelector(".sbank")) bh.insertAdjacentHTML("afterbegin", S_SVG); umsatzListe(geldData); } }, 400);

  /* ---------- 3) Startbildschirm füllt immer genau den Bildschirm ---------- */
  var hcss = document.createElement("style");
  hcss.textContent = "#home.active{min-height:0!important;overflow:hidden}#home .hgrid{grid-auto-rows:minmax(0,1fr)!important;min-height:0}" +
    "#home .ht{min-height:0;overflow:hidden;font-size:clamp(15px,calc(var(--rh,100px)*.19),26px);padding:4px}" +
    "#home .ht .ic{width:clamp(26px,calc(var(--rh,100px)*.44),74px)!important;height:clamp(26px,calc(var(--rh,100px)*.44),74px)!important;margin-bottom:clamp(2px,calc(var(--rh,100px)*.05),8px)}" +
    "#home .ht.wide{font-size:clamp(17px,calc(var(--rh,100px)*.23),30px)}#home .hvol{font-size:14px;margin-top:6px}" +
    "@media (min-width:700px){#home .ht.wide.c13{grid-column:span 4}}" +
    /* Adventskalender als schräges, schwebendes Kalenderblatt */
    "#home .hgrid{grid-auto-flow:row dense}#home .ht.advw{order:99;grid-column:span 2;background:#8e1b1b;background-image:radial-gradient(rgba(255,255,255,.18) 1.2px,transparent 1.6px),radial-gradient(rgba(255,255,255,.12) 1px,transparent 1.4px);background-size:22px 22px,13px 13px;background-position:0 0,7px 9px;" +
    "border:3px solid #d4af37;border-radius:14px;flex-direction:row;gap:12px;padding:6px 12px;transform:rotate(-2.2deg);animation:advs 5s ease-in-out infinite;box-shadow:0 14px 24px -8px rgba(0,0,0,.55),0 4px 0 #5c0f0f;overflow:visible;z-index:1}" +
    "@keyframes advs{0%,100%{transform:rotate(-2.2deg) translateY(0)}50%{transform:rotate(-1.2deg) translateY(-4px)}}" +
    "#home .advw .at{flex:none;text-align:left;font-family:Fraunces,Georgia,serif;font-weight:900;line-height:1.05;text-shadow:0 2px 0 rgba(0,0,0,.35)}#home .advw .at small{display:block;font-family:Figtree,sans-serif;font-size:.62em;font-weight:700;color:#fde68a;margin-top:4px}" +
    "#home .advw .ag{flex:1;min-width:0;max-width:420px;align-self:center;display:grid;grid-template-columns:repeat(8,1fr);gap:3px}" +
    "#home .advw .ag i{aspect-ratio:1.3;font-style:normal;display:flex;align-items:center;justify-content:center;background:#fbefd5;color:#7a1414;border-radius:3px;font-size:clamp(9px,calc(var(--rh,100px)*.12),15px);font-weight:900;box-shadow:inset 0 -2px 0 rgba(0,0,0,.18)}" +
    "#home .advw .ag i.z{opacity:.55}#home .advw .ag i.o{background:#e7c873;color:#7a1414}#home .advw .ag i.h{background:#ffd400;color:#17201d;transform:scale(1.18);box-shadow:0 0 10px 3px rgba(255,212,0,.8);z-index:1}" +
    "#home .advw:before{content:'';position:absolute;left:50%;top:-10px;width:44px;height:16px;margin-left:-22px;background:#d4af37;border-radius:4px 4px 0 0;clip-path:polygon(0 100%,20% 0,80% 0,100% 100%)}";
  document.head.appendChild(hcss);
  var homeEl = document.getElementById("home");
  function passen() {
    if (!homeEl || !homeEl.classList.contains("active")) return;
    // In der Cockpit-Vorschau feste Höhe: iPhone-Safari passt eingebettete Seiten an deren Inhalt an – mit innerHeight entsteht sonst eine Endlosschleife (Flackern)
    var bs = getComputedStyle(document.body), h = (window.parent !== window ? 708 : window.innerHeight) - (parseFloat(bs.paddingTop) || 0) - (parseFloat(bs.paddingBottom) || 0);
    homeEl.style.height = Math.max(420, h) + "px";
    var g = homeEl.querySelector(".hgrid"), t = g && g.querySelector(".ht:not(.wide):not([style*='none'])"); if (t) g.style.setProperty("--rh", t.getBoundingClientRect().height + "px");
  }
  function advent() {
    var t = document.querySelector('#home .ht[data-a="advent"]'); if (!t) return;
    var heute = typeof advToday === "function" ? advToday() : 0, op = typeof advOpened === "function" ? advOpened() : [];
    t.classList.add("advw"); var g = "";
    for (var i = 1; i <= 24; i++) g += '<i class="' + (i > heute ? "z" : i === heute ? "h" : op.indexOf(i) > -1 ? "o" : "") + '">' + i + "</i>";
    t.innerHTML = '<div class="at">Advents-<br>kalender<small>' + (heute >= 1 && heute <= 24 ? "Heute: Türchen " + heute : heute > 24 ? "Frohe Weihnachten!" : "Ab 1. Dezember") + "</small></div><div class=\"ag\">" + g + "</div>";
  }
  advent(); setInterval(advent, 60000);
  if (window.parent === window) { window.addEventListener("resize", passen); window.addEventListener("orientationchange", function () { setTimeout(passen, 300); }); }
  setInterval(passen, 1000); setTimeout(passen, 50); setTimeout(passen, 600);
  var _sh = show; show = function (id) { _sh(id); if (id === "home") { advent(); setTimeout(passen, 0); } else homeEl.style.height = ""; };

  /* ---------- 4) WLAN mit Anmeldeseite (Haken + Verbinden): erkennen und mit einem Tipp neu anmelden ----------
     Trick: Die App ruft ihre eigene Adresse unverschlüsselt (http) auf. Ist das WLAN abgemeldet, fängt das Heim-WLAN
     diesen Aufruf ab und zeigt seine Anmeldeseite. Nach „Verbinden“ leitet es zur ursprünglich gewünschten Seite weiter,
     also zurück in die App. Ist das Internet schon da, leitet GitHub sofort zur App weiter. */
  var ncss = document.createElement("style");
  ncss.textContent = "#netzWeg{position:fixed;left:0;right:0;top:0;z-index:80;display:none;background:#7f1d1d;color:#fff;padding:calc(env(safe-area-inset-top) + 14px) 16px 16px;box-shadow:0 10px 30px rgba(0,0,0,.4);text-align:center}" +
    "#netzWeg.on{display:block}#netzWeg h3{margin:0 0 4px;font-size:26px}#netzWeg p{margin:0 0 12px;font-size:19px;line-height:1.35;color:#fecaca}" +
    "#netzWeg .nb{display:block;background:#fff;color:#7f1d1d;border-radius:18px;padding:16px;font-size:26px;font-weight:900;box-shadow:0 5px 0 #450a0a}#netzWeg .nb:active{transform:translateY(3px);box-shadow:0 2px 0 #450a0a}" +
    "#netzWeg .nsteps{display:flex;gap:10px;justify-content:center;margin:12px 0 0;font-size:17px;color:#fee2e2}#netzWeg .nsteps b{display:inline-flex;width:26px;height:26px;border-radius:50%;background:#fff;color:#7f1d1d;align-items:center;justify-content:center;margin-right:6px}";
  document.head.appendChild(ncss);
  var nw = document.createElement("div"); nw.id = "netzWeg";
  nw.innerHTML = '<h3>Gerade keine Verbindung</h3><p id="nwTxt">Das WLAN möchte eine neue Anmeldung.</p><div class="nb" data-act="wlanAnmelden" id="nwBtn">Jetzt verbinden</div>' +
    '<div class="nsteps" id="nwSteps"><span><b>1</b>Haken setzen</span><span><b>2</b>„Verbinden“ tippen</span></div>';
  document.body.appendChild(nw);
  var fehler = 0, pruefT = null;
  function netzOk() { fehler = 0; if (nw.classList.contains("on")) { nw.classList.remove("on"); } }   // still verschwinden – kein Hinweis im Laufband, das verwirrt nur
  function netzPruefen() {
    if (document.hidden) return;
    var ctl = window.AbortController ? new AbortController() : null, tt = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    fetch("version.txt?n=" + Date.now(), { cache: "no-store", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(tt); if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { if (!/^\s*\d+\s*$/.test(t)) throw 0; netzOk(); })   // eine Anmeldeseite liefert HTML statt der Versionsnummer
      .catch(function () { clearTimeout(tt); fehler++; if (fehler >= 4) zeigeNetz(); else setTimeout(netzPruefen, 6000); });   // erst nach etwa einer halben Minute ohne Netz melden (Mobilfunk hat oft kurze Aussetzer)
  }
  function zeigeNetz() {
    var gar = navigator.onLine === false || !!window.NAHBEI_APP;   // Muttis iPad hat nur Mobilfunk: Anmelden im WLAN hilft da nicht
    $("nwTxt").textContent = gar ? "Kurz kein Empfang. Bitte einfach abwarten – es geht von selbst weiter." : "Das WLAN möchte eine neue Anmeldung. Das dauert nur einen Moment.";
    $("nwBtn").style.display = gar ? "none" : ""; $("nwSteps").style.display = gar ? "none" : "";
    // In der nahbei-App: erst selbst anmelden (Haken setzen, Verbinden). Der Knopf bleibt nur der Notweg.
    if (!gar && window.NAHBEI_APP && window.webkit && webkit.messageHandlers && webkit.messageHandlers.nahbei && !autoLaeuft) {
      autoLaeuft = true; $("nwTxt").textContent = "Einen Moment, das iPad meldet sich gerade selbst neu im WLAN an …"; $("nwBtn").style.display = "none"; $("nwSteps").style.display = "none";
      try { webkit.messageHandlers.nahbei.postMessage("netzweg"); } catch (e) {}
      setTimeout(function () { autoLaeuft = false; }, 60000);
    }
    nw.classList.add("on");
  }
  var autoLaeuft = false;
  window.netzWiederDa = function () { autoLaeuft = false; fehler = 0; setTimeout(netzPruefen, 500); };
  window.netzAutoGescheitert = function () { $("nwTxt").textContent = "Das klappt gerade nicht von selbst. Bitte einmal hier tippen:"; $("nwBtn").style.display = ""; $("nwSteps").style.display = ""; };
  ACT.wlanAnmelden = function () {
    try { if (window.webkit && webkit.messageHandlers && webkit.messageHandlers.nahbei) webkit.messageHandlers.nahbei.postMessage("wlan"); } catch (e) {}   // nahbei-App: Anmeldeseite erlauben
    try { sessionStorage.setItem("wlanZurueck", typeof cur !== "undefined" ? cur : "home"); } catch (e) {}
    location.href = "http://cbadjo4917-gif.github.io/musik/?wlan=" + Date.now();
  };
  if (typeof FERN_NO !== "undefined") FERN_NO.wlanAnmelden = 1;
  window.addEventListener("offline", function () { fehler = 2; zeigeNetz(); });
  window.addEventListener("online", function () { setTimeout(netzPruefen, 1500); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) netzPruefen(); });
  setInterval(netzPruefen, 15000);
  setInterval(function () { if (nw.classList.contains("on")) netzPruefen(); }, 8000);
  setTimeout(netzPruefen, 4000);
  // nach der Anmeldung: Hinweis-Parameter aus der Adresse entfernen
  if (/[?&]wlan=/.test(location.search)) try { history.replaceState(null, "", location.pathname); } catch (e) {}

  /* ---------- 5) Bildschirm bleibt an, nachts gedimmt, nach längerer Pause zurück zum Start ---------- */
  var wl = null;
  function wachHalten() { if (!("wakeLock" in navigator) || document.hidden) return; if (wl) return;
    navigator.wakeLock.request("screen").then(function (l) { wl = l; l.addEventListener("release", function () { wl = null; }); }).catch(function () { wl = null; }); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) wachHalten(); });
  document.addEventListener("touchend", wachHalten, { passive: true }); document.addEventListener("click", wachHalten);
  setInterval(wachHalten, 30000); setTimeout(wachHalten, 1000);
  // Nachtruhe: 22–7 Uhr legt sich nach 2 Minuten ohne Berührung ein dunkler Schleier mit Uhr darüber. Ein Tipp irgendwo -> Startseite.
  var ncs = document.createElement("style");
  ncs.textContent = "#nachtruhe{position:fixed;inset:0;z-index:90;background:#000;color:#6b6b6b;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center}" +
    "#nachtruhe.on{display:flex}#nachtruhe b{font-size:min(26vw,190px);font-weight:300;line-height:1;color:#7a7a7a;font-variant-numeric:tabular-nums}#nachtruhe span{font-size:26px;margin-top:10px}#nachtruhe small{font-size:20px;margin-top:40px;color:#4a4a4a}";
  document.head.appendChild(ncs);
  var nr = document.createElement("div"); nr.id = "nachtruhe"; nr.innerHTML = '<b id="nrUhr"></b><span id="nrTag"></span><small>Zum Aufwecken einfach antippen</small>'; document.body.appendChild(nr);
  var zuletztBeruehrt = Date.now();
  function beruehrung() { zuletztBeruehrt = Date.now(); try { if (Date.now() - (+localStorage.getItem("angefasst") || 0) > 30000) localStorage.setItem("angefasst", Date.now()); } catch (e) {} }   // „angefasst“: echte Benutzung, übersteht Neuladen
  document.addEventListener("touchstart", beruehrung, { passive: true }); document.addEventListener("mousedown", beruehrung);
  nr.addEventListener("click", function (e) { e.stopPropagation(); nr.classList.remove("on"); zuletztBeruehrt = Date.now(); if (typeof show === "function") show("home"); });
  nr.addEventListener("touchend", function (e) { e.preventDefault(); e.stopPropagation(); nr.classList.remove("on"); zuletztBeruehrt = Date.now(); if (typeof show === "function") show("home"); });
  function nachtZeit() { var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {} if (a.nacht === false) return false; var d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m >= 22 * 60 + 30 || m < 6 * 60 + 30; }   // Nachtruhe 22:30–6:30
  // iPad-App: Bildschirm in der Nachtruhe ganz herunterdimmen, beim Aufwecken die vorige Helligkeit zurück
  var nrWar = false; new MutationObserver(function () { var an = nr.classList.contains("on"); if (an === nrWar) return; nrWar = an;
    try { window.webkit.messageHandlers.nahbei.postMessage(an ? "dunkel" : "hell"); } catch (e) {} }).observe(nr, { attributes: true, attributeFilter: ["class"] });
  window.zuletztBeruehrtMin = function () { return Math.round((Date.now() - zuletztBeruehrt) / 60000); };
  window.laeuftEtwas = function () { return laeuftEtwas(); };
  function laeuftEtwas() { var radio = document.getElementById("radioLeiste"), rj = document.getElementById("radioJetzt");
    return ["watch", "tvwatch", "lvplay", "weltraum"].indexOf(cur) > -1 || (window.dauermusikLaeuft && dauermusikLaeuft()) || (window.kiLaeuft && kiLaeuft()) || (rj && rj.style.display !== "none" && document.querySelector("#rjPause") && /Pause/.test(document.querySelector("#rjPause").textContent)); }
  // Jede Berührung zählt – auch eine, die ein Fenster schließt (z. B. „RUHE“), und solange die KI spricht oder etwas vorgelesen wird,
  // gilt das als „sie ist dabei“: sonst springt die App direkt nach dem Gespräch zur Startseite.
  ["pointerdown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, function () { zuletztBeruehrt = Date.now(); }, { capture: true, passive: true }); });
  setInterval(function () { var dabei = (window.kiLaeuft && kiLaeuft()) || (window.vorleseLaeuft && vorleseLaeuft()); try { dabei = dabei || speechSynthesis.speaking; } catch (e) {} if (dabei) zuletztBeruehrt = Date.now(); }, 1000);
  setInterval(function () {
    var n = new Date(); $("nrUhr").textContent = n.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); $("nrTag").textContent = n.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
    var still = Date.now() - zuletztBeruehrt;
    if (nachtZeit() && still > 120000 && !laeuftEtwas()) nr.classList.add("on"); else if (!nachtZeit()) nr.classList.remove("on");
    // tagsüber: nach 3 Minuten ohne Berührung zurück zur Startseite – nicht bei Spielen, Filmen, Fernsehen, Radio, Hörbuch, Vorlesen oder Gespräch
    var bleiben = ["home", "ki", "game", "watch", "tvwatch", "lvplay"].indexOf(cur) > -1;
    var liest = (window.vorleseLaeuft && vorleseLaeuft()); try { liest = liest || speechSynthesis.speaking; } catch (e) {}
    if (!nachtZeit() && still > 180000 && !bleiben && !liest && !laeuftEtwas()) { show("home"); zuletztBeruehrt = Date.now(); }
  }, 5000);
})();
