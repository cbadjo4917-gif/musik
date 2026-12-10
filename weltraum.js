/* ---------- Weltraum: Planeten, andere Sonnen, Milchstraße und Galaxien ----------
   Sonne, Planeten, Mond, Pluto und andere Sonnensysteme öffnen sofort in 3D (NASA's Eyes); „Fotos zeigen“ schaltet um.
   Nebel und Galaxien: Foto-Diashow. 3D wird beim Verlassen geschlossen (spart Daten). Die KI kann jedes Ziel öffnen (weltraum_zeigen). */
(function () {
  // [Name, Zeichen, Wikipedia-Titel, NASA-Eyes-Kennung (leer = nur Fotos)]
  var ZIELE = [
    ["Sonne", "☀️", "Sonne", "sun"], ["Merkur", "🪨", "Merkur (Planet)", "mercury"], ["Venus", "🌕", "Venus (Planet)", "venus"], ["Erde", "🌍", "Erde", "earth"],
    ["Mond", "🌙", "Mond", "moon"], ["Mars", "🔴", "Mars (Planet)", "mars"], ["Jupiter", "🟠", "Jupiter (Planet)", "jupiter"], ["Saturn", "🪐", "Saturn (Planet)", "saturn"],
    ["Uranus", "🔵", "Uranus (Planet)", "uranus"], ["Neptun", "🔷", "Neptun (Planet)", "neptune"], ["Pluto", "⚪", "Pluto (Zwergplanet)", "pluto"],
    ["Andere Sonnensysteme", "✨", "TRAPPIST-1", "exo/#/system/TRAPPIST-1"], ["Plejaden", "💫", "Plejaden", ""], ["Orionnebel", "🌫", "Orionnebel", ""], ["Pferdekopfnebel", "🐴", "Pferdekopfnebel", ""],
    ["Milchstraße", "🌌", "Milchstraße", ""], ["Andromeda-Galaxie", "🌀", "Andromedagalaxie", ""]
  ];
  var css = document.createElement("style");
  css.textContent = ".wrgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.wrgrid .tile{min-height:110px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:21px;font-weight:800;text-align:center}.wrgrid .tile b{font-size:44px;line-height:1.1}" +
    "#wrAnsicht{display:none}#wrAnsicht.on{display:block}#wrGrid.aus{display:none}#wrBild,#wr3d{position:relative;height:min(55vh,520px);border-radius:20px;overflow:hidden;background:#05060f;border:3px solid #3b2314;display:flex;align-items:center;justify-content:center;font-size:90px}" +
    "#wrBild img{width:100%;height:100%;object-fit:contain;background:#05060f}#wr3d iframe{position:absolute;inset:0;width:100%;height:100%;border:0}#wrText{font-size:21px;line-height:1.45;margin:12px 0}#wrAnsicht h2{font-family:Fraunces,Georgia,serif;font-size:32px;margin:12px 0 4px}" +
    ".wrknoepfe{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wrknoepfe .big{margin:0!important}";
  document.head.appendChild(css);
  var sec = document.createElement("section"); sec.id = "weltraum"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="wrZurueck">← Zurück</div><h1>Weltraum</h1>' +
    '<div id="wrGrid" class="wrgrid">' + ZIELE.map(function (z, i) { return '<div class="tile" data-act="wrOeffnen" data-a="' + i + '"><b>' + z[1] + "</b>" + z[0] + "</div>"; }).join("") + "</div>" +
    '<div id="wrAnsicht"><div id="wrBild"></div><div id="wr3d" style="display:none"></div><h2 id="wrName"></h2><div id="wrText"></div>' +
    '<div class="wrknoepfe"><div class="big" data-act="wrVorlesen" style="background:#6b3fa0">Vorlesen</div><div class="big" id="wr3dKnopf" data-act="wr3d" style="background:#1d4f91">In 3D ansehen</div></div>' +
    '<div class="big" data-act="wrUebersicht" style="background:#7a6a5a;margin-top:10px!important">Alle Ziele im Weltraum</div></div>';
  var nach = document.getElementById("karte") || document.querySelector(".screen:last-of-type"); nach.parentNode.insertBefore(sec, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("weltraum");
  var akt = -1;
  function $(i) { return document.getElementById(i); }
  function dreiDAus() { $("wr3d").innerHTML = ""; $("wr3d").style.display = "none"; $("wrBild").style.display = ""; }
  function oeffnen(i) {
    var z = ZIELE[i]; if (!z) return; akt = i; dreiDAus();
    $("wrGrid").classList.add("aus"); $("wrAnsicht").classList.add("on"); $("wrName").textContent = z[1] + " " + z[0]; $("wrText").textContent = "";
    $("wrBild").innerHTML = "<span>" + z[1] + "</span>"; $("wr3dKnopf").style.display = z[3] ? "" : "none"; $("wr3dKnopf").textContent = "In 3D ansehen";
    if (window.kzDiashow) kzDiashow(z[2], null, null, $("wrBild"));
    if (typeof lexExtract === "function") lexExtract(z[2]).then(function (a) { if (akt === i) $("wrText").textContent = typeof lexKurz === "function" ? lexKurz(a.text) : a.text.slice(0, 500); }).catch(function () {});
    if (z[3]) ACT.wr3d();   // immer gleich in 3D, wo es das gibt
    window.scrollTo(0, 0);
  }
  ACT.wrOeffnen = function (a) { oeffnen(+a); };
  ACT.wrUebersicht = function () { akt = -1; dreiDAus(); $("wrBild").innerHTML = ""; $("wrAnsicht").classList.remove("on"); $("wrGrid").classList.remove("aus"); };
  ACT.wrZurueck = function () { if (akt > -1) ACT.wrUebersicht(); else show("m_welt"); };
  ACT.wr3d = function () { var z = ZIELE[akt]; if (!z || !z[3]) return;
    if ($("wr3d").style.display !== "none") { dreiDAus(); $("wr3dKnopf").textContent = "In 3D ansehen"; return; }
    $("wrBild").style.display = "none"; $("wr3d").style.display = ""; $("wr3dKnopf").textContent = "Wieder Fotos zeigen";
    $("wr3d").innerHTML = '<iframe src="https://eyes.nasa.gov/apps/' + (z[3].indexOf("/") > -1 ? z[3] : "solar-system/#/" + z[3]) + '?embed=true" allow="accelerometer; fullscreen" title="3D"></iframe>'; };
  ACT.wrVorlesen = function () { var z = ZIELE[akt]; if (z && window.kiVorlesen) kiVorlesen(z[0] + ". " + $("wrText").textContent); };
  // für die KI
  window.weltraumZiele = function () { return ZIELE.map(function (z) { return z[0]; }); };
  window.weltraumZeige = function (name, dreiD) {
    var n = String(name || "").toLowerCase(), i = -1;
    ZIELE.forEach(function (z, k) { if (i < 0 && (z[0].toLowerCase() === n || z[2].toLowerCase().indexOf(n) === 0 || n.indexOf(z[0].toLowerCase()) > -1)) i = k; });
    if (i < 0 && /galax/.test(n)) i = ZIELE.length - 1; if (i < 0 && /sonnensystem|exoplanet|andere sonne|stern/.test(n)) i = 11;
    show("weltraum");
    if (i < 0) { ACT.wrUebersicht(); return { ok: false, hinweis: "Nicht dabei. Gezeigt wird die Übersicht. Möglich: " + window.weltraumZiele().join(", ") }; }
    oeffnen(i);
    return { ok: true, ziel: ZIELE[i][0], dreiD: !!ZIELE[i][3], hinweis: ZIELE[i][3] ? "Die 3D-Ansicht ist offen; mit zwei Fingern kann sie drehen und zoomen." : "Davon gibt es kein 3D, es laufen Fotos nacheinander." };
  };
  var _s = show; show = function (id) { if (id !== "weltraum" && document.getElementById("wr3d")) dreiDAus(); _s(id); };   // 3D beim Verlassen schließen: spart Daten
})();
