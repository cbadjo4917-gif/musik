/* ---------- Weltraum: ein Flug durchs Sonnensystem, ganz von selbst ----------
   Keine Knöpfe: Die 3D-Ansicht (NASA's Eyes) fliegt alle 30 Sekunden zum nächsten Ziel, zoomt heran und
   zwischendurch wieder ganz heraus aufs ganze Sonnensystem. Unten steht groß, wo man gerade ist.
   Die KI kann den Flug zu einem bestimmten Ziel lenken (weltraum_zeigen); danach geht es von dort weiter.
   Beim Verlassen wird die 3D-Ansicht geschlossen (spart Daten). */
(function () {
  var BASIS = "https://eyes.nasa.gov/apps/solar-system/#/";
  // [Anzeige, Kennung bei NASA's Eyes, kurzer Satz]
  var FLUG = [
    ["Unser Sonnensystem", "home", "Die Sonne und ihre Planeten – von ganz weit oben."],
    ["Die Erde", "earth", "Unser blauer Planet."],
    ["Der Mond", "moon", "Unser treuer Begleiter."],
    ["Die Sonne", "sun", "Ein Stern – über hundertmal so groß wie die Erde."],
    ["Merkur", "mercury", "Der Planet, der der Sonne am nächsten ist."],
    ["Venus", "venus", "Der hellste Planet am Abendhimmel."],
    ["Mars", "mars", "Der rote Planet."],
    ["Unser Sonnensystem", "home", "Jetzt geht es weit hinaus …"],
    ["Jupiter", "jupiter", "Der größte Planet."],
    ["Saturn", "saturn", "Der Planet mit den Ringen."],
    ["Uranus", "uranus", "Ein Eisriese, der auf der Seite liegt."],
    ["Neptun", "neptune", "Ganz draußen, tiefblau und stürmisch."],
    ["Pluto", "pluto", "Ein kleiner Zwergplanet am Rand."]
  ];
  var css = document.createElement("style");
  css.textContent = "#weltraum.screen.active{padding:0!important}#wrBuehne{position:fixed;inset:0;background:#000;z-index:50}#wrBuehne iframe{position:absolute;inset:0;width:100%;height:100%;border:0}" +
    "#wrName{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);z-index:3;background:rgba(10,12,40,.82);color:#fff;border-radius:22px;padding:12px 26px;text-align:center;max-width:90%;font:900 34px Fraunces,Georgia,serif;pointer-events:none}" +
    "#wrName small{display:block;font:600 20px Figtree,sans-serif;margin-top:4px;opacity:.9}#wrZu{position:absolute;left:16px;top:16px;z-index:3;background:#fff8e8;color:#3b2314;border:3px solid #3b2314;border-radius:18px;padding:12px 20px;font:800 24px Figtree,sans-serif}";
  document.head.appendChild(css);
  var sec = document.createElement("section"); sec.id = "weltraum"; sec.className = "screen";
  sec.innerHTML = '<div id="wrBuehne"><div id="wrZu" data-act="wrZurueck">← Zurück</div><div id="wrName"></div></div>';
  var nach = document.getElementById("karte") || document.querySelector(".screen:last-of-type"); nach.parentNode.insertBefore(sec, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("weltraum");
  var nr = 0, timer = null, ifr = null;
  function $(i) { return document.getElementById(i); }
  function zeige(i) {
    nr = (i + FLUG.length) % FLUG.length; var f = FLUG[nr], url = BASIS + f[1] + "?embed=true";
    if (!ifr) { ifr = document.createElement("iframe"); ifr.allow = "accelerometer; fullscreen"; ifr.title = "Weltraum"; $("wrBuehne").insertBefore(ifr, $("wrName")); }
    ifr.src = url;   // nur der Teil nach # ändert sich: die Ansicht fliegt weiter, ohne neu zu laden
    $("wrName").innerHTML = ""; $("wrName").appendChild(document.createTextNode(f[0])); var s = document.createElement("small"); s.textContent = f[2]; $("wrName").appendChild(s);
  }
  var seit = 0;
  function los() { clearInterval(timer); seit = Date.now(); timer = setInterval(function () { if (cur !== "weltraum") return;
    if (Date.now() - seit > 15 * 60000) { show("home"); return; }   // nach einer Viertelstunde ohne neuen Wunsch: zurück zur Startseite (spart Daten)
    zeige(nr + 1); }, 30000); }
  function stopp() { clearInterval(timer); if (ifr) { ifr.remove(); ifr = null; } }
  ACT.wrZurueck = function () { if (!(window.wegZurueck && wegZurueck())) show("m_welt"); };   // dorthin, wo sie vorher war
  // für die KI: „Flieg zum Saturn“
  window.weltraumZiele = function () { return FLUG.map(function (f) { return f[0]; }); };
  window.weltraumZeige = function (name) {
    var n = String(name || "").toLowerCase(), i = -1;
    FLUG.forEach(function (f, k) { if (i < 0 && (f[0].toLowerCase().indexOf(n) > -1 || n.indexOf(f[0].toLowerCase().replace(/^(die|der) /, "")) > -1 || f[1] === n)) i = k; });
    show("weltraum"); if (i > -1) { zeige(i); los(); }
    return i > -1 ? { ok: true, ziel: FLUG[i][0], hinweis: "Die Ansicht fliegt jetzt dorthin und danach von selbst weiter durchs Sonnensystem." }
      : { ok: true, hinweis: "Das gibt es dort nicht. Der Flug durchs Sonnensystem läuft (Sonne, Planeten, Mond, Pluto). Bilder von Galaxien oder Nebeln zeigst du mit lexikon_zeigen." };
  };
  var _s = show; show = function (id) { var vorher = cur; _s(id); if (id === "weltraum" && vorher !== "weltraum") { zeige(0); los(); } else if (id !== "weltraum" && vorher === "weltraum") stopp(); };
})();
