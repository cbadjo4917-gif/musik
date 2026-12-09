/* ---------- Werbung bei Videos ----------
   YouTube erlaubt eingebetteten Seiten nicht, Werbung zu überspringen oder zu erkennen. Darum ein Trick: Läuft das Video
   laut Player, aber die Filmzeit bewegt sich nicht weiter, läuft (fast immer) Werbung. Dann: schwarzes Bild mit
   „Kurz die Werbung abwarten …“ und Ton aus. Sobald der Film wirklich läuft, ist alles wieder da.
   In der iPad-App wird die Werbung zusätzlich automatisch übersprungen, sobald YouTube das erlaubt. */
(function () {
  var box = document.querySelector("#watch .playerbox"); if (!box) return;
  var css = document.createElement("style");
  css.textContent = "#werbung{position:absolute;inset:0;z-index:5;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:#000;color:#fff;text-align:center;padding:20px;border-radius:inherit}" +
    "#werbung.an{display:flex}#werbung b{font:800 clamp(24px,4vw,36px)/1.2 Figtree,system-ui,sans-serif}#werbung small{font:600 clamp(17px,2.4vw,21px)/1.3 Figtree,system-ui,sans-serif;opacity:.75}" +
    "#werbung i{width:46px;height:46px;border-radius:50%;border:5px solid rgba(255,255,255,.25);border-top-color:#ffd400;animation:wdreh 1s linear infinite}@keyframes wdreh{to{transform:rotate(360deg)}}" +
    ".playerbox{position:relative}";
  document.head.appendChild(css);
  var o = document.createElement("div"); o.id = "werbung"; o.innerHTML = "<i></i><b>Kurz die Werbung abwarten …</b><small>Der Ton ist so lange aus. Gleich geht es weiter.</small>"; box.appendChild(o);

  var letzteZeit = -1, seitStill = Date.now(), seitStart = Date.now(), aktiv = false, wirStumm = false, angezeigtSeit = 0, gemeldet = false;
  function an() { if (aktiv) return; aktiv = true; angezeigtSeit = Date.now(); o.classList.add("an");
    try { if (!player.isMuted()) { player.mute(); wirStumm = true; } } catch (e) {} }
  function aus() { if (!aktiv) return; aktiv = false; o.classList.remove("an");
    try { if (wirStumm) player.unMute(); } catch (e) {} wirStumm = false; }
  window.werbungAktiv = function () { return aktiv; };
  o.addEventListener("click", function () { try { player.playVideo(); } catch (e) {} });   // Antippen hilft, falls das Video nur angehalten wartet
  setInterval(function () {
    if (typeof cur === "undefined" || cur !== "watch" || typeof player === "undefined" || !player || !player.getPlayerState) { aus(); letzteZeit = -1; seitStill = seitStart = Date.now(); gemeldet = false; return; }
    var st = -1, t = 0, j = Date.now(); try { st = player.getPlayerState(); t = player.getCurrentTime() || 0; } catch (e) { return; }
    if (Math.abs(t - letzteZeit) > 0.2) { letzteZeit = t; seitStill = j; if (st === 1) { aus(); gemeldet = false; angezeigtSeit = 0; } return; }   // Film läuft
    // Werbung nur annehmen, wenn der Player „spielt“ oder „lädt“ – nicht, wenn das Video gar nicht startet oder angehalten ist
    if (window.ytFehler) { aus(); return; }   // YouTube hat das Video abgelehnt: nicht so tun, als liefe Werbung
    if ((st === 1 || (st === 3 && t > 1)) && j - seitStill > 2500 && (!angezeigtSeit || j - angezeigtSeit < 90000)) { an(); return; }   // höchstens 90 Sekunden, dann lieber zeigen, was YouTube zeigt
    aus();
    // startet seit 15 Sekunden gar nicht: das Video lässt sich hier vermutlich nicht abspielen
    if (st === -1 && j - seitStart > 15000 && !gemeldet) { gemeldet = true;
      $("nowTitle").textContent = "Dieses Video lässt sich hier leider nicht abspielen" + (items.length > 1 ? " – das nächste kommt." : ". Bitte etwas anderes aussuchen.");
      if (items.length > 1) setTimeout(playNext, 2500); }
  }, 500);
  // neues Video: Zähler zurück
  var _load = window.load; if (typeof _load === "function") window.load = load = function (id, ab) { window.ytFehler = 0; letzteZeit = -1; seitStill = seitStart = Date.now(); angezeigtSeit = 0; gemeldet = false; return _load(id, ab); };
  // Diagnose + Selbsthilfe: Lädt YouTubes Abspiel-Baustein nicht, noch einmal holen; Zustand ans Cockpit melden
  var seitWatch = 0, diagGesendet = 0, neuGeholt = false;
  setInterval(function () {
    if (typeof cur === "undefined" || cur !== "watch") { seitWatch = 0; diagGesendet = 0; neuGeholt = false; window.ytHosts = null; return; }
    if (!seitWatch) seitWatch = Date.now(); var d = Date.now() - seitWatch;
    if (d > 5000 && !apiReady && !neuGeholt && !window.ytErsatz) { neuGeholt = true; var sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api?n=" + Date.now();
      sc.onerror = function () { window.ytLadeFehler = 1; $("nowTitle").textContent = "YouTube ist gerade nicht erreichbar. Bitte später noch einmal versuchen."; }; document.head.appendChild(sc); }
    if (d > 4000 && !window.ytHosts) { var H = window.ytHosts = {};   // welche Adressen sind von diesem Gerät aus erreichbar?
      [["yt", "https://www.youtube.com/favicon.ico"], ["nc", "https://www.youtube-nocookie.com/favicon.ico"], ["img", "https://i.ytimg.com/vi/e68h3Qwm2OA/default.jpg"], ["go", "https://www.google.com/favicon.ico"], ["y2", "https://youtube.com/favicon.ico"], ["m", "https://m.youtube.com/favicon.ico"], ["gv", "https://redirector.googlevideo.com/favicon.ico"], ["gs", "https://www.gstatic.com/images/branding/product/1x/youtube_32dp.png"]].forEach(function (x) {
        var im = new Image(), t0 = Date.now(); im.onload = function () { H[x[0]] = 1; }; im.onerror = function () { H[x[0]] = "0/" + (Date.now() - t0); }; im.src = x[1] + "?n=" + Date.now(); });
      var t1 = Date.now(); fetch("https://www.youtube.com/iframe_api", { mode: "no-cors", cache: "no-store", redirect: "manual" }).then(function (r) { H.f = r.type + "/" + (Date.now() - t1); }, function (e) { H.f = "E:" + String(e && e.message).slice(0, 50) + "/" + (Date.now() - t1); });
      fetch("https://dns.google/resolve?name=www.youtube.com&type=A", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) { H.dns = d.Status + ":" + ((d.Answer || []).slice(-1)[0] || {}).data; }, function () { H.dns = "E"; });
      fetch("https://ipapi.co/json/", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) { H.netz = String(d.org || "").slice(0, 40) + "/" + (d.asn || ""); var q = 0, ip = String(d.ip || ""); for (var i = 0; i < ip.length; i++) q = (q * 31 + ip.charCodeAt(i)) % 99991; H.ipk = q + (ip.indexOf(":") >= 0 ? "v6" : "v4"); }, function () { H.netz = "E"; });
      var t2 = Date.now(); fetch("version.txt?gross=" + t2, { cache: "no-store" }).then(function () { H.wir = Date.now() - t2; }, function () { H.wir = "E"; });
      [["g1", "https://redirector.googlevideo.com/generate_204"], ["g2", "https://manifest.googlevideo.com/generate_204"], ["g3", "https://www.youtube.com/generate_204"], ["g4", "https://www.google.com/generate_204"]].forEach(function (x) { var t3 = Date.now();
        fetch(x[1], { mode: "no-cors", cache: "no-store" }).then(function () { H[x[0]] = "ok/" + (Date.now() - t3); }, function () { H[x[0]] = "E/" + (Date.now() - t3); }); });
      try { var vv = document.createElement("video"); H.hls = vv.canPlayType("application/vnd.apple.mpegurl") ? 1 : 0; H.mse = window.ManagedMediaSource ? "m" : (window.MediaSource ? "s" : 0); H.ua = (navigator.userAgent.match(/OS ([\d_]+)/) || [])[1] || ""; } catch (e) {}
      H.on = navigator.onLine ? 1 : 0; try { H.net = (navigator.connection || {}).effectiveType || ""; } catch (e) {} }
    if ((d > 10000 && diagGesendet < 1) || (d > 20000 && diagGesendet < 2)) { diagGesendet++;
      var g = { api: typeof YT, rdy: apiReady ? 1 : 0, pl: player ? 1 : 0, lf: window.ytLadeFehler || 0, err: window.ytFehler || 0, app: window.NAHBEI_APP ? 1 : 0, ers: window.ytErsatz || 0, h: window.ytHosts };
      try { g.st = player.getPlayerState(); g.t = Math.round(player.getCurrentTime()); } catch (e) { g.st = "x"; }
      try { g.dau = Math.round(player.getDuration() || 0); g.gel = Math.round((player.getVideoLoadedFraction() || 0) * 100); g.tit = String((player.getVideoData() || {}).title || "").slice(0, 30); g.stumm = player.isMuted() ? 1 : 0; g.w = aktiv ? 1 : 0; } catch (e) {}
      window.ytDiag = g; try { statusZuletzt = 0; statusSenden(); } catch (e) {} }
  }, 1000);
})();
