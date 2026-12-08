/* ---------- Aufgeräumte Unterseiten ----------
   Oben sofort Inhalt statt Kopf-Stapel: Zurück-Knopf und Überschrift in einer Zeile, KI-Hinweis schmal,
   doppelte „Antippen“-Hinweise weg. Radio steckt jetzt in Musik statt als eigene Kachel auf dem Start. */
(function () {
  var css = document.createElement("style");
  css.textContent =
    ".kopf{display:flex;align-items:center;gap:12px;margin:0 0 12px}" +
    ".kopf > .big.back{flex:none;width:auto!important;margin:0!important;padding:12px 18px!important;font-size:21px!important;min-height:0!important;display:flex;align-items:center;gap:8px;white-space:nowrap}" +
    ".kopf > .big.back svg,.kopf > .big.back .rpfeil{width:30px!important;height:30px!important}" +
    ".kopf > h1{flex:1;margin:0!important;text-align:left!important;font-size:clamp(26px,6vw,36px)!important;line-height:1.1;padding:0!important}" +
    "body.retro .kopf > h1{background:none!important;border:0!important}body.retro .kopf > h1:after,body.retro .kopf > h1:before{display:none!important}" +
    ".kihier{padding:4px 14px 4px 4px!important;margin:0 0 12px!important;border-radius:16px!important}.kihier canvas{width:46px!important;height:46px!important}" +
    ".kihier .bl{font-size:16px!important;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px}.kihier .bl small{display:inline!important;font-size:19px!important;margin:0!important}" +
    ".tvknoepfe{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}.tvknoepfe .big{margin:0!important;font-size:21px!important;padding:14px 10px!important;display:flex;flex-direction:column;justify-content:center}" +
    ".tvknoepfe .big small{font-size:15px!important}" +
    ".radioknopf{display:grid;grid-template-columns:52px 1fr;grid-template-rows:auto auto;column-gap:12px;align-items:center;background:#16a34a;color:#fff;border-radius:18px;padding:10px 16px;margin:0 0 14px;box-shadow:0 4px 0 #0f6b31;cursor:pointer}" +
    ".radioknopf svg{grid-row:1/3;width:48px;height:48px}.radioknopf b{font-size:24px;line-height:1.1}.radioknopf small{font-size:16px;opacity:.9}" +
    "body.retro .radioknopf{border:3px solid #3b2314;box-shadow:0 4px 0 #3b2314;font-family:Fraunces,Georgia,serif}body.retro .radioknopf small{font-family:Figtree,sans-serif}" +
    /* Ein Zurück-Knopf für alles: unten links, immer an derselben Stelle. Die alten Knöpfe oben und am Seitenende entfallen. */
    "#fback{width:auto!important;height:72px!important;border-radius:22px!important;padding:0 22px 0 14px!important;gap:6px;animation:none!important;box-shadow:0 5px 0 #17201d,0 8px 16px rgba(0,0,0,.25)!important}" +
    "#fback svg{position:static!important;width:52px!important;height:52px!important;flex:none}#fback .ring,#fback circle{display:none}#fback .arrow{animation:fbnudge 2.4s ease-in-out infinite}" +
    "#fback .fbwort{font:900 26px Figtree,sans-serif;color:#17201d}body.retro #fback .fbwort{font-family:Fraunces,Georgia,serif}#fback:active{transform:translateY(3px);box-shadow:0 2px 0 #17201d!important}" +
    "body.hasfb .kopf > .back{display:none!important}body.hasfb section.screen > .big.back:last-child{display:none!important}" +
    ".kopf > h1{text-align:center!important}.sbar{display:flex!important;gap:10px}.sbar .field{flex:1 1 auto;min-width:0}.sbar .mic{flex:none!important;width:76px!important}";
  document.head.appendChild(css);

  /* Radio in Musik: ein schmaler Knopf über den Musik-Kacheln, nicht mehr */
  var mt = document.getElementById("musikTiles");
  if (mt) { var r = document.createElement("div"); r.id = "musikRadio"; r.className = "radioknopf"; r.setAttribute("data-act", "go"); r.setAttribute("data-a", "radio");
    r.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="16" width="36" height="24" rx="5"/><path d="M14 16l20-9"/><circle cx="31" cy="28" r="6"/><path d="M12 24h8M12 30h8"/></svg><b>Radio hören</b><small>live: NDR 90,3, Schlager, WDR 4 …</small>';
    mt.parentNode.insertBefore(r, mt); }
  // Radio-Seite führt zurück zur Musik, nicht zum Start
  var rs = document.getElementById("radio");
  if (rs) [].forEach.call(rs.querySelectorAll(".big.back"), function (b) { b.setAttribute("data-a", "musik"); b.innerHTML = b.innerHTML.replace(/Zurück zum Start/, "Zurück zur Musik"); });
  // Kachel „Radio“ auf dem Startbildschirm entfällt
  var rt = document.querySelector('#home .ht[data-a="radio"]'); if (rt) rt.parentNode.removeChild(rt);
  // „Bitte melden“ steckt jetzt in jeder Unterhaltung der Post: eigene Kachel auf dem Start entfällt
  var mk = document.querySelector('#home .ht[data-act="melden"]'); if (mk) mk.parentNode.removeChild(mk);

  /* Fernsehen: die zwei großen Knöpfe nebeneinander */
  var tv = document.getElementById("tv");
  if (tv) { var g1 = tv.querySelector('.big[data-act="guide"][data-a="jetzt"]'), g2 = tv.querySelector('.big[data-act="guide"][data-a="krimi"]');
    if (g1 && g2) { var w = document.createElement("div"); w.className = "tvknoepfe"; g1.parentNode.insertBefore(w, g1); w.appendChild(g1); w.appendChild(g2); } }

  /* Kopfzeile: Zurück + Überschrift in einer Zeile, doppelte Hinweise weg */
  function aufraeumen() {
    [].forEach.call(document.querySelectorAll("section.screen"), function (s) {
      if (s.id === "home" || s.querySelector(":scope > .kopf")) return;
      var b = s.firstElementChild, t = b && b.nextElementSibling;
      if (!b || !t || !b.classList.contains("back") || t.tagName !== "H1") return;
      var k = document.createElement("div"); k.className = "kopf"; s.insertBefore(k, b); k.appendChild(b); k.appendChild(t);
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null, false), n;
      while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/Zurück zu(m|r)? [^\n]+/, "Zurück").replace(/Zurück zur Musik/, "Zurück");
    });
    [].forEach.call(document.querySelectorAll("section.screen .hint.center"), function (x) {
      if (/antippen/i.test(x.textContent) && x.textContent.length < 60) x.style.display = "none"; });
    // Mikrofon-Knopf: im 70er-Design wurde das Emoji entfernt, dann ein gezeichnetes Mikrofon
    [].forEach.call(document.querySelectorAll(".sbar .mic"), function (m) { if (!m.textContent.trim() && !m.querySelector("svg"))
      m.innerHTML = '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><rect x="17" y="6" width="14" height="24" rx="7"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M17 42h14"/></svg>'; });
    [].forEach.call(document.querySelectorAll(".kihier .bl"), function (bl) { var f = bl.firstChild; if (f && f.nodeType === 3 && /Einfach fragen/.test(f.nodeValue)) f.nodeValue = "Frag mich:"; });
  }
  aufraeumen(); setTimeout(aufraeumen, 600); setTimeout(aufraeumen, 2500);
  if (typeof GO_OK !== "undefined" && GO_OK.indexOf("radio") < 0) GO_OK.push("radio");

  /* Handy: Kacheln etwas kompakter, damit mehr auf einen Blick passt */
  var k2 = document.createElement("style");
  k2.textContent = "@media (max-width:699px){.tile{padding:11px 6px!important;font-size:20px!important}.tile span{font-size:32px!important;margin-bottom:4px!important}.tiles{gap:10px!important}" +
    ".tile .rbild,.tile .ic{width:52px!important;height:52px!important}}";
  document.head.appendChild(k2);

  /* ---------- Langsam von selbst blättern ----------
     Ist eine Seite länger als der Bildschirm und wird nichts berührt, rollt sie nach 7 Sekunden ganz langsam nach unten,
     wartet unten kurz und gleitet wieder nach oben. Jede Berührung hält sofort an. Im Cockpit abschaltbar. */
  var NICHT = ["home", "watch", "tvwatch", "lvplay", "kbs", "chat", "game", "door", "ki", "karte", "confirm", "sent", "callok", "photo", "setup"];
  var ruhe = Date.now(), phase = "warten", phaseSeit = 0, letzt = 0, pos = 0;
  function an() { var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {} return a.blaettern !== false; }
  function anfassen(ev) {   // Berührung stoppt das Blättern sofort; der Tipp, der es stoppt, löst nichts aus (die Seite stand ja noch nicht still)
    if (ev && ev.type && (phase === "runter" || phase === "hoch")) window.tippSperreBis = Date.now() + 900;
    ruhe = Date.now(); phase = "warten"; }
  ["touchstart", "pointerdown", "wheel", "keydown"].forEach(function (e) { document.addEventListener(e, anfassen, { passive: true, capture: true }); });
  var _sh = show; show = function (id) { _sh(id); anfassen();
    if (id === "lex") { var w = document.getElementById("lexWahlBox"), f = document.getElementById("lexFactBtn"); if (w && f) { w.style.display = "none"; f.style.display = ""; } } };
  function offenesFenster() { return [].some.call(document.querySelectorAll("#hiKarte.on, #kaZiel.on, .kazielover.on, #nachtruhe.on, #lpHint.on"), function () { return true; }); }
  // wie viel vom Inhalt der aktuellen Seite liegt wirklich unter dem sichtbaren Bereich (über der unteren Leiste)?
  var vMess = 0, vWert = 0;
  function verdeckt() {
    var jetzt = Date.now(); if (jetzt - vMess < 400) return vWert; vMess = jetzt;
    var sec = document.querySelector(".screen.active"); if (!sec) return (vWert = 0);
    var unten = 0, k = sec.children;
    for (var i = 0; i < k.length; i++) { if (!k[i].offsetParent && getComputedStyle(k[i]).position !== "fixed") continue; if (getComputedStyle(k[i]).position === "fixed") continue;
      var r = k[i].getBoundingClientRect(); if (r.height > 0 && r.bottom > unten) unten = r.bottom; }
    unten += window.scrollY;
    var dock = document.getElementById("dock"), dh = dock && getComputedStyle(dock).display !== "none" ? dock.getBoundingClientRect().height : 0;
    var noetig = unten + 16 - (innerHeight - dh), docMax = document.documentElement.scrollHeight - innerHeight;
    return (vWert = Math.max(0, Math.min(docMax, noetig)));
  }
  function schritt(t) {
    requestAnimationFrame(schritt);
    var dt = letzt ? Math.min(100, t - letzt) : 16; letzt = t;
    if (typeof cur === "undefined" || NICHT.indexOf(cur) > -1 || !an() || document.hidden || offenesFenster() || document.body.classList.contains("fsan")) { phase = "warten"; return; }
    var max = verdeckt(); if (max < 40) { if (phase !== "warten" && window.scrollY > 0 && phase !== "hoch") phase = "hoch"; else if (phase !== "hoch") phase = "warten"; if (phase !== "hoch") return; }
    var jetzt = Date.now(), y = window.scrollY;
    if (phase === "warten") { if (jetzt - ruhe > 20000) { phase = "runter"; phaseSeit = jetzt; pos = y; } return; }
    if (phase === "runter") { if (y >= max - 1 || y >= document.documentElement.scrollHeight - innerHeight - 1) { phase = "unten"; phaseSeit = jetzt; return; } if (Math.abs(pos - y) > 3) pos = y; pos += 28 * dt / 1000; window.scrollTo(0, Math.round(pos)); return; }   // 28 Pixel pro Sekunde (Bruchteile mitzählen)
    if (phase === "unten") { if (jetzt - phaseSeit > 6000) { phase = "hoch"; } return; }
    if (phase === "hoch") { if (y <= 0) { phase = "oben"; phaseSeit = jetzt; return; } window.scrollTo(0, Math.max(0, y - Math.max(60, y * 0.06) * dt / 16)); return; }
    if (phase === "oben") { if (jetzt - phaseSeit > 10000) { phase = "runter"; pos = 0; } }
  }
  requestAnimationFrame(schritt);
})();
