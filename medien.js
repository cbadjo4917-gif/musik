/* Musik und Fernsehen: aufgeräumt.
   Oben ein „altes Radio“ bzw. ein Fernseher mit wenigen großen Tasten, darunter „Heute für Sie“ (drei Vorschläge, jeden Tag neu)
   und eine „Top 10“, die langsam von selbst durchläuft und antippbar ist. Alles Übrige (Suche, alle Rubriken, alle Sender)
   steckt hinter einem Knopf „Alles zeigen“. Die bisherigen Funktionen bleiben unverändert, sie sind nur weggeräumt. */
(function () {
  if (typeof MUSIK === "undefined" || typeof FILME === "undefined") return;
  function $(i) { return document.getElementById(i); }
  function A(sie, du) { return window.anr ? anr(sie, du) : sie; }
  function zufall(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mische(l, rnd) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  function flach(gruppen, off) { var l = []; gruppen.forEach(function (g, gi) { g[1].forEach(function (it, i) { l.push({ a: off + gi, b: i, e: it[0], t: it[1], grp: g[0] }); }); }); return l; }
  function tagNr() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  var FARBEN = ["#b91c1c", "#1d4ed8", "#047857", "#7c3aed", "#b45309", "#0e7490", "#be185d", "#4d7c0f", "#9a3412", "#3730a3"];

  var css = document.createElement("style");
  css.textContent =
    ".mdalt{display:none}.mdalt.on{display:block;margin-top:14px;border-top:3px dashed #d9c9a8;padding-top:12px}" +
    ".mdh{font:800 clamp(20px,2.6vw,26px) Figtree,system-ui,sans-serif;margin:16px 4px 8px;display:flex;align-items:baseline;gap:10px}.mdh small{font-weight:600;font-size:.62em;opacity:.65}" +
    ".mdheute{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}" +
    ".mdk{border-radius:22px;color:#fff;min-height:clamp(120px,19vw,170px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 8px;text-align:center;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.25);font:800 clamp(18px,2.5vw,26px)/1.12 Figtree,system-ui,sans-serif;position:relative;user-select:none;-webkit-user-select:none}" +
    ".mdk:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.25)}.mdk .em{font-size:clamp(40px,6.5vw,64px);line-height:1}" +
    ".mdlauf{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0 -4px;padding:4px 4px 10px}.mdlauf::-webkit-scrollbar{display:none}" +
    ".mdband{display:flex;gap:12px;width:max-content}.mdband .mdk{width:clamp(150px,21vw,200px);min-height:clamp(120px,17vw,160px);flex:none}" +
    ".mdk .nr{position:absolute;top:6px;left:10px;font:900 clamp(20px,2.6vw,26px) Georgia,serif;background:#fde047;color:#111;border-radius:50%;width:1.6em;height:1.6em;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(0,0,0,.3)}" +
    ".mdfuss{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.mdfuss>div{flex:1;min-width:150px;border:3px solid #d9c9a8;background:#fff;border-radius:16px;padding:12px 10px;text-align:center;font:800 clamp(17px,2.2vw,21px) Figtree,system-ui,sans-serif;cursor:pointer}" +
    /* ---- das alte Radio ---- */
    ".radioalt{border-radius:26px 26px 18px 18px;padding:14px 14px 16px;background:linear-gradient(180deg,#8a5a34,#5c3a1e 60%,#472b14);box-shadow:0 6px 0 #2e1b0c,inset 0 2px 0 rgba(255,255,255,.18);color:#fff}" +
    ".raoben{display:flex;gap:14px;align-items:stretch}" +
    ".ragrill{flex:0 0 28%;border-radius:16px;background:repeating-linear-gradient(90deg,#2b1a0d 0 5px,#c9a36b 5px 9px);box-shadow:inset 0 0 0 4px #3b2413,inset 0 0 18px rgba(0,0,0,.6);min-height:92px}" +
    ".raskala{flex:1;border-radius:14px;background:linear-gradient(180deg,#fff6d8,#f1dfa6);color:#3b2413;padding:8px 12px 10px;position:relative;box-shadow:inset 0 0 0 3px #3b2413,inset 0 0 14px rgba(120,80,20,.35);overflow:hidden}" +
    ".raskala b{display:block;font:900 clamp(20px,3vw,30px)/1.1 Georgia,serif}.raskala span{display:block;font:600 clamp(14px,1.8vw,18px) Figtree,system-ui,sans-serif;opacity:.8;margin-top:2px}" +
    ".rastrich{position:absolute;left:10px;right:10px;bottom:8px;height:10px;background:repeating-linear-gradient(90deg,#3b2413 0 2px,transparent 2px 12px);opacity:.55}" +
    ".ranadel{position:absolute;bottom:4px;width:4px;height:22px;background:#dc2626;border-radius:2px;left:8%;transition:left .6s cubic-bezier(.4,0,.2,1);box-shadow:0 0 6px rgba(220,38,38,.6)}" +
    ".raauge{position:absolute;top:8px;right:10px;width:22px;height:22px;border-radius:50%;background:#14532d;box-shadow:inset 0 0 0 3px #3b2413}.radioalt.an .raauge{background:#4ade80;box-shadow:inset 0 0 0 3px #3b2413,0 0 14px #4ade80;animation:raau 1.6s ease-in-out infinite}@keyframes raau{50%{opacity:.6}}" +
    ".ratasten{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:9px;margin-top:12px}" +
    ".rat{border-radius:12px;background:linear-gradient(180deg,#fffaf0,#e8dcc0);color:#2b1a0d;padding:13px 6px 11px;text-align:center;font:800 clamp(16px,2.1vw,21px)/1.1 Figtree,system-ui,sans-serif;cursor:pointer;box-shadow:0 5px 0 #2b1a0d;user-select:none;-webkit-user-select:none}" +
    ".rat:active,.rat.an{transform:translateY(4px);box-shadow:0 1px 0 #2b1a0d}.rat.an{background:linear-gradient(180deg,#fde68a,#f59e0b)}.rat.aus{background:linear-gradient(180deg,#fecaca,#f87171)}" +
    /* ---- der Fernseher ---- */
    ".tvalt{border-radius:26px;padding:14px;background:linear-gradient(180deg,#3f3f46,#18181b);box-shadow:0 6px 0 #09090b,inset 0 2px 0 rgba(255,255,255,.15);color:#fff}" +
    ".tvtasten{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.tvtasten.tveins{grid-template-columns:1fr}.tveins .tvt{min-height:130px}.tveins .tvt b{font-size:clamp(28px,4vw,40px)}" +
    ".tvt{border-radius:16px;background:radial-gradient(ellipse at 50% 30%,#3b82f6,#1e3a8a 75%);padding:14px 8px 12px;text-align:center;cursor:pointer;box-shadow:inset 0 0 0 4px #0b1020,0 4px 0 #09090b;min-height:104px;display:flex;flex-direction:column;justify-content:center;gap:4px;user-select:none;-webkit-user-select:none}" +
    ".tvt b{font:900 clamp(20px,2.8vw,28px)/1.05 Figtree,system-ui,sans-serif}.tvt span{font:600 clamp(13px,1.7vw,17px)/1.2 Figtree,system-ui,sans-serif;opacity:.9;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.tvt i{font:800 12px system-ui;font-style:normal;background:#dc2626;border-radius:5px;padding:2px 6px;align-self:center}" +
    ".fvor{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.fvk{border-radius:20px;color:#fff;padding:12px 10px;min-height:clamp(120px,17vw,160px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.25);user-select:none;-webkit-user-select:none}" +
    ".fvk .em{font-size:clamp(34px,5vw,50px);line-height:1}.fvk b{font:900 clamp(18px,2.4vw,24px)/1.12 Figtree,system-ui,sans-serif}.fvk small{font:600 clamp(13px,1.6vw,16px)/1.2 Figtree,system-ui,sans-serif;opacity:.92}.fvk:active{transform:translateY(3px)}" +
    ".fneu{margin:12px auto 0;width:max-content;max-width:100%;border:3px solid #d9c9a8;background:#fff;border-radius:16px;padding:12px 22px;font:800 clamp(17px,2.2vw,21px) Figtree,system-ui,sans-serif;cursor:pointer}" +
    "@media (max-width:560px){.fvor{grid-template-columns:1fr 1fr}.mdheute{grid-template-columns:1fr}.ragrill{display:none}.tvtasten{grid-template-columns:1fr}}";
  document.head.appendChild(css);

  function kachel(x, farbe, nr) { return '<div class="mdk" style="background:' + farbe + '" data-act="quick" data-a="' + x.a + '" data-b="' + x.b + '">' + (nr ? '<span class="nr">' + nr + "</span>" : "") + '<span class="em">' + x.e + "</span>" + x.t + "</div>"; }
  /* drei Vorschläge für heute + Top 10 der Woche */
  function auswahl(liste, saisonWort) {
    var heute = mische(liste, zufall(tagNr() * 7919 + liste.length)), drei = [];
    if (saisonWort) { var s = heute.filter(function (x) { return saisonWort.test(x.grp + " " + x.t); })[0]; if (s) drei.push(s); }
    heute.forEach(function (x) { if (drei.length < 3 && drei.indexOf(x) < 0 && !drei.some(function (y) { return y.grp === x.grp && !saisonWort; })) drei.push(x); });
    heute.forEach(function (x) { if (drei.length < 3 && drei.indexOf(x) < 0) drei.push(x); });
    var top = mische(liste, zufall(Math.floor(tagNr() / 7) * 104729 + 17)).filter(function (x) { return drei.indexOf(x) < 0; }).slice(0, 10);
    return { drei: drei, top: top };
  }
  var baender = [];
  function band(el, seite) { baender.push({ el: el, seite: seite, pause: 0 }); ["touchstart", "pointerdown", "wheel"].forEach(function (ev) { el.addEventListener(ev, function () { baender.forEach(function (b) { if (b.el === el) b.pause = Date.now() + 7000; }); }, { passive: true }); }); }
  setInterval(function () { if (typeof cur === "undefined" || document.hidden) return;
    baender.forEach(function (b) { if (cur !== b.seite || Date.now() < b.pause) return; var halb = b.el.scrollWidth / 2; b.el.scrollLeft += 1; if (b.el.scrollLeft >= halb) b.el.scrollLeft -= halb; }); }, 40);
  function wegraeumen(sec, behalten) { var alt = document.createElement("div"); alt.className = "mdalt";
    [].slice.call(sec.children).forEach(function (c) { if (behalten(c)) return; alt.appendChild(c); }); return alt; }
  function kopfTeil(sec) { var kopf = sec.querySelector(":scope > .kopf"), b1 = sec.querySelector(":scope > .back"), h1 = sec.querySelector(":scope > h1"); return function (c) { return c === kopf || c.id === "weiterCard" || (!kopf && (c === b1 || c === h1)); }; }
  function saison() { var m = new Date().getMonth(), d = new Date().getDate(); return m === 11 || (m === 10 && d > 24) ? /weihnacht|advent|nussknacker/i : null; }

  /* ================= MUSIK ================= */
  (function () {
    var sec = $("musik"); if (!sec) return;
    var alt = wegraeumen(sec, kopfTeil(sec));
    var neu = document.createElement("div"); neu.id = "musikNeu";
    var R = window.RADIO || [], TASTEN = [0, 1, 4, 3, 2].filter(function (i) { return R[i]; });
    var mus = flach(MUSIK, 0), aw = auswahl(mus, saison());
    neu.innerHTML =
      '<div class="radioalt" id="radioAlt"><div class="raoben"><div class="ragrill"></div><div class="raskala"><b id="raName">Radio</b><span id="raInfo">' + A("Eine Taste drücken – schon läuft es", "Eine Taste drücken – schon läuft es") + '</span><div class="rastrich"></div><div class="ranadel" id="raNadel"></div><div class="raauge"></div></div></div>' +
      '<div class="ratasten">' + TASTEN.map(function (i) { return '<div class="rat" data-act="radioTaste" data-a="' + i + '">' + R[i][0] + "</div>"; }).join("") + '<div class="rat aus" data-act="radioTaste" data-a="-1">Aus</div></div></div>' +
      '<div class="mdh">Heute für ' + A("Sie", "dich") + ' <small>jeden Tag neu</small></div><div class="mdheute">' + aw.drei.map(function (x, i) { return kachel(x, FARBEN[i]); }).join("") + "</div>" +
      '<div class="mdh">Top 10 <small>läuft durch – einfach antippen</small></div><div class="mdlauf" id="musikLauf"><div class="mdband">' + aw.top.concat(aw.top).map(function (x, i) { return kachel(x, FARBEN[(i % 10 + 3) % 10], i % 10 + 1); }).join("") + "</div></div>" +
      '<div class="mdfuss"><div data-act="hbBereich" data-a="0">📚 Hörbuch: Krimi</div><div data-act="hbBereich" data-a="1">📚 Hörbuch: Märchen</div><div data-act="openKb" data-a="search">🔍 Suchen</div><div data-act="mdAlles" data-a="musik">☰ Alles zeigen</div></div>';
    sec.appendChild(neu); sec.appendChild(alt); band($("musikLauf"), "musik");
    ACT.radioTaste = function (i) { i = +i; if (i < 0) { if (window.radioAus) radioAus(); } else if (window.radioAn) radioAn(i); radioZeig(); };
    function radioZeig() { var a = window.radioAktuell ? radioAktuell() : -1, box = $("radioAlt"); if (!box) return; box.classList.toggle("an", a > -1);
      [].forEach.call(box.querySelectorAll(".rat"), function (t) { t.classList.toggle("an", +t.getAttribute("data-a") === a && a > -1); });
      $("raName").textContent = a > -1 && R[a] ? R[a][0] : "Radio"; $("raInfo").textContent = a > -1 && R[a] ? "läuft gerade · " + R[a][1] : "Eine Taste drücken – schon läuft es";
      var pos = TASTEN.indexOf(a); $("raNadel").style.left = (pos < 0 ? 6 : 12 + pos * (76 / Math.max(1, TASTEN.length - 1))) + "%"; }
    setInterval(function () { if (typeof cur !== "undefined" && cur === "musik") radioZeig(); }, 1500); radioZeig();
  })();

  /* ================= FERNSEHEN & FILME ================= */
  (function () {
    var sec = $("tv"); if (!sec) return;
    var alt = wegraeumen(sec, kopfTeil(sec));
    var neu = document.createElement("div"); neu.id = "tvNeu";
    var filme = flach(FILME, 200), aw = auswahl(filme, saison()), SENDER = [0, 1, 2].filter(function (i) { return typeof TV !== "undefined" && TV[i]; });
    neu.innerHTML =
      '<div class="tvalt"><div class="tvtasten tveins"><div class="tvt" data-act="tvEin"><i>LIVE</i><b>📺 Fernsehen</b><span>Sender auf dem Bildschirm umschalten</span></div></div></div>' +
      '<div class="mdh">Filme zum Anschauen <small>einfach antippen</small></div><div class="fvor" id="fVor"></div>' +
      '<div class="fneu" data-act="filmeNeu">🔄 Andere Filme zeigen</div>' +
      '<div class="mdfuss"><div data-act="guide" data-a="jetzt">📋 Fernsehprogramm</div><div data-act="guide" data-a="krimi">🕵 Krimis heute</div><div data-act="mdAlles" data-a="tv">☰ Alle Sender &amp; Filme</div></div>';
    var wc = $("weiterCard"); if (wc && wc.nextSibling) sec.insertBefore(neu, wc.nextSibling); else sec.appendChild(neu);
    sec.appendChild(alt);
    /* Konkrete Filme statt Rubriken – bei jedem Öffnen sechs andere */
    var FV = [["🎄", "Der kleine Lord", "1980 · Weihnachtsklassiker"], ["🎄", "Drei Haselnüsse für Aschenbrödel", "1973 · Märchen zu Weihnachten"], ["🎄", "Ist das Leben nicht schön?", "1946 · James Stewart"],
      ["🔥", "Die Feuerzangenbowle", "1944 · Heinz Rühmann"], ["✈️", "Quax, der Bruchpilot", "1941 · Heinz Rühmann"], ["🎩", "Der Hauptmann von Köpenick", "1956 · Heinz Rühmann"], ["👵", "Charleys Tante", "1956 · Heinz Rühmann"],
      ["⚓", "Große Freiheit Nr. 7", "1944 · Hans Albers in Hamburg"], ["⚓", "Auf der Reeperbahn nachts um halb eins", "1954 · Hans Albers"], ["🌊", "Das Herz von St. Pauli", "1957 · Hans Albers"],
      ["🏰", "Das Wirtshaus im Spessart", "1958 · Liselotte Pulver"], ["👻", "Das Spukschloss im Spessart", "1960 · Liselotte Pulver"], ["👑", "Sissi", "1955 · Romy Schneider"], ["👑", "Sissi – Die junge Kaiserin", "1956 · Romy Schneider"],
      ["🌸", "Ich denke oft an Piroschka", "1955 · Liselotte Pulver"], ["🌲", "Grün ist die Heide", "1951 · Heimatfilm"], ["🌲", "Schwarzwaldmädel", "1950 · Heimatfilm"], ["🐴", "Die Mädels vom Immenhof", "1955 · Heimatfilm"],
      ["🎶", "Die Trapp-Familie", "1956 · Ruth Leuwerik"], ["🎶", "Der Kongreß tanzt", "1931 · Lilian Harvey"], ["🔍", "Der Frosch mit der Maske", "1959 · Edgar Wallace"], ["🔍", "Der Hexer", "1964 · Edgar Wallace"],
      ["🔍", "Die toten Augen von London", "1961 · Edgar Wallace"], ["🕵️", "Der Hund von Baskerville", "1959 · Sherlock Holmes"], ["🔎", "Es geschah am hellichten Tag", "1958 · Heinz Rühmann, Gert Fröbe"],
      ["🤠", "Der Schatz im Silbersee", "1962 · Karl May"], ["🤠", "Winnetou 1. Teil", "1963 · Pierre Brice"], ["🎩", "Charlie Chaplin – Goldrausch", "1925 · Stummfilm-Klassiker"], ["🎩", "Moderne Zeiten", "1936 · Charlie Chaplin"],
      ["😂", "Dick und Doof – Die Wüstensöhne", "1933 · Laurel & Hardy"], ["😂", "Das fliegende Klassenzimmer", "1954 · Erich Kästner"], ["🐘", "Das doppelte Lottchen", "1950 · Erich Kästner"], ["🚂", "Emil und die Detektive", "1954 · Erich Kästner"],
      ["💃", "Der weiße Traum", "1943 · Eisrevue"], ["🎻", "Wenn der weiße Flieder wieder blüht", "1953 · Romy Schneiders erster Film"], ["🌹", "Die Försterchristl", "1952 · Heimatfilm"], ["🏔", "Der Förster vom Silberwald", "1954 · Heimatfilm"],
      ["🚢", "Das Traumschiff – Bali", "1981 · ZDF-Klassiker"], ["🏰", "Der Hauptmann und sein Held", "1955 · Komödie"], ["🍷", "Die Drei von der Tankstelle", "1955 · Musikfilm"]];
    var fvMix = 0;
    function filmeZeigen() { var box = $("fVor"); if (!box) return; var rnd = zufall(Date.now() % 100000 + (++fvMix) * 131), l = mische(FV, rnd).slice(0, 6);
      if (new Date().getMonth() === 11 && !l.some(function (x) { return x[0] === "🎄"; })) l[0] = FV[Math.floor(rnd() * 3)];   // im Dezember immer ein Weihnachtsfilm dabei
      box.innerHTML = l.map(function (x, i) { return '<div class="fvk" style="background:' + FARBEN[(i * 3 + fvMix) % 10] + '" data-act="filmAn" data-a="' + x[1].replace(/"/g, "") + '"><span class="em">' + x[0] + "</span><b>" + x[1] + "</b><small>" + x[2] + "</small></div>"; }).join(""); }
    ACT.filmeNeu = filmeZeigen;
    ACT.filmAn = function (t) { if (typeof search === "function") search(t + " ganzer Film deutsch", t, 2400, true); };
    var _shF = show; show = function (id) { if (id === "tv" && cur !== "tv" && cur !== "tvwatch" && cur !== "watch" && cur !== "results") filmeZeigen(); return _shF.apply(this, arguments); };
    filmeZeigen();
    function jetzt() { SENDER.forEach(function (i) { var s = document.querySelector('#tvTiles .tile[data-a="' + i + '"] small'), z = $("tvJetzt" + i); if (z) z.textContent = s ? s.textContent.replace(/^Jetzt:\s*/, "") : ""; }); }
    setInterval(function () { if (typeof cur !== "undefined" && cur === "tv") jetzt(); }, 3000); setTimeout(jetzt, 2500);
  })();

  ACT.mdAlles = function (s) { var a = document.querySelector("#" + s + " .mdalt"); if (!a) return; a.classList.toggle("on"); if (a.classList.contains("on")) setTimeout(function () { a.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); };
})();
