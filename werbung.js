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
    if ((st === 1 || st === 3) && j - seitStill > 2500 && (!angezeigtSeit || j - angezeigtSeit < 90000)) { an(); return; }   // höchstens 90 Sekunden, dann lieber zeigen, was YouTube zeigt
    aus();
    // startet seit 15 Sekunden gar nicht: das Video lässt sich hier vermutlich nicht abspielen
    if (st === -1 && j - seitStart > 15000 && !gemeldet) { gemeldet = true;
      $("nowTitle").textContent = "Dieses Video lässt sich hier leider nicht abspielen" + (items.length > 1 ? " – das nächste kommt." : ". Bitte etwas anderes aussuchen.");
      if (items.length > 1) setTimeout(playNext, 2500); }
  }, 500);
  // neues Video: Zähler zurück
  var _load = window.load; if (typeof _load === "function") window.load = load = function (id, ab) { letzteZeit = -1; seitStill = seitStart = Date.now(); angezeigtSeit = 0; gemeldet = false; return _load(id, ab); };
  // Diagnose + Selbsthilfe: Lädt YouTubes Abspiel-Baustein nicht, noch einmal holen; Zustand ans Cockpit melden
  var seitWatch = 0, diagGesendet = 0, neuGeholt = false;
  setInterval(function () {
    if (typeof cur === "undefined" || cur !== "watch") { seitWatch = 0; diagGesendet = 0; neuGeholt = false; return; }
    if (!seitWatch) seitWatch = Date.now(); var d = Date.now() - seitWatch;
    if (d > 5000 && !apiReady && !neuGeholt) { neuGeholt = true; var sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api?n=" + Date.now();
      sc.onerror = function () { window.ytLadeFehler = 1; $("nowTitle").textContent = "YouTube ist gerade nicht erreichbar. Bitte später noch einmal versuchen."; }; document.head.appendChild(sc); }
    if ((d > 9000 && diagGesendet < 1) || (d > 25000 && diagGesendet < 2)) { diagGesendet++;
      var g = { api: typeof YT, rdy: apiReady ? 1 : 0, pl: player ? 1 : 0, lf: window.ytLadeFehler || 0, err: window.ytFehler || 0, app: window.NAHBEI_APP ? 1 : 0, w: aktiv ? 1 : 0 };
      try { g.st = player.getPlayerState(); g.t = Math.round(player.getCurrentTime()); g.m = player.isMuted() ? 1 : 0; g.vol = player.getVolume(); } catch (e) { g.st = "x"; }
      var f = document.querySelector("#watch iframe"); g.fr = f ? (f.offsetWidth + "x" + f.offsetHeight) : 0;
      window.ytDiag = g; try { statusSenden(); } catch (e) {}
      if (!apiReady && diagGesendet === 1) { g.h = {};   // welche Adressen sind von diesem Gerät aus erreichbar?
        [["yt", "https://www.youtube.com/favicon.ico"], ["nc", "https://www.youtube-nocookie.com/favicon.ico"], ["img", "https://i.ytimg.com/vi/e68h3Qwm2OA/default.jpg"], ["go", "https://www.google.com/favicon.ico"], ["gs", "https://www.gstatic.com/images/branding/product/1x/youtube_32dp.png"]].forEach(function (x) {
          var im = new Image(); im.onload = function () { g.h[x[0]] = 1; }; im.onerror = function () { g.h[x[0]] = 0; }; im.src = x[1] + "?n=" + Date.now(); });
        fetch("https://www.youtube.com/iframe_api", { mode: "no-cors", cache: "no-store" }).then(function () { g.h.f = 1; }, function (e) { g.h.f = String(e && e.message).slice(0, 60); }); } }
  }, 1000);
})();
