/* ---------- Aufgeräumte Startseite: 8 Kacheln, je höchstens eine Ebene tief ----------
   KI · Familie (Post, Anrufen, Fotos) · Musik (mit Radio) · Fernsehen · Wetter · Himmel & Welt (Flugzeuge, Karte)
   · Zeitvertreib (Adventskalender, Gedichte, Lexikon, Spiele) · Konto.
   Dazu: Wetter-Seite, Fotoalbum mit Diashow und ein Bilderrahmen, wenn das Gerät tagsüber eine Weile ruht. */
(function () {
  var ORT = { lat: 53.5123, lon: 10.2525 };
  function $(id) { return document.getElementById(id); }
  function ansicht() { try { return JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) { return {}; } }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Unterseiten (Mappen) ---------- */
  var MAPPEN = {
    familie: { titel: "Familie", teile: [["buch", "📘", "Mein Buch", "Erinnerungen festhalten"], ["post", "📮", "Post", "Nachrichten lesen und antworten"], ["anrufen", "📞", "Anrufen", ""], ["fotos", "📷", "Alle Fotos", "Was die Familie geschickt hat"]] },
    welt: { titel: "Himmel & Welt", teile: [["himmel", "✈", "Himmel über Reinbek", "Flugzeuge live"], ["karte", "🗺", "Karte", "Zuhause und die ganze Welt"], ["weltraum", "🪐", "Weltraum", "Planeten und Galaxien"]] },
    zeit: { titel: "Zeitvertreib", teile: [["heim", "🗓", "Heute im Haus", "Veranstaltungen und Essen"], ["welt", "✈", "Himmel & Welt", "Flugzeuge, Karte, Weltraum"], ["wetter", "🌤", "Wetter", ""], ["advent", "🎁", "Adventskalender", ""], ["hoeren", "📖", "Gedichte & Geschichten", ""], ["lex", "🌍", "Lexikon", ""], ["spiele", "🎲", "Spiele", ""]] }
  };
  var css = document.createElement("style");
  css.textContent = ".mappe{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.mappe .tile{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:150px;font-size:24px;font-weight:800}" +
    ".mappe .tile small{display:block;font-size:16px;font-weight:600;color:#6b5a4a;margin-top:4px;line-height:1.2}@media (min-width:700px){.mappe .tile{min-height:200px;font-size:28px}}" +
    ".fotogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.fotogrid div{aspect-ratio:1;border-radius:14px;overflow:hidden;background:#e9dcc0;border:3px solid #d9c9a8}.fotogrid img{width:100%;height:100%;object-fit:cover;display:block}" +
    "body.retro .fotogrid div{border-color:#3b2314}" +
    "#diashow{position:fixed;inset:0;z-index:2000;background:#000;display:none;align-items:center;justify-content:center;flex-direction:column}#diashow.on{display:flex}" +
    "#diashow img{max-width:100%;max-height:100%;object-fit:contain;position:absolute;inset:0;margin:auto;opacity:0;transition:opacity 1.6s}#diashow img.an{opacity:1}" +
    "#diashow .dtext{position:absolute;left:0;right:0;bottom:0;padding:18px 24px calc(env(safe-area-inset-bottom) + 22px);background:linear-gradient(transparent,rgba(0,0,0,.7));color:#fff;font:700 24px Figtree,sans-serif;text-align:center}" +
    "#diashow .dpfeil{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:96px;height:140px;border-radius:24px;background:rgba(0,0,0,.45);color:#fff;font:900 90px/140px Figtree,sans-serif;text-align:center;border:3px solid rgba(255,255,255,.7)}#diashow .dpfeil.l{left:14px}#diashow .dpfeil.r{right:14px}" +
    "#diashow .dzu{position:absolute;top:calc(env(safe-area-inset-top) + 14px);left:22px;z-index:3;background:rgba(0,0,0,.5);color:#fff;font:800 24px Figtree,sans-serif;padding:10px 18px;border-radius:16px;border:2px solid rgba(255,255,255,.7)}" +
    "#diashow .duhr{position:absolute;top:calc(env(safe-area-inset-top) + 14px);right:22px;color:#fff;font:800 34px Figtree,sans-serif;text-shadow:0 2px 6px #000}" +
    /* Wetter */
    ".wjetzt{display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center;background:#fff;border:3px solid #d9c9a8;border-radius:22px;padding:14px 18px;margin-bottom:12px}" +
    "body.retro .wjetzt,body.retro .wtag{background:#fff8e8;border-color:#3b2314;box-shadow:0 4px 0 #3b2314}.wjetzt svg{width:120px;height:120px}" +
    ".wgrad{font:900 64px/1 Fraunces,Georgia,serif}.wwort{font-size:24px;font-weight:800;margin-top:4px}.wneben{font-size:18px;color:#6b5a4a;margin-top:6px}" +
    ".wtipp{background:#ffe9b8;border-radius:16px;padding:12px 16px;font-size:21px;font-weight:800;margin:0 0 12px}" +
    ".wstunden{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:0 0 12px;text-align:center}.wstunden div{background:#fff;border-radius:14px;padding:6px 2px;font-size:16px;border:2px solid #e5dccb}" +
    ".wstunden svg{width:44px;height:44px;display:block;margin:2px auto}.wstunden b{font-size:19px}" +
    ".wtage{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.wtag{background:#fff;border:3px solid #d9c9a8;border-radius:18px;padding:10px;text-align:center;font-size:18px}" +
    "@media (max-width:699px){body:not(.mitte) #home .ht[data-a=\"geld\"]{grid-column:span 2}}" +
    ".wtag svg{width:70px;height:70px;display:block;margin:4px auto}.wtag b{display:block;font-size:22px}.wtag .wt{font-size:22px;font-weight:900}.wtag .wr{color:#1d4f91;font-weight:700}";
  document.head.appendChild(css);

  var home = $("home");
  function mappeBauen(id) {
    var m = MAPPEN[id], sec = document.createElement("section"); sec.id = "m_" + id; sec.className = "screen";
    sec.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>' + m.titel + '</h1><div class="mappe"></div>';
    home.parentNode.insertBefore(sec, home.nextSibling);
  }
  Object.keys(MAPPEN).forEach(mappeBauen);
  function mappeFuellen(id) {
    var m = MAPPEN[id], aus = ansicht().aus || [], box = document.querySelector("#m_" + id + " .mappe"), h = "";
    m.teile.forEach(function (t) {
      if (aus.indexOf(t[0]) > -1) return;
      if (t[0] === "advent" && new Date().getMonth() !== 11) return;                // Adventskalender nur im Dezember
      var ziel = t[0] === "heim" ? 'data-act="heimZeigen"' : t[0] === "fotos" ? 'data-act="fotosZeigen"' : 'data-act="go" data-a="' + t[0] + '"';
      var neuDa = t[0] === "post" && badge && badge.style.display === "block";
      h += '<div class="tile" ' + ziel + ' style="position:relative">' + "<span>" + t[1] + "</span>" + (neuDa ? '<b class="badge" style="display:block;font-size:18px">NEU</b>' : "") + t[2] + (t[3] ? "<small>" + t[3] + "</small>" : "") + "</div>";
    });
    box.innerHTML = h;
  }

  /* ---------- Startseite umbauen ---------- */
  var grid = home.querySelector(".hgrid");
  function kachel(id, cls, svg, text) {
    var t = document.createElement("div"); t.className = "ht " + cls; t.setAttribute("data-act", "go"); t.setAttribute("data-a", id);
    t.innerHTML = '<span class="ic">' + (document.body.classList.contains("retro") ? "" : svg) + "</span>" + text; return t;
  }
  var SVG = {
    familie: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="15" r="6"/><circle cx="33" cy="17" r="5"/><path d="M5 40c1-8 6-12 12-12s11 4 12 12M28 40c1-6 3-9 6-9 4 0 8 3 9 9"/></svg>',
    wetter: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="17" r="7"/><path d="M18 3v4M18 27v4M4 17h4M28 17h4M8 7l3 3M25 24l3 3M8 27l3-3M25 10l3-3"/><path d="M20 40h18a7 7 0 0 0 0-14 10 10 0 0 0-18 3 6 6 0 0 0 0 11z" fill="rgba(255,255,255,.25)"/></svg>',
    welt: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c6 6 6 30 0 36M24 6c-6 6-6 30 0 36"/></svg>',
    buch: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M24 12c-4-3-10-4-17-3v27c7-1 13 0 17 3 4-3 10-4 17-3V9c-7-1-13 0-17 3zM24 12v27"/></svg>',
    zeit: '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8h14v8a4 4 0 1 0 0 8v8H8zM26 8h14v24h-8a4 4 0 1 1-8 0"/></svg>'
  };
  // das „Neu“-Zeichen der Post wandert mit auf die Kachel „Familie“
  var badge = $("badge");
  // alte Einzel-Kacheln raus, sie stecken jetzt in den Mappen
  ["anrufen", "post", "himmel", "karte", "hoeren", "spiele", "lex", "advent"].forEach(function (k) {
    [].forEach.call(home.querySelectorAll('.ht[data-a="' + k + '"], .ht[data-act="' + k + '"]'), function (e) { e.parentNode.removeChild(e); }); });
  var adv = home.querySelector(".advw"); if (adv) adv.parentNode.removeChild(adv);
  var ki = grid.querySelector(".ht.c13"), musik = grid.querySelector('.ht[data-a="musik"]'), tv = grid.querySelector('.ht[data-a="tv"]'), geld = grid.querySelector('.ht[data-a="geld"]');
  var famK = kachel("familie", "c1", SVG.familie, "Familie"); if (badge) famK.appendChild(badge);
  // Münzschieber mit kleiner, laufender Animation (Schieber fährt, eine Münze fällt über die Kante)
  var MZ_SVG = '<svg viewBox="2 8 44 30" class="mzmini"><rect x="5" y="30" width="38" height="5" rx="1.5" fill="#fff" opacity=".9"/><rect class="mzs" x="5" y="20" width="14" height="10" rx="1.5" fill="#cbd5e1" stroke="#fff" stroke-width="1.6"/>' +
    '<g class="mzr"><ellipse cx="25" cy="27.2" rx="5" ry="2.6" fill="#facc15" stroke="#fff" stroke-width="1.4"/><ellipse cx="34" cy="27.2" rx="5" ry="2.6" fill="#facc15" stroke="#fff" stroke-width="1.4"/><ellipse cx="29.5" cy="24" rx="5" ry="2.6" fill="#fde047" stroke="#fff" stroke-width="1.4"/></g>' +
    '<ellipse class="mzf" cx="41" cy="27.2" rx="5" ry="2.6" fill="#facc15" stroke="#fff" stroke-width="1.4"/><path class="mzst" d="M41 12v6M38 15h6" stroke="#fde047" stroke-width="2" stroke-linecap="round"/></svg>';
  var mzK = kachel("muenz", "c2", MZ_SVG, "Münz&shy;schieber"); mzK.setAttribute("data-act", "muenzSpiel"); mzK.removeAttribute("data-a");
  ACT.muenzSpiel = function () { if (ACT.openGame) ACT.openGame(window.MUENZ_NR || 0); };
  var mzcss = document.createElement("style"); mzcss.textContent = ".mzmini .mzs{animation:mzmS 3.2s ease-in-out infinite}.mzmini .mzr{animation:mzmR 3.2s ease-in-out infinite}.mzmini .mzf{animation:mzmF 3.2s ease-in infinite}.mzmini .mzst{animation:mzmT 1.1s ease-in-out infinite;transform-origin:41px 15px}" +
    "@keyframes mzmS{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}@keyframes mzmR{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}" +
    "@keyframes mzmF{0%,30%{transform:translate(0,0);opacity:1}50%{transform:translate(4px,0);opacity:1}75%{transform:translate(7px,16px) rotate(25deg);opacity:1}90%,100%{transform:translate(7px,22px);opacity:0}}@keyframes mzmT{50%{transform:scale(.4);opacity:.3}}" +
    "@media (prefers-reduced-motion:reduce){.mzmini *{animation:none!important}}"; document.head.appendChild(mzcss);
  var neu = [ki, famK, musik, tv, kachel("zeit", "c3", SVG.zeit, "Zeitvertreib"), mzK, geld];
  neu.forEach(function (e) { if (e) grid.appendChild(e); });   // feste Reihenfolge
  // Unten rechts neben dem Konto: „Mein Buch“. Im Dezember klebt der Adventskalender klein und schräg als Aufkleber oben auf der Kachel.
  // „Mein Buch“ steht unter Familie, Wetter und Adventskalender unter Zeitvertreib – nicht mehr auf der Startseite
  {
    var acss = document.createElement("style");
    acss.textContent = "body:not(.mitte) #home .ht[data-act=\"muenzSpiel\"],body:not(.mitte) #home .ht[data-a=\"geld\"]{grid-column:span 2!important}#home .ht .mzmini{width:clamp(110px,15vw,170px)!important;height:clamp(74px,10vw,114px)!important;overflow:visible;margin-bottom:14px;display:block}#home .ht[data-act=\"muenzSpiel\"] .ic{width:auto!important;height:auto!important}" +
      "#home .ht[data-a=\"buch\"],#home .ht[data-a=\"zeit\"]{position:relative;overflow:visible!important}" +
      "#home .advsticker{position:absolute;top:-14px;right:-2px;z-index:3;transform:rotate(-8deg);color:#fff;border:3px solid #facc15;border-radius:12px;padding:4px 9px 6px;box-shadow:0 4px 10px rgba(0,0,0,.3);text-align:center;line-height:1.05;max-width:60%;white-space:nowrap;" +
      "background:repeating-linear-gradient(135deg,#b91c1c 0 10px,#c62828 10px 20px);text-shadow:0 1px 2px rgba(0,0,0,.5)}" +
      "#home .advsticker::before{content:'★';position:absolute;top:-13px;left:50%;transform:translateX(-50%);color:#facc15;font-size:20px;text-shadow:0 1px 2px rgba(0,0,0,.4)}" +
      "#home .advsticker::after{content:'';position:absolute;left:8px;right:8px;bottom:-3px;height:5px;border-radius:3px;background:#15803d}" +
      "#home .advsticker b{display:block;font:900 clamp(10px,1.5vw,14px) Figtree,sans-serif}#home .advsticker small{display:block;font:800 clamp(10px,1.4vw,13px) Figtree,sans-serif;color:#fde68a}";
    document.head.appendChild(acss); setTimeout(function () { if (cur === "home") show("home"); }, 0); }
  // Zurück aus den Unterseiten führt in die richtige Mappe
  var ZURUECK = { post: "familie", anrufen: "familie", fotos: "familie", himmel: "welt", karte: "welt", weltraum: "welt", buch: "familie", hoeren: "zeit", lex: "zeit", spiele: "zeit", advent: "zeit" };
  function zurueckSetzen() {
    Object.keys(ZURUECK).forEach(function (s) { var sc = $(s); if (!sc) return;
      [].forEach.call(sc.querySelectorAll('.back[data-a="home"]'), function (b) { b.setAttribute("data-a", "m_" + ZURUECK[s]); }); });
  }
  zurueckSetzen(); setTimeout(zurueckSetzen, 800); setTimeout(zurueckSetzen, 3000);
  if (typeof GO_OK !== "undefined") GO_OK.push("m_familie", "m_welt", "m_zeit", "familie", "welt", "zeit", "wetter", "fotos");
  var _show = show;
  show = function (id) {
    if (id === "familie" || id === "welt" || id === "zeit") id = "m_" + id;
    if (id.indexOf("m_") === 0) mappeFuellen(id.slice(2));
    _show(id);
    if (id === "wetter") wetterLaden();
    if (id === "home" || id.indexOf("m_") === 0) setTimeout(passeTexte, 0);
  };
  function passeTexte() { var w = home.querySelector('.ht[data-a="wetter"]'); if (!w || !wetter) return;
    var n = w.lastChild; if (n && n.nodeType === 3) n.nodeValue = "Wetter " + Math.round(wetter.current.temperature_2m) + "°"; }

  /* ---------- Wetter (Open-Meteo, frei, ohne Schlüssel) ---------- */
  var wetter = null, wetterZeit = 0;
  var W = { 0: ["Sonnig", "sonne"], 1: ["Überwiegend sonnig", "sonne"], 2: ["Teils bewölkt", "teils"], 3: ["Bedeckt", "wolke"], 45: ["Nebel", "nebel"], 48: ["Nebel mit Reif", "nebel"],
    51: ["Leichter Nieselregen", "regen"], 53: ["Nieselregen", "regen"], 55: ["Starker Nieselregen", "regen"], 56: ["Gefrierender Niesel", "regen"], 57: ["Gefrierender Niesel", "regen"],
    61: ["Leichter Regen", "regen"], 63: ["Regen", "regen"], 65: ["Starker Regen", "regen"], 66: ["Gefrierender Regen", "regen"], 67: ["Gefrierender Regen", "regen"],
    71: ["Leichter Schneefall", "schnee"], 73: ["Schneefall", "schnee"], 75: ["Starker Schneefall", "schnee"], 77: ["Schneegriesel", "schnee"],
    80: ["Regenschauer", "regen"], 81: ["Regenschauer", "regen"], 82: ["Heftige Schauer", "regen"], 85: ["Schneeschauer", "schnee"], 86: ["Schneeschauer", "schnee"],
    95: ["Gewitter", "gewitter"], 96: ["Gewitter mit Hagel", "gewitter"], 99: ["Gewitter mit Hagel", "gewitter"] };
  function wInfo(c) { return W[c] || ["Wechselhaft", "teils"]; }
  function wBild(art, nacht) {
    var K = 'stroke="#3b2314" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
    var sonne = nacht ? '<path d="M44 14a16 16 0 1 0 14 22 13 13 0 1 1-14-22z" fill="#f5d76e" ' + K + "/>" : '<circle cx="34" cy="28" r="13" fill="#ffc93c" ' + K + '/><path d="M34 6v6M34 44v6M12 28h6M50 28h6M18 12l4 4M46 40l4 4M18 44l4-4M46 16l4-4" ' + K + "/>";
    var wolke = function (x, y, f) { return '<path transform="translate(' + x + "," + y + ')" d="M14 40h34a11 11 0 0 0 0-22 16 16 0 0 0-30 4 9 9 0 0 0-4 18z" fill="' + (f || "#fff") + '" ' + K + "/>"; };
    var g = { sonne: sonne, teils: (nacht ? '<g transform="translate(-6,-6)">' + sonne + "</g>" : '<g transform="translate(-8,-8)">' + sonne + "</g>") + wolke(10, 14),
      wolke: wolke(4, 6, "#e6e1d6") + wolke(12, 16), nebel: wolke(6, 4, "#e6e1d6") + '<path d="M10 54h44M16 61h36" ' + K + "/>",
      regen: wolke(6, 0, "#dfe6ee") + '<path d="M22 50l-4 9M34 50l-4 9M46 50l-4 9" stroke="#1d6fd1" stroke-width="3.4" stroke-linecap="round"/>',
      schnee: wolke(6, 0, "#eef2f6") + '<g fill="#7fb2e5" stroke="#3b2314" stroke-width="1.5"><circle cx="20" cy="54" r="3.4"/><circle cx="33" cy="59" r="3.4"/><circle cx="46" cy="54" r="3.4"/></g>',
      gewitter: wolke(6, 0, "#bfc6cf") + '<path d="M34 46l-8 12h8l-4 10 12-15h-8l4-7z" fill="#ffc93c" ' + K + "/>" };
    return '<svg viewBox="-8 -8 82 82">' + (g[art] || g.teils) + "</svg>";
  }
  function windWort(k) { return k < 6 ? "windstill" : k < 20 ? "leichter Wind" : k < 39 ? "frischer Wind" : k < 62 ? "starker Wind" : "Sturm"; }
  function tipp(c, d) {
    var t = c.temperature_2m, r = d.precipitation_probability_max[0], s = [];
    if (t <= 0) s.push("Es friert: Vorsicht, glatt!"); else if (t < 8) s.push("Kalt: dicke Jacke, Schal und Mütze."); else if (t < 15) s.push("Frisch: eine Jacke mitnehmen."); else if (t > 26) s.push("Heiß: viel trinken und im Schatten bleiben.");
    if (r >= 60) s.push("Heute regnet es wahrscheinlich: Schirm mitnehmen."); else if (r >= 30) s.push("Vielleicht ein Schauer: Schirm einpacken.");
    return s.join(" ") || "Schönes Wetter für einen Spaziergang!";
  }
  function wetterHolen() {
    if (wetter && Date.now() - wetterZeit < 20 * 60000) return Promise.resolve(wetter);
    var u = "https://api.open-meteo.com/v1/forecast?latitude=" + ORT.lat + "&longitude=" + ORT.lon + "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day" +
      "&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Europe%2FBerlin&forecast_days=4";
    return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { wetter = d; wetterZeit = Date.now(); passeTexte(); return d; });
  }
  var wsec = document.createElement("section"); wsec.id = "wetter"; wsec.className = "screen";
  wsec.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>Wetter in Reinbek</h1><div id="wInhalt"><div class="hileer">Wird geladen …</div></div>';
  home.parentNode.insertBefore(wsec, home.nextSibling);
  function uhrzeit(s) { return s.slice(11, 16); }
  function wetterLaden() {
    wetterHolen().then(function (d) {
      var c = d.current, dd = d.daily, i0 = d.hourly.time.indexOf(c.time.slice(0, 13) + ":00"), info = wInfo(c.weather_code), h = "";
      h += '<div class="wjetzt">' + wBild(info[1], !c.is_day) + '<div><div class="wgrad">' + Math.round(c.temperature_2m) + '°</div><div class="wwort">' + info[0] + "</div>" +
        '<div class="wneben">Fühlt sich an wie ' + Math.round(c.apparent_temperature) + "° · " + windWort(c.wind_speed_10m) + "<br>Heute " + Math.round(dd.temperature_2m_min[0]) + "° bis " + Math.round(dd.temperature_2m_max[0]) + "° · Regen " + dd.precipitation_probability_max[0] + " %</div></div></div>";
      h += '<div class="wtipp">' + tipp(c, dd) + "</div>";
      if (i0 > -1) { h += '<div class="wstunden">'; for (var k = 1; k <= 6; k++) { var j = i0 + k * 2; if (!d.hourly.time[j]) break;
        h += "<div>" + uhrzeit(d.hourly.time[j]) + wBild(wInfo(d.hourly.weather_code[j])[1], !d.hourly.is_day[j]) + "<b>" + Math.round(d.hourly.temperature_2m[j]) + "°</b></div>"; } h += "</div>"; }
      h += '<div class="wtage">'; for (var t = 1; t <= 3; t++) { var tag = new Date(dd.time[t] + "T12:00"), wi = wInfo(dd.weather_code[t]);
        h += '<div class="wtag"><b>' + (t === 1 ? "Morgen" : tag.toLocaleDateString("de-DE", { weekday: "long" })) + "</b>" + wBild(wi[1]) + '<div class="wt">' + Math.round(dd.temperature_2m_max[t]) + "° / " + Math.round(dd.temperature_2m_min[t]) + "°</div><div>" + wi[0] + '</div><div class="wr">Regen ' + dd.precipitation_probability_max[t] + " %</div></div>"; }
      h += '</div><div class="big" data-act="wetterVorlesen" style="background:#6b3fa0;margin-top:12px">Die KI erzählt das Wetter</div>' +
        '<div class="kahint">Sonnenaufgang ' + uhrzeit(dd.sunrise[0]) + " Uhr · Sonnenuntergang " + uhrzeit(dd.sunset[0]) + " Uhr</div>";
      $("wInhalt").innerHTML = h;
    }).catch(function () { $("wInhalt").innerHTML = '<div class="hileer">Das Wetter kommt gerade nicht an. Bitte später noch einmal.</div>'; });
  }
  function wetterSatz() {
    if (!wetter) return ""; var c = wetter.current, dd = wetter.daily;
    return "Jetzt sind es " + Math.round(c.temperature_2m) + " Grad in Reinbek, " + wInfo(c.weather_code)[0].toLowerCase() + ". Heute höchstens " + Math.round(dd.temperature_2m_max[0]) + " Grad. " +
      "Morgen: " + wInfo(dd.weather_code[1])[0].toLowerCase() + ", bis " + Math.round(dd.temperature_2m_max[1]) + " Grad. " + tipp(c, dd);
  }
  // die KI erzählt das Wetter selbst (ihre Stimme, ihr Charakter); nur wenn sie nicht kann, wird vorgelesen
  ACT.wetterVorlesen = function () {
    var satz = wetterSatz(); if (!satz) return;
    if (window.kiErzaehle && kiErzaehle("(Sie hat auf „Wetter vorlesen“ getippt. Erzähl ihr jetzt das Wetter in Reinbek, kurz, lebendig und in deiner Art, mit dem Kleidungs-Tipp: " + satz + " Frag danach, ob sie noch etwas wissen möchte.)")) return;
    if (window.kiVorlesen) kiVorlesen(satz);
  };
  window.wetterJetzt = function () { return wetterHolen().then(function () { return wetterSatz(); }); };
  setTimeout(function () { wetterHolen().catch(function () {}); }, 2500);
  setInterval(function () { if (!document.hidden) wetterHolen().catch(function () {}); }, 30 * 60000);

  /* ---------- Fotos: alle Fotos der Familie, Diashow ---------- */
  var fsec = document.createElement("section"); fsec.id = "fotos"; fsec.className = "screen";
  fsec.innerHTML = '<div class="big back" data-act="go" data-a="m_familie">← Zurück</div><h1>Alle Fotos</h1><div class="big green" data-act="diashow" style="margin-bottom:12px">Als Diashow ansehen</div><div id="fotoGrid" class="fotogrid"></div>';
  home.parentNode.insertBefore(fsec, home.nextSibling);
  var dia = document.createElement("div"); dia.id = "diashow"; dia.innerHTML = '<div class="duhr" id="diaUhr"></div><div class="dtext" id="diaText"></div><div class="dpfeil l" data-r="-1">‹</div><div class="dpfeil r" data-r="1">›</div><div class="dzu">✕ Schließen</div>'; document.body.appendChild(dia);
  var fotoListe = [];
  window.fotosHolenKachel = function () { return fotosHolen(); };
  function fotosHolen() {
    if (typeof loadPostData !== "function") return Promise.resolve([]);
    return loadPostData().then(function (l) { fotoListe = l.filter(function (j) { return j.type === "foto" && j.foto && j.from !== "mutti"; }); return fotoListe; });
  }
  ACT.fotosZeigen = function () {
    show("fotos"); $("fotoGrid").innerHTML = '<div class="hileer" style="grid-column:1/-1;aspect-ratio:auto">Fotos werden geladen …</div>';
    fotosHolen().then(function (l) {
      if (!l.length) { $("fotoGrid").innerHTML = '<div class="hileer" style="grid-column:1/-1;aspect-ratio:auto">Noch keine Fotos. Wenn die Familie welche schickt, erscheinen sie hier.</div>'; return; }
      $("fotoGrid").innerHTML = ""; l.forEach(function (j) { var d = document.createElement("div"), im = document.createElement("img");
        d.setAttribute("data-act", "photo"); d.setAttribute("data-a", postCache.list.indexOf(j)); d.appendChild(im); $("fotoGrid").appendChild(d);
        imgUrl(j.foto).then(function (u) { im.src = u; }).catch(function () {}); });
    }).catch(function () { $("fotoGrid").innerHTML = '<div class="hileer" style="grid-column:1/-1">Fotos kommen gerade nicht an.</div>'; });
  };
  // aus der Fotoansicht zurück zu „Alle Fotos“, wenn man von dort kam
  var _photo = ACT.photo; ACT.photo = function (i) { var von = cur; _photo(i); [].forEach.call(document.querySelectorAll("#photo .back"), function (b) { b.setAttribute("data-a", von === "fotos" ? "fotos" : "post"); }); };

  var diaTimer = 0, diaI = 0, diaRahmen = false;
  function diaZeigen(richtung) {
    if (!fotoListe.length) return; if (richtung === -1) diaI = (diaI - 2 + fotoListe.length * 2) % fotoListe.length; var j = fotoListe[diaI % fotoListe.length]; diaI++;
    imgUrl(j.foto).then(function (u) {
      var alt = dia.querySelector("img.an"), im = document.createElement("img"); im.src = u; dia.insertBefore(im, dia.firstChild);
      im.onload = function () { im.classList.add("an"); if (alt) { alt.classList.remove("an"); setTimeout(function () { if (alt.parentNode) alt.parentNode.removeChild(alt); }, 1800); } };
      var wer = typeof cname === "function" ? cname(j.from) : ""; $("diaText").textContent = (j.text ? j.text + " – " : "") + (wer ? "von " + wer : "");
    }).catch(function () {});
    $("diaUhr").textContent = new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  }
  function diaStart(rahmen) {
    fotosHolen().then(function (l) { if (!l.length) return; diaRahmen = !!rahmen; diaI = Math.floor(Math.random() * l.length); dia.classList.add("on"); diaZeigen(); clearInterval(diaTimer); diaTimer = setInterval(diaZeigen, 8000); });
  }
  function diaStopp() { if (!dia.classList.contains("on")) return; dia.classList.remove("on"); clearInterval(diaTimer); [].forEach.call(dia.querySelectorAll("img"), function (i) { i.parentNode.removeChild(i); });
    if (diaRahmen) { diaRahmen = false; show("home"); } }
  ACT.diashow = function () { diaStart(false); };
  dia.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); if (window.klickSperre) klickSperre(600);
    var p = e.target.closest && e.target.closest(".dpfeil");
    if (p) { diaZeigen(+p.getAttribute("data-r")); clearInterval(diaTimer); diaTimer = setInterval(diaZeigen, 8000); if (diaRahmen) diaEnde = Date.now() + 3 * 60000; return; }   // blättern: ‹ zurück, › weiter
    diaStopp(); });
  var diaEnde = 0;

  /* Bilderrahmen „ab und zu“ (Standard an): ruht die Startseite 20 Minuten, zeigt sie für 2 Minuten ein paar Familienfotos –
     höchstens einmal pro Stunde, mit Pfeilen zum Blättern. Wer will, schaltet im Cockpit den Dauer-Bilderrahmen ein (dann nach 5 Minuten, ohne Ende). */
  var ruhe = Date.now();
  ["pointerdown", "touchstart", "keydown"].forEach(function (e) { document.addEventListener(e, function () { ruhe = Date.now(); }, { capture: true, passive: true }); });
  setInterval(function () {
    if (dia.classList.contains("on") && diaRahmen && diaEnde && Date.now() > diaEnde) { diaEnde = 0; diaStopp(); return; }
    var a = ansicht(), h = new Date().getHours(), nacht = $("nachtruhe"), dauer = a.bilderrahmen === true, abUndZu = a.bilderAbUndZu !== false;
    if (window.VORSCHAU || true) return;   // zurzeit keine Fotos von sich aus
    if ((!dauer && !abUndZu) || h < 8 || h >= 21 || document.hidden || dia.classList.contains("on") || cur !== "home") return;
    if (nacht && nacht.classList.contains("on")) return;
    if ((window.kiLaeuft && kiLaeuft()) || (window.dauermusikLaeuft && dauermusikLaeuft()) || (window.ruheJetzt && ruheJetzt())) return;
    if (dauer) { if (Date.now() - ruhe > 5 * 60000) { diaEnde = 0; diaStart(true); } return; }
    var zuletzt = 0; try { zuletzt = +localStorage.getItem("bilderZuletzt") || 0; } catch (e) {}
    if (Date.now() - ruhe > 20 * 60000 && Date.now() - zuletzt > 60 * 60000) { try { localStorage.setItem("bilderZuletzt", Date.now()); } catch (e) {}
      diaEnde = Date.now() + 2 * 60000; diaStart(true); if (window.verlauf) verlauf("bilder", "Ein paar Familienfotos gezeigt (von selbst)"); }
  }, 15000);
})();
