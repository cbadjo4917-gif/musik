/* ---------- Meine Umgebung: eigene Karte rund um die Villa ----------
   Luftbild oder Stadtplan, mit großen Knöpfen und zwei Fingern zoombar. Man kann nicht verloren gehen:
   Die Karte bleibt in der Nähe der Villa, „Zur Villa“ springt zurück.
   Eingezeichnet: Villa, die Straße Am Rosenplatz, Restaurant Helena mit der roten Blutbuche davor, Eiscafé Veneto. */
(function () {
  if (typeof L === "undefined") return;
  var VILLA = [53.5123, 10.2525], MITTE = [53.51165, 10.2518], ZOOM = 16;
  var ORTE = [   // Lage aus Adressdaten, auf wenige Meter genau – bei Bedarf hier nachjustieren
    { pos: VILLA, art: "haus", text: "Hier wohnst du" },
    { pos: [53.51194, 10.25088], art: "grieche", text: "Helena (Grieche)", dx: -30 },
    { pos: [53.51197, 10.25110], art: "baum", text: "Rote Blutbuche", dx: 30 },
    { pos: [53.51082, 10.25142], art: "eis", text: "Eiscafé Veneto" }
  ];
  var STRASSE = [[53.51150, 10.25132], [53.51200, 10.25113], [53.51238, 10.25100]];   // Am Rosenplatz, Höhe Hausnummer 1 bis 12

  var SYM = {
    haus: '<svg viewBox="-24 -24 48 48"><path d="M-17 13v-17l17-14 17 14v17z" fill="#fff8e8" stroke="#3b2314" stroke-width="3" stroke-linejoin="round"/><rect x="-5" y="2" width="10" height="11" fill="#b2462a" stroke="#3b2314" stroke-width="2"/></svg>',
    grieche: '<svg viewBox="-24 -24 48 48"><rect x="-16" y="-15" width="32" height="29" rx="5" fill="#2f6db5" stroke="#3b2314" stroke-width="2.5"/><path d="M-10-8h20M-10 0h20M-10 8h20" stroke="#fff" stroke-width="3"/><path d="M-16-15h13v13h-13z" fill="#fff"/><path d="M-9.5-15v13M-16-8.5h13" stroke="#2f6db5" stroke-width="3"/></svg>',
    // klar erkennbarer roter Baum: runde rote Krone, brauner Stamm
    baum: '<svg viewBox="-24 -26 48 50"><rect x="-3.5" y="6" width="7" height="16" rx="2" fill="#6b3f22" stroke="#3b2314" stroke-width="2"/><circle cx="0" cy="-6" r="16" fill="#d32f2f" stroke="#3b2314" stroke-width="2.5"/><circle cx="-11" cy="2" r="9" fill="#d32f2f" stroke="#3b2314" stroke-width="2.5"/><circle cx="11" cy="2" r="9" fill="#d32f2f" stroke="#3b2314" stroke-width="2.5"/><circle cx="0" cy="-6" r="13" fill="#d32f2f"/><circle cx="-5" cy="-11" r="5" fill="#ef6b5b"/></svg>',
    eis: '<svg viewBox="-24 -26 48 50"><path d="M-10 0l10 22 10-22z" fill="#e9a93b" stroke="#3b2314" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-5" cy="-4" r="8" fill="#f0a29a" stroke="#3b2314" stroke-width="2.5"/><circle cx="6" cy="-5" r="8" fill="#fff8e8" stroke="#3b2314" stroke-width="2.5"/><circle cx="0" cy="-13" r="7" fill="#8fa23e" stroke="#3b2314" stroke-width="2.5"/></svg>'
  };

  var home = document.getElementById("home"), sec = document.createElement("section"); sec.id = "karte"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>Meine Umgebung</h1>' +
    '<div class="kawahl"><div class="big" data-act="kaArt" data-a="foto" id="kaFoto">Luftbild</div><div class="big" data-act="kaArt" data-a="plan" id="kaPlan">Stadtplan</div></div>' +
    '<div class="kabox"><div id="kaMap"></div><div class="kazoom"><div data-act="kaZoom" data-a="1">+</div><div data-act="kaZoom" data-a="-1">−</div></div></div>' +
    '<div class="big green" data-act="kaVilla">Zur Villa</div><div class="kahint">Mit zwei Fingern auseinanderziehen = näher heran</div>' +
    '<div class="big back" data-act="go" data-a="home" style="margin-top:20px">← Zurück zum Start</div>';
  home.parentNode.insertBefore(sec, home.nextSibling);
  var css = document.createElement("style");
  css.textContent = ".kabox{position:relative;height:min(66vh,620px);border-radius:20px;overflow:hidden;border:3px solid #3b2314;background:#cfc3ad;margin:0 0 12px}#kaMap{position:absolute;inset:0}" +
    ".kazoom{position:absolute;right:12px;top:12px;z-index:500;display:flex;flex-direction:column;gap:10px}.kazoom div{width:68px;height:68px;border-radius:18px;background:#fff8e8;border:3px solid #3b2314;box-shadow:0 4px 0 #3b2314;" +
    "font:900 44px/62px Figtree,sans-serif;text-align:center;color:#3b2314;user-select:none}.kazoom div:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2314}" +
    ".kawahl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}.kawahl .big{margin:0!important;background:#8a7a6a}.kawahl .big.an{background:#1d4f91}" +
    ".kahint{text-align:center;font-size:18px;color:#6b5a4a;margin:8px 0}" +
    ".kaort{background:none;border:0}.kaort svg{width:48px;height:48px;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}" +
    ".kaname{position:absolute;left:50%;top:50px;transform:translateX(-50%);white-space:nowrap;font:800 18px Figtree,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 0 3px #3b2314,0 0 3px #3b2314,0 0 5px #3b2314,0 0 6px #3b2314}" +
    ".kaname.links{left:auto;right:52px;top:14px;transform:none}.kaname.rechts{left:52px;top:14px;transform:none}.kaname.oben{top:-26px}" +
    ".kastr{font:900 19px Fraunces,Georgia,serif;color:#fff;text-shadow:0 0 3px #3b2314,0 0 4px #3b2314,0 0 6px #3b2314;white-space:nowrap;background:none;border:0}" +
    ".leaflet-control-attribution{font-size:11px!important}";
  document.head.appendChild(css);

  var karte = null, foto, plan;
  var LAGE = { "Helena (Grieche)": "links", "Rote Blutbuche": "rechts", "Hier wohnst du": "oben" };
  function bauen() {
    if (karte) { karte.invalidateSize(); return; }
    karte = L.map("kaMap", { center: MITTE, zoom: ZOOM, minZoom: 14, maxZoom: 19, zoomControl: false, attributionControl: true, zoomSnap: 0.5,
      maxBounds: [[53.490, 10.215], [53.535, 10.290]], maxBoundsViscosity: 1, tap: false, boxZoom: false, keyboard: false, bounceAtZoomLimits: false });
    foto = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Luftbild: Esri, Maxar, Earthstar Geographics" });
    plan = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap-Mitwirkende" });
    foto.addTo(karte);
    L.polyline(STRASSE, { color: "#fff3c4", weight: 14, opacity: .55, lineCap: "round", interactive: false }).addTo(karte);
    L.polyline(STRASSE, { color: "#f2c14e", weight: 5, opacity: .95, dashArray: "12 9", interactive: false }).addTo(karte);
    L.marker([STRASSE[0][0] - 0.00006, STRASSE[0][1] + 0.00014], { interactive: false,
      icon: L.divIcon({ className: "kastr", html: "Am Rosenplatz", iconSize: [140, 24], iconAnchor: [0, 12] }) }).addTo(karte);
    ORTE.forEach(function (o) {   // dicht beieinander (Helena und Buche): Bild etwas zur Seite, kleiner Punkt am echten Ort
      var dx = o.dx || 0;
      if (dx) L.circleMarker(o.pos, { radius: 4, color: "#3b2314", weight: 2, fillColor: "#fff", fillOpacity: 1, interactive: false }).addTo(karte);
      L.marker(o.pos, { interactive: false, icon: L.divIcon({ className: "kaort", html: SYM[o.art] + '<div class="kaname ' + (LAGE[o.text] || "") + '">' + o.text + "</div>", iconSize: [48, 48], iconAnchor: [24 - dx, 24] }) }).addTo(karte);
    });
    knoepfe("foto");
  }
  function knoepfe(art) { document.getElementById("kaFoto").classList.toggle("an", art === "foto"); document.getElementById("kaPlan").classList.toggle("an", art === "plan"); }
  ACT.kaArt = function (art) { if (!karte) return; if (art === "plan") { karte.removeLayer(foto); plan.addTo(karte); } else { karte.removeLayer(plan); foto.addTo(karte); } knoepfe(art); };
  ACT.kaZoom = function (d) { if (karte) karte.setZoom(karte.getZoom() + (+d)); };
  ACT.kaVilla = function () { if (karte) karte.flyTo(MITTE, ZOOM, { duration: 0.8 }); };

  /* Kachel auf dem Startbildschirm, nach Himmel */
  var nach = home.querySelector('.ht[data-a="himmel"]') || home.querySelector('.ht[data-a="tv"]'), t = document.createElement("div");
  t.className = "ht c5"; t.setAttribute("data-act", "go"); t.setAttribute("data-a", "karte");
  t.innerHTML = '<span class="ic">' + (document.body.classList.contains("retro") ? "" : '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12l12-5 12 5 12-5v29l-12 5-12-5-12 5z"/><path d="M18 7v29M30 12v29"/></svg>') + "</span>Umgebung";
  if (nach) nach.parentNode.insertBefore(t, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("karte");
  var _s = show; show = function (id) { _s(id); if (id === "karte") setTimeout(bauen, 60); };
})();
