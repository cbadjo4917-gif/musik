/* ---------- Radio: Live-Sender ----------
   Feste Stream-Adressen; wenn eine nicht geht, sucht die App den Sender im freien Verzeichnis radio-browser.info. */
(function () {
  var SENDER = [
    ["NDR 90,3", "Hamburg-Welle: Musik und Nachrichten aus Hamburg", "https://icecast.ndr.de/ndr/ndr903/hamburg/mp3/128/stream.mp3"],
    ["NDR Schlager", "Schlager rund um die Uhr", "https://icecast.ndr.de/ndr/ndrschlager/live/mp3/128/stream.mp3"],
    ["WDR 4", "Oldies und Schlager", "https://wdr-wdr4-live.icecastssl.wdr.de/wdr/wdr4/live/mp3/128/stream.mp3"],
    ["NDR Kultur", "Klassik und Kultur", "https://icecast.ndr.de/ndr/ndrkultur/live/mp3/128/stream.mp3"],
    ["Klassik Radio", "Klassische Musik zum Entspannen", "https://stream.klassikradio.de/live/mp3-128/stream.klassikradio.de/"],
    ["NDR Info", "Nachrichten aus Norddeutschland", "https://icecast.ndr.de/ndr/ndrinfo/hamburg/mp3/128/stream.mp3"],
    ["Deutschlandfunk", "Nachrichten und Gespräche", "https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3"],
    ["Deutschlandfunk Kultur", "Kultur, Hörspiele, Musik", "https://st02.sslstream.dlf.de/dlf/02/128/mp3/stream.mp3"],
    ["NDR 2", "Pop und Nachrichten", "https://icecast.ndr.de/ndr/ndr2/hamburg/mp3/128/stream.mp3"],
    ["Radio Hamburg", "Hamburgs Privatsender", ""]
  ];
  window.RADIO = SENDER;
  /* Original-Logos der Sender: das Logo-Bild aus dem Wikipedia-Artikel des Senders, sonst das Senderbild aus dem Radio-Verzeichnis */
  var WIKI_RADIO = ["NDR 90,3", "NDR Schlager", "WDR 4", "NDR Kultur", "Klassik Radio", "NDR Info", "Deutschlandfunk", "Deutschlandfunk Kultur", "NDR 2", "Radio Hamburg"];
  var WIKI_TV = { "NDR Hamburg": "NDR Fernsehen", "Das Erste": "Das Erste", "ZDF": "ZDF", "Tagesschau 24": "Tagesschau24", "3sat": "3sat", "arte": "Arte", "Phoenix": "Phoenix (Fernsehsender)", "ARD-alpha": "ARD alpha" };
  function logoUrl(titel, radioName) {
    var k = "logo2_" + titel, c = null; try { c = localStorage.getItem(k); } catch (e) {}
    if (c) return Promise.resolve(c === "-" ? "" : c);
    return fetch("https://de.wikipedia.org/w/api.php?format=json&origin=*&action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize=240&redirects=1&titles=" + encodeURIComponent(titel))
      .then(function (r) { return r.json(); }).then(function (d) { var p = d.query.pages, x = p[Object.keys(p)[0]];
        var u = x && x.thumbnail && /logo|\.svg/i.test((x.pageimage || "") + x.thumbnail.source) ? x.thumbnail.source : "";
        if (u || !radioName) return u;
        return fetch("https://de1.api.radio-browser.info/json/stations/byname/" + encodeURIComponent(radioName) + "?limit=5&order=clickcount&reverse=true").then(function (r) { return r.json(); })
          .then(function (l) { var f = (l || []).filter(function (s) { return /^https:/.test(s.favicon || ""); })[0]; return f ? f.favicon : ""; }); })
      .then(function (u) { try { localStorage.setItem(k, u || "-"); } catch (e) {} return u; }, function () { return ""; });
  }
  function logoSetzen(tile, url, name) { var sp = tile.querySelector("span"); if (!sp || !url) return;
    sp.className = "rbild senderlogo"; sp.innerHTML = ""; var im = document.createElement("img"); im.alt = name; im.src = url; im.onerror = function () { try { localStorage.removeItem("logo2_" + name); } catch (e) {} }; sp.appendChild(im); }
  window.senderLogos = function () {
    var rt = document.querySelectorAll("#radioTiles .tile"); WIKI_RADIO.forEach(function (t, i) { if (rt[i] && !rt[i].querySelector(".senderlogo")) logoUrl(t, SENDER[i][0]).then(function (u) { logoSetzen(rt[i], u, t); }); });
    var tt = document.querySelectorAll("#tvTiles .tile"); if (typeof TV !== "undefined") TV.forEach(function (ch, i) { var w = WIKI_TV[ch[1]]; if (w && tt[i] && !tt[i].querySelector(".senderlogo")) logoUrl(w).then(function (u) { logoSetzen(tt[i], u, w); }); });
  };
  var au = new Audio(), aktuell = -1, freigegeben = false, versuch = 0;
  au.preload = "none";
  // iPhone: Ton darf nur nach einem Tipp starten. Beim ersten Tipp einmal kurz freischalten, dann darf auch die KI später einschalten.
  function freischalten() { if (freigegeben) return; freigegeben = true; try { au.muted = true; var p = au.play(); if (p && p.catch) p.catch(function () {}); au.pause(); au.muted = false; } catch (e) {} }
  document.addEventListener("touchend", freischalten, { passive: true }); document.addEventListener("click", freischalten);

  /* Bildschirm */
  var home = document.getElementById("home"), sec = document.createElement("section"); sec.id = "radio"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>📻 Radio</h1>' +
    '<div id="radioJetzt" class="radiojetzt" style="display:none"><div class="rjname" id="rjName"></div><div class="rjinfo" id="rjInfo"></div>' +
    '<div class="rjknoepfe"><div class="big green" data-act="radioPause" id="rjPause">Pause</div><div class="big" data-act="radioAus" style="background:#b22222">Ausschalten</div></div></div>' +
    '<div class="hint center"><b>Einen Sender antippen</b></div><div class="tiles" id="radioTiles"></div><div class="big back" data-act="go" data-a="home" style="margin-top:20px">← Zurück zum Start</div>';
  home.parentNode.insertBefore(sec, home.nextSibling);
  var h = ""; SENDER.forEach(function (s, i) { h += '<div class="tile" data-act="radioAn" data-a="' + i + '"><span>📻</span>' + s[0] + "<small>" + s[1] + "</small></div>"; });
  document.getElementById("radioTiles").innerHTML = h;
  var css = document.createElement("style");
  css.textContent = ".senderlogo{display:flex!important;align-items:center;justify-content:center;background:#fff;border-radius:14px;border:2px solid #e5e0d6;padding:6px;box-sizing:border-box}.senderlogo img{max-width:100%;max-height:100%;object-fit:contain}" +
    "#radioTiles .tile > span.senderlogo{width:120px;height:66px;margin:0 auto 8px}#tvTiles .tile > span.senderlogo{width:64px;height:48px;margin:0}" +
    "body.retro .senderlogo{border:3px solid #3b2314}" +
    "#radioTiles .tile small{display:block;font-size:16px;font-weight:600;color:#6b5a4a;margin-top:4px;font-family:Figtree,sans-serif}#radioTiles .tile.laeuft{outline:5px solid #16a34a;outline-offset:-2px}" +
    ".radiojetzt{background:#fff;border:3px solid #16a34a;border-radius:20px;padding:14px;margin:0 0 16px;text-align:center}.rjname{font-size:30px;font-weight:900}.rjinfo{font-size:19px;color:#555;margin:4px 0 10px}" +
    ".rjknoepfe{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rjknoepfe .big{margin:0}" +
    "#radioLeiste{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 6px);z-index:23;display:none;align-items:center;gap:10px;background:#16a34a;color:#fff;border-radius:99px;padding:8px 8px 8px 16px;font-size:19px;font-weight:800;box-shadow:0 6px 16px rgba(0,0,0,.3);max-width:94vw;white-space:nowrap}" +
    "#radioLeiste b{background:#fff;color:#b22222;border-radius:99px;padding:6px 12px}body.fsan #radioLeiste{display:none!important}";
  document.head.appendChild(css);
  // Kleine Leiste oben, wenn das Radio woanders weiterläuft
  var leiste = document.createElement("div"); leiste.id = "radioLeiste"; leiste.setAttribute("data-act", "go"); leiste.setAttribute("data-a", "radio");
  leiste.innerHTML = '<span id="rlName"></span><b data-act="radioAus">Aus</b>'; document.body.appendChild(leiste);

  // Kachel auf dem Startbildschirm, gleich nach Musik
  var musik = home.querySelector('.ht[data-a="musik"]'), t = document.createElement("div");
  t.className = "ht c12"; t.setAttribute("data-act", "go"); t.setAttribute("data-a", "radio");
  t.innerHTML = '<span class="ic">' + (typeof ticSvg === "function" && TIC.radio ? ticSvg("radio").replace('stroke="currentColor"', 'stroke="#fff"') : "") + "</span>Radio";
  if (musik) musik.parentNode.insertBefore(t, musik.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("radio");

  function anzeigen() {
    var an = aktuell > -1 && !au.paused;
    document.getElementById("radioJetzt").style.display = aktuell > -1 ? "" : "none";
    if (aktuell > -1) { document.getElementById("rjName").textContent = SENDER[aktuell][0]; document.getElementById("rjPause").textContent = au.paused ? "Weiter" : "Pause"; }
    var ts = document.querySelectorAll("#radioTiles .tile"); for (var i = 0; i < ts.length; i++) ts[i].classList.toggle("laeuft", i === aktuell);
    leiste.style.display = an && cur !== "radio" ? "flex" : "none"; document.body.classList.toggle("radioan", !!(an && cur !== "radio")); document.getElementById("rlName").textContent = aktuell > -1 ? "Radio: " + SENDER[aktuell][0] : "";
  }
  setInterval(anzeigen, 700);
  function info(t) { document.getElementById("rjInfo").textContent = t; }
  function suche(i) {   // Ersatz-Adresse aus dem freien Radio-Verzeichnis
    return fetch("https://de1.api.radio-browser.info/json/stations/byname/" + encodeURIComponent(SENDER[i][0]) + "?limit=8&hidebroken=true&order=clickcount&reverse=true")
      .then(function (r) { return r.json(); }).then(function (l) { var x = (l || []).filter(function (s) { return s.url_resolved && /^https:/.test(s.url_resolved) && s.countrycode === "DE"; })[0] || (l || []).filter(function (s) { return /^https:/.test(s.url_resolved || ""); })[0];
        if (!x) throw 0; SENDER[i][2] = x.url_resolved; return x.url_resolved; });
  }
  function spiele(i, url) {
    au.src = url; au.load(); au.volume = 1; if (window.vollLaut) vollLaut(); var p = au.play(); info("Wird eingeschaltet …");
    if (p && p.then) p.then(function () { info(SENDER[i][1]); }, function () { info("Bitte noch einmal auf den Sender tippen."); });
  }
  au.addEventListener("playing", function () { if (aktuell > -1) info(SENDER[aktuell][1]); });
  au.addEventListener("error", function () { if (aktuell < 0 || !au.getAttribute("src")) return;
    if (versuch++ < 1) { var i = aktuell; info("Suche den Sender …"); suche(i).then(function (u) { if (aktuell === i) spiele(i, u); }, function () { info("Dieser Sender geht gerade nicht. Bitte einen anderen wählen."); }); }
    else info("Dieser Sender geht gerade nicht. Bitte einen anderen wählen."); });
  window.radioAn = function (i) {
    i = +i; if (!SENDER[i]) return; aktuell = i; versuch = 0;
    if (typeof VORSCHAU !== "undefined" && VORSCHAU) { info("Vorschau: läuft auf Muttis Gerät."); anzeigen(); return; }
    try { if (typeof player !== "undefined" && player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    if (SENDER[i][2]) spiele(i, SENDER[i][2]); else { info("Suche den Sender …"); suche(i).then(function (u) { if (aktuell === i) spiele(i, u); }, function () { info("Dieser Sender geht gerade nicht."); }); }
    anzeigen();
  };
  window.radioAktuell = function () { return aktuell; };
  window.radioAus = function () { aktuell = -1; try { au.pause(); au.removeAttribute("src"); au.load(); } catch (e) {} anzeigen(); };
  ACT.radioAn = function (i) { radioAn(i); if (cur !== "radio") show("radio"); window.scrollTo(0, 0); };
  ACT.radioAus = function () { radioAus(); };
  ACT.radioPause = function () { if (au.paused) { var p = au.play(); if (p && p.catch) p.catch(function () {}); } else au.pause(); anzeigen(); };
  // Radio aus, sobald Video, Fernsehen, Hörbuch oder die KI spricht
  setTimeout(senderLogos, 1500);
  var _s = show; show = function (id) { if (id === "radio" || id === "tv") setTimeout(senderLogos, 300); if (["watch", "tvwatch", "lvplay", "ki"].indexOf(id) > -1 && aktuell > -1) radioAus(); _s(id); anzeigen(); };
  if (typeof FERN_NO !== "undefined") { FERN_NO.radioAn = 0; }
})();
