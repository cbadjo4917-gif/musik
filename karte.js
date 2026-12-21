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
  /* Bekannte Sehenswürdigkeiten: [Name, Breite, Länge, Bild, Wikipedia-Titel, kurzer Satz, Ebene] – Ebene 1 = Welt, 2 = Deutschland, 3 = Hamburg/Reinbek */
  var ZIELE = [
    ["Schloss Reinbek", 53.50729, 10.25420, "🏰", "Schloss Reinbek", "Das Renaissance-Schloss ganz in deiner Nähe, gebaut um 1576.", 3],
    ["Bergedorfer Schloss", 53.4877, 10.2134, "🏰", "Bergedorfer Schloss", "Das einzige Schloss Hamburgs, mit Wassergraben.", 3],
    ["Elbphilharmonie", 53.5413, 9.9841, "🎼", "Elbphilharmonie", "Hamburgs Konzerthaus auf dem alten Kaispeicher, eröffnet 2017.", 3],
    ["Michel", 53.5482, 9.9787, "⛪", "Hauptkirche Sankt Michaelis (Hamburg)", "Hamburgs Wahrzeichen, die Hauptkirche St. Michaelis.", 3],
    ["Hamburger Rathaus", 53.5507, 9.9925, "🏛", "Hamburger Rathaus", "Das prächtige Rathaus am Rathausmarkt mit 647 Räumen.", 3],
    ["Speicherstadt", 53.5436, 9.9906, "🧱", "Speicherstadt", "Die roten Backstein-Speicher an den Fleeten, Weltkulturerbe.", 3],
    ["Landungsbrücken", 53.5458, 9.9663, "⚓", "St. Pauli-Landungsbrücken", "Hier legen die Hafenfähren an, mit Blick auf den Hafen.", 3],
    ["Hagenbecks Tierpark", 53.5950, 9.9406, "🐘", "Tierpark Hagenbeck", "Der berühmte Tierpark in Stellingen, seit 1907.", 3],
    ["Brandenburger Tor", 52.5163, 13.3777, "🏛", "Brandenburger Tor", "Berlins Wahrzeichen und Symbol der Wiedervereinigung.", 2],
    ["Kölner Dom", 50.9413, 6.9583, "⛪", "Kölner Dom", "Die große gotische Kathedrale, über 600 Jahre Bauzeit.", 2],
    ["Schloss Neuschwanstein", 47.5576, 10.7498, "🏰", "Schloss Neuschwanstein", "Das Märchenschloss von König Ludwig II. in Bayern.", 2],
    ["Zugspitze", 47.4211, 10.9853, "🏔", "Zugspitze", "Deutschlands höchster Berg, 2962 Meter.", 2],
    ["Frauenkirche Dresden", 51.0519, 13.7416, "⛪", "Frauenkirche (Dresden)", "Die Kirche wurde nach dem Krieg wieder aufgebaut und 2005 geweiht.", 2],
    ["Holstentor Lübeck", 53.8665, 10.6797, "🏰", "Holstentor", "Das alte Stadttor von Lübeck, früher auf dem 50-Mark-Schein.", 2],
    ["Kreidefelsen Rügen", 54.5737, 13.6652, "🏞", "Königsstuhl (Rügen)", "Die weißen Kreidefelsen an der Ostsee, berühmt durch Caspar David Friedrich.", 2],
    ["Sylt", 54.9079, 8.3105, "🏖", "Sylt", "Die nördlichste Insel Deutschlands mit Dünen und Strand.", 2],
    ["Heidelberger Schloss", 49.4106, 8.7153, "🏰", "Heidelberger Schloss", "Die berühmte Schlossruine über dem Neckar.", 2],
    ["Loreley", 50.1395, 7.7290, "🏞", "Loreley", "Der sagenumwobene Felsen am Rhein.", 2],
    ["Eiffelturm", 48.8584, 2.2945, "🗼", "Eiffelturm", "Der Eisenturm in Paris, 330 Meter hoch, gebaut 1889.", 1],
    ["Mont-Saint-Michel", 48.6361, -1.5115, "🏰", "Mont-Saint-Michel", "Die Klosterinsel im Wattenmeer der Normandie.", 1],
    ["Big Ben", 51.5007, -0.1246, "🕰", "Big Ben", "Die berühmte Glocke im Uhrturm am Parlament in London.", 1],
    ["Tower Bridge", 51.5055, -0.0754, "🌉", "Tower Bridge", "Die Klappbrücke über die Themse in London.", 1],
    ["Stonehenge", 51.1789, -1.8262, "🪨", "Stonehenge", "Ein Steinkreis aus der Jungsteinzeit in England.", 1],
    ["Kolosseum", 41.8902, 12.4922, "🏛", "Kolosseum", "Das große Amphitheater im alten Rom.", 1],
    ["Petersdom", 41.9022, 12.4539, "⛪", "Petersdom", "Die größte Kirche der Christenheit im Vatikan.", 1],
    ["Schiefer Turm von Pisa", 43.7230, 10.3966, "🗼", "Schiefer Turm von Pisa", "Der berühmte schiefe Glockenturm in der Toskana.", 1],
    ["Markusplatz Venedig", 45.4341, 12.3388, "⛵", "Markusplatz", "Der Platz mit dem Markusdom in Venedig.", 1],
    ["Akropolis", 37.9715, 23.7257, "🏛", "Akropolis (Athen)", "Der Burgberg von Athen mit dem Parthenon-Tempel.", 1],
    ["Sagrada Família", 41.4036, 2.1744, "⛪", "Sagrada Família", "Gaudís riesige Kirche in Barcelona, seit 1882 im Bau.", 1],
    ["Alhambra", 37.1761, -3.5881, "🏰", "Alhambra", "Die maurische Burg in Granada mit wunderschönen Gärten.", 1],
    ["Wiener Riesenrad", 48.2166, 16.3958, "🎡", "Wiener Riesenrad", "Das Riesenrad im Wiener Prater, seit 1897.", 1],
    ["Schloss Schönbrunn", 48.1845, 16.3122, "🏰", "Schloss Schönbrunn", "Das Sommerschloss der Kaiserin Sisi in Wien.", 1],
    ["Prager Burg", 50.0901, 14.4004, "🏰", "Prager Burg", "Die riesige Burg über der Moldau in Prag.", 1],
    ["Matterhorn", 45.9763, 7.6586, "🏔", "Matterhorn", "Der berühmte spitze Berg in der Schweiz, 4478 Meter.", 1],
    ["Atomium", 50.8949, 4.3415, "⚛", "Atomium", "Das Bauwerk aus neun Kugeln in Brüssel, von 1958.", 1],
    ["Kleine Meerjungfrau", 55.6929, 12.5993, "🧜", "Die kleine Meerjungfrau (Kopenhagen)", "Die kleine Bronzefigur am Hafen von Kopenhagen.", 1],
    ["Nordkap", 71.1685, 25.7838, "🧭", "Nordkap", "Der Felsen ganz im Norden Norwegens, Mitternachtssonne im Sommer.", 1],
    ["Rijksmuseum Amsterdam", 52.3600, 4.8852, "🖼", "Rijksmuseum", "Das große Museum mit Rembrandts Nachtwache.", 1],
    ["Freiheitsstatue", 40.6892, -74.0445, "🗽", "Freiheitsstatue", "Die Statue im Hafen von New York, ein Geschenk Frankreichs.", 1],
    ["Empire State Building", 40.7484, -73.9857, "🏙", "Empire State Building", "Der berühmte Wolkenkratzer in New York von 1931.", 1],
    ["Niagarafälle", 43.0962, -79.0377, "💧", "Niagarafälle", "Die gewaltigen Wasserfälle zwischen den USA und Kanada.", 1],
    ["Golden Gate Bridge", 37.8199, -122.4783, "🌉", "Golden Gate Bridge", "Die rote Hängebrücke in San Francisco.", 1],
    ["Grand Canyon", 36.1069, -112.1129, "🏜", "Grand Canyon", "Die riesige Schlucht des Colorado-Flusses in Arizona.", 1],
    ["Hollywood", 34.1341, -118.3215, "🎬", "Hollywood Sign", "Der berühmte weiße Schriftzug über Los Angeles.", 1],
    ["Christus-Statue Rio", -22.9519, -43.2105, "✝", "Cristo Redentor", "Die große Christus-Statue über Rio de Janeiro.", 1],
    ["Machu Picchu", -13.1631, -72.5450, "⛰", "Machu Picchu", "Die Inka-Stadt hoch in den Anden von Peru.", 1],
    ["Osterinsel", -27.1258, -109.2767, "🗿", "Moai", "Die geheimnisvollen Steinfiguren auf der Osterinsel.", 1],
    ["Pyramiden von Gizeh", 29.9792, 31.1342, "🔺", "Pyramiden von Gizeh", "Die großen Pyramiden in Ägypten, über 4500 Jahre alt.", 1],
    ["Petra", 30.3285, 35.4444, "🏛", "Petra (Jordanien)", "Die Felsenstadt in Jordanien, in den roten Stein gehauen.", 1],
    ["Jerusalem", 31.7767, 35.2345, "🕍", "Klagemauer", "Die Altstadt von Jerusalem mit der Klagemauer.", 1],
    ["Burj Khalifa", 25.1972, 55.2744, "🏙", "Burj Khalifa", "Das höchste Gebäude der Welt in Dubai, 828 Meter.", 1],
    ["Taj Mahal", 27.1751, 78.0421, "🕌", "Taj Mahal", "Das weiße Grabmal aus Marmor in Indien.", 1],
    ["Mount Everest", 27.9881, 86.9250, "🏔", "Mount Everest", "Der höchste Berg der Erde, 8849 Meter.", 1],
    ["Chinesische Mauer", 40.3587, 116.0204, "🧱", "Chinesische Mauer", "Die tausende Kilometer lange Mauer in China.", 1],
    ["Angkor Wat", 13.4125, 103.8670, "🛕", "Angkor Wat", "Die riesige Tempelanlage in Kambodscha.", 1],
    ["Fuji", 35.3606, 138.7274, "🗻", "Fuji (Vulkan)", "Japans heiliger Berg mit der Schneekappe.", 1],
    ["Opernhaus Sydney", -33.8568, 151.2153, "🎭", "Opernhaus Sydney", "Das Opernhaus mit den Dächern wie Segel in Australien.", 1],
    ["Uluru", -25.3444, 131.0369, "🪨", "Uluru", "Der große rote Felsen mitten in Australien.", 1],
    ["Kilimandscharo", -3.0674, 37.3556, "🏔", "Kilimandscharo", "Afrikas höchster Berg, mit Schnee am Äquator.", 1],
    ["Victoriafälle", -17.9243, 25.8572, "💧", "Victoriafälle", "Die mächtigen Wasserfälle des Sambesi in Afrika.", 1],
    ["Tafelberg Kapstadt", -33.9628, 18.4098, "⛰", "Tafelberg", "Der flache Berg über Kapstadt in Südafrika.", 1]
  ];
  var TOP = ["Eiffelturm", "Big Ben", "Kolosseum", "Akropolis", "Nordkap", "Freiheitsstatue", "Grand Canyon", "Christus-Statue Rio", "Machu Picchu", "Pyramiden von Gizeh", "Taj Mahal", "Mount Everest", "Chinesische Mauer", "Fuji", "Opernhaus Sydney", "Kilimandscharo", "Victoriafälle", "Burj Khalifa"];
  var STRASSE = [[53.51150, 10.25132], [53.51200, 10.25113], [53.51238, 10.25100]];   // Am Rosenplatz, Höhe Hausnummer 1 bis 12

  var SYM = {
    haus: '<svg viewBox="-24 -24 48 48"><path d="M-17 13v-17l17-14 17 14v17z" fill="#fff8e8" stroke="#3b2314" stroke-width="3" stroke-linejoin="round"/><rect x="-5" y="2" width="10" height="11" fill="#b2462a" stroke="#3b2314" stroke-width="2"/></svg>',
    grieche: '<svg viewBox="-24 -24 48 48"><rect x="-16" y="-15" width="32" height="29" rx="5" fill="#2f6db5" stroke="#3b2314" stroke-width="2.5"/><path d="M-10-8h20M-10 0h20M-10 8h20" stroke="#fff" stroke-width="3"/><path d="M-16-15h13v13h-13z" fill="#fff"/><path d="M-9.5-15v13M-16-8.5h13" stroke="#2f6db5" stroke-width="3"/></svg>',
    // klar erkennbarer roter Baum: runde rote Krone, brauner Stamm
    baum: '<svg viewBox="-24 -26 48 50"><rect x="-3.5" y="6" width="7" height="16" rx="2" fill="#6b3f22" stroke="#3b2314" stroke-width="2"/><circle cx="0" cy="-6" r="16" fill="#d32f2f" stroke="#3b2314" stroke-width="2.5"/><circle cx="-11" cy="2" r="9" fill="#d32f2f" stroke="#3b2314" stroke-width="2.5"/><circle cx="11" cy="2" r="9" fill="#d32f2f" stroke="#3b2314" stroke-width="2.5"/><circle cx="0" cy="-6" r="13" fill="#d32f2f"/><circle cx="-5" cy="-11" r="5" fill="#ef6b5b"/></svg>',
    eis: '<svg viewBox="-24 -26 48 50"><path d="M-10 0l10 22 10-22z" fill="#e9a93b" stroke="#3b2314" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-5" cy="-4" r="8" fill="#f0a29a" stroke="#3b2314" stroke-width="2.5"/><circle cx="6" cy="-5" r="8" fill="#fff8e8" stroke="#3b2314" stroke-width="2.5"/><circle cx="0" cy="-13" r="7" fill="#8fa23e" stroke="#3b2314" stroke-width="2.5"/></svg>'
  };

  var home = document.getElementById("home"), sec = document.createElement("section"); sec.id = "karte"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>Meine Karte</h1>' +
    '<div class="kabox"><div id="kaMap"></div><div class="kazoom"><div data-act="kaZoom" data-a="1">+</div><div data-act="kaZoom" data-a="-1">−</div></div>' +
    '<div class="kaart"><div data-act="kaArt" data-a="foto" id="kaFoto">Luftbild</div><div data-act="kaArt" data-a="plan" id="kaPlan">Stadtplan</div></div><div id="kaWo" class="kawo"></div></div>' +
    '<div class="kawahl4"><div class="big green" data-act="kaVilla">Nach Hause</div><div class="big" data-act="kaWelt" style="background:#1d4f91">Ganze Welt</div>' +
    '<div class="big" data-act="weltZufall" style="background:#b45309">Überrasch mich!</div><div class="big" data-act="weltAlbum" id="weltAlbumBtn" style="background:#6b3fa0">Meine Entdeckungen</div></div>' +
    '<div id="kaZiel" class="kazielover"></div>' +
    '<div class="big back" data-act="go" data-a="home" style="margin-top:20px">← Zurück zum Start</div>';
  home.parentNode.insertBefore(sec, home.nextSibling);
  document.body.appendChild(document.getElementById("kaZiel"));
  var css = document.createElement("style");
  css.textContent = ".kabox{position:relative;height:calc(100vh - 380px);min-height:300px;max-height:720px;border-radius:20px;overflow:hidden;border:3px solid #3b2314;background:#cfc3ad;margin:0 0 12px}#kaMap{position:absolute;inset:0}" +
    ".kazoom{position:absolute;right:12px;top:12px;z-index:500;display:flex;flex-direction:column;gap:10px}.kazoom div{width:68px;height:68px;border-radius:18px;background:#fff8e8;border:3px solid #3b2314;box-shadow:0 4px 0 #3b2314;" +
    "font:900 44px/62px Figtree,sans-serif;text-align:center;color:#3b2314;user-select:none}.kazoom div:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2314}" +
    ".kawahl4{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kawahl4 .big{margin:0!important;padding:14px 8px!important;font-size:21px!important}" +
    ".kaart{position:absolute;left:12px;top:12px;z-index:500;display:flex;border:3px solid #3b2314;border-radius:14px;overflow:hidden;box-shadow:0 3px 0 #3b2314}" +
    ".kaart div{background:#fff8e8;color:#3b2314;font:800 17px Figtree,sans-serif;padding:9px 12px}.kaart div.an{background:#1d4f91;color:#fff}" +
    ".kawo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:600;display:none;background:rgba(30,27,75,.92);color:#fff;border-radius:16px;padding:8px 16px;font:800 20px Figtree,sans-serif;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 18px rgba(0,0,0,.35)}.kawo.on{display:block}" +
    ".kahint{text-align:center;font-size:18px;color:#6b5a4a;margin:8px 0}" +
    ".kaort{background:none;border:0}.kaort svg{width:48px;height:48px;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4))}" +
    ".kaname{position:absolute;left:50%;top:50px;transform:translateX(-50%);white-space:nowrap;font:800 18px Figtree,sans-serif;color:#fff;-webkit-text-stroke:0;text-shadow:0 0 3px #3b2314,0 0 3px #3b2314,0 0 5px #3b2314,0 0 6px #3b2314}" +
    ".kaname.links{left:auto;right:52px;top:14px;transform:none}.kaname.rechts{left:52px;top:14px;transform:none}.kaname.oben{top:-26px}" +
    ".kastr{font:900 19px Fraunces,Georgia,serif;color:#fff;text-shadow:0 0 3px #3b2314,0 0 4px #3b2314,0 0 6px #3b2314;white-space:nowrap;background:none;border:0}" +
    ".kaklein .kzpunkt{width:38px;height:38px;font-size:21px;line-height:33px;margin:6px}.kaziel{background:none;border:0}.kzpunkt{width:50px;height:50px;border-radius:50%;background:#fff8e8;border:3px solid #3b2314;box-shadow:0 3px 0 #3b2314;font-size:28px;line-height:44px;text-align:center}" +
    ".kzname{display:none;position:absolute;left:50%;top:54px;transform:translateX(-50%);white-space:nowrap;font:800 16px Figtree,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 4px #000,0 0 6px #000}.kanamen .kzname{display:block}" +
    ".kazielover{position:fixed;inset:0;z-index:1500;display:none;align-items:center;justify-content:center;background:rgba(20,12,6,.55);padding:16px;box-sizing:border-box}.kazielover.on{display:flex}" +
    ".kzbox{background:#fff8e8;border:4px solid #3b2314;border-radius:26px;max-width:640px;width:100%;max-height:92vh;overflow:auto;padding:16px;text-align:center;font-size:21px;box-shadow:0 10px 0 rgba(0,0,0,.25)}" +
    ".kzbox h2{font-family:Fraunces,Georgia,serif;font-size:32px;margin:10px 0 6px}.kzbox p{line-height:1.45;margin:0 0 12px;text-align:left}" +
    ".kzbild{position:relative;height:min(48vh,440px);border-radius:16px;overflow:hidden;background:#e9dcc0;display:flex;align-items:center;justify-content:center;font-size:90px;border:3px solid #3b2314}.kzbild img{width:100%;height:100%;object-fit:cover}" +
    ".kzknoepfe{display:grid;grid-template-columns:1fr 1fr;gap:10px}.kzbox .big{margin:10px 0 0!important}.kzknoepfe .big{margin:0!important}" +
    ".kzbild img{position:absolute;inset:0;transition:opacity 1s}.kzbild .kzzahl{position:absolute;right:10px;bottom:10px;background:rgba(0,0,0,.6);color:#fff;font:800 17px Figtree,sans-serif;padding:4px 10px;border-radius:10px;z-index:2}" +
    ".kzbild .kzpfeil{position:absolute;top:0;bottom:0;width:30%;z-index:2;display:flex;align-items:center;font:900 54px Figtree,sans-serif;color:#fff;text-shadow:0 0 8px #000;padding:0 8px}.kzbild .kzpfeil.r{right:0;justify-content:flex-end}" +
    ".kzbild .kzunter{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff;font:600 15px Figtree,sans-serif;padding:24px 70px 8px 10px;text-align:left;z-index:1}" +
    ".kapin{background:none;border:0;font-size:46px;line-height:46px;text-align:center;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5))}" +
    ".leaflet-control-attribution{font-size:11px!important}";
  document.head.appendChild(css);

  var karte = null, foto, plan;
  var LAGE = { "Helena (Grieche)": "links", "Rote Blutbuche": "rechts", "Hier wohnst du": "oben" };
  function bauen() {
    if (karte) { karte.invalidateSize(); return; }
    karte = L.map("kaMap", { center: MITTE, zoom: ZOOM, minZoom: 2, maxZoom: 19, zoomControl: false, attributionControl: true, zoomSnap: 0.5, worldCopyJump: true,
      maxBounds: [[-85, -230], [85, 230]], maxBoundsViscosity: 1, tap: false, boxZoom: false, keyboard: false, bounceAtZoomLimits: false });
    foto = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Luftbild: Esri, Maxar, Earthstar Geographics" });
    plan = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap-Mitwirkende" });
    foto.addTo(karte);
    ORTE.forEach(function (o) {   // dicht beieinander (Helena und Buche): Bild etwas zur Seite, kleiner Punkt am echten Ort
      var dx = o.dx || 0;
      if (dx) heimTeile.push(L.circleMarker(o.pos, { radius: 4, color: "#3b2314", weight: 2, fillColor: "#fff", fillOpacity: 1, interactive: false }).addTo(karte));
      if (o.art !== "haus") heimTeile.push(L.marker(o.pos, { interactive: false, icon: L.divIcon({ className: "kaort", html: SYM[o.art] + '<div class="kaname ' + (LAGE[o.text] || "") + '">' + o.text + "</div>", iconSize: [48, 48], iconAnchor: [24 - dx, 24] }) }).addTo(karte)); else L.marker(o.pos, { interactive: false, zIndexOffset: 1000, icon: L.divIcon({ className: "kaort", html: SYM.haus + '<div class="kaname oben">' + o.text + "</div>", iconSize: [48, 48], iconAnchor: [24, 24] }) }).addTo(karte);
    });
    zieleZeigen(); karte.on("zoomend", zieleSichtbar); zieleSichtbar();
    window.karteMap = karte; if (window.weltNachBau) weltNachBau(karte);
    knoepfe("foto");
  }
  /* Sehenswürdigkeiten: antippen öffnet eine große Karte mit Bild und Text */
  var zielMarker = [], heimTeile = [];
  function zieleZeigen() {
    ZIELE.forEach(function (z, i) {
      var m = L.marker([z[1], z[2]], { icon: L.divIcon({ className: "kaziel", html: '<div class="kzpunkt">' + z[3] + '</div><div class="kzname">' + z[0] + "</div>", iconSize: [54, 54], iconAnchor: [27, 27] }) });
      m.on("click", function () { zielOeffnen(i); }); m.addTo(karte); zielMarker.push([m, TOP.indexOf(z[0]) > -1 ? 0 : z[6]]);
    });
  }
  function zieleSichtbar() {   // nicht alles auf einmal: Hamburger Ziele erst nah dran, Namen erst ab einer gewissen Nähe
    var z = karte.getZoom(), el = document.getElementById("kaMap");
    zielMarker.forEach(function (x) { var an = z >= [0, 4, 6, 10][x[1]]; var e = x[0].getElement(); if (e) e.style.display = an ? "" : "none"; });
    heimTeile.forEach(function (t) { var e = t.getElement ? t.getElement() : null; if (e) e.style.display = z >= 13 ? "" : "none"; });
    el.classList.toggle("kanamen", z >= 5); el.classList.toggle("kaklein", z < 4);
  }
  var zielAktuell = -1;
  function zielOeffnen(i) {
    var z = ZIELE[i]; zielAktuell = i; var box = document.getElementById("kaZiel"); var neuInfo = window.weltMerke ? weltMerke("z" + i) : "";
    box.innerHTML = '<div class="kzbox"><div class="kzbild" id="kzBild"><span>' + z[3] + '</span></div><h2>' + z[0] + "</h2>" + (window.weltLandZeile ? weltLandZeile("z" + i) : "") + neuInfo + '<p id="kzText">' + z[5] + "</p>" +
      '<div class="kzknoepfe"><div class="big" data-act="kzVorlesen" style="background:#6b3fa0">Vorlesen</div><div class="big" data-act="kzHin" style="background:#1d4f91">Hinfliegen</div></div>' +
      '<div class="big" data-act="kzLexikon" style="background:#0f766e">Mehr im Lexikon</div><div class="big" data-act="kzZu" style="background:#7a6a5a">Schließen</div></div>';
    box.classList.add("on");
    kzDiashow(z[4], z[1], z[2]);
    if (typeof lexExtract === "function") lexExtract(z[4]).then(function (a) { if (zielAktuell !== i) return;
      if (a.text) { var k = typeof lexKurz === "function" ? lexKurz(a.text) : a.text.slice(0, 400); document.getElementById("kzText").textContent = k; } }).catch(function () {});
  }
  document.addEventListener("pointerdown", function (e) { var b = document.getElementById("kaZiel"); if (b && b.classList.contains("on") && !e.target.closest(".kzbox")) { if (window.klickSperre) klickSperre(600); ACT.kzZu(); } }, true);
  ACT.kzZu = function () { document.getElementById("kaZiel").classList.remove("on"); zielAktuell = -1; suchOrt = null; };
  ACT.kzHin = function () { var z = ZIELE[zielAktuell]; if (!z) return; ACT.kzZu(); ACT.kaArt("foto"); karte.flyTo([z[1], z[2]], 16, { duration: 3 }); };
  ACT.kzVorlesen = function () { var t = document.getElementById("kzText"), z = ZIELE[zielAktuell] || (suchOrt && [suchOrt.titel]); if (z && t && window.kiVorlesen) kiVorlesen(z[0] + ". " + t.textContent); };
  ACT.kzLexikon = function () { var z = ZIELE[zielAktuell] || (suchOrt && [suchOrt.titel, 0, 0, 0, suchOrt.titel]); if (!z) return; ACT.kzZu(); if (typeof lexOpen === "function") { lexOpen(z[4], true); show("lexart"); } };
  ACT.kaWelt = function () { if (karte) karte.flyTo([35, 12], 2.5, { duration: 2 }); };
  // für die KI: „Zeig mir den Eiffelturm“ – bekannte Ziele direkt, alles andere (Dörfer, Städte, Landschaften wie die Lüneburger Heide) über Wikipedia
  window.karteZeige = function (name) {
    var n = (name || "").toLowerCase().trim(), i = -1; ZIELE.forEach(function (z, k) { if (i < 0 && n.length > 2 && (z[0].toLowerCase().indexOf(n) > -1 || n.indexOf(z[0].toLowerCase()) > -1)) i = k; });
    show("karte"); setTimeout(function () { bauen(); if (i > -1) { ACT.kaArt("foto"); karte.flyTo([ZIELE[i][1], ZIELE[i][2]], 16, { duration: 3 }); setTimeout(function () { zielOeffnen(i); }, 3200); } else if (/^(die )?welt$/.test(n)) ACT.kaWelt(); }, 150);
    if (i > -1) return Promise.resolve({ gefunden: ZIELE[i][0] });
    if (/^(die )?welt$/.test(n)) return Promise.resolve({ gefunden: "Welt" });
    return karteSuche(name);
  };
  var suchOrt = null, suchPin = null;
  function wq(q) { return fetch(WIKI + q).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function zoomFuer(c) {
    var d = String(c.dim || ""), m = parseFloat(d); if (/km/i.test(d)) m *= 1000;
    if (m > 0) return Math.max(5, Math.min(16, Math.round(Math.log(40000000 / m) / Math.LN2 - 0.5)));
    return { country: 6, adm1st: 7, adm2nd: 9, adm3rd: 11, region: 9, river: 9, isle: 11, waterbody: 11, mountain: 13, city: 13, landmark: 16, edu: 16, airport: 14, railwaystation: 16, forest: 11, glacier: 11 }[c.type] || 12;
  }
  function karteSuche(name) {
    return wq("action=query&generator=search&gsrsearch=" + encodeURIComponent(name) + "&gsrlimit=8&gsrnamespace=0&prop=coordinates|extracts|pageimages&coprop=type|dim&colimit=max&exintro=1&explaintext=1&exlimit=max&piprop=thumbnail&pithumbsize=1200&redirects=1")
      .then(function (d) {
        var l = d.query && d.query.pages ? Object.keys(d.query.pages).map(function (k) { return d.query.pages[k]; }) : [];
        l = l.filter(function (p) { return p.coordinates && p.coordinates.length; }).sort(function (a, b) { return a.index - b.index; });
        var n = name.toLowerCase().trim(), p = l.filter(function (x) { return x.title.toLowerCase() === n; })[0] || l.filter(function (x) { return x.title.toLowerCase().indexOf(n) === 0; })[0] || l[0];
        if (!p) return { gefunden: "", hinweis: "Diesen Ort habe ich auf der Karte nicht gefunden. Frag nach, wie er genau heißt oder in welcher Gegend er liegt." };
        var c = p.coordinates[0], z = zoomFuer(c), text = typeof lexKurz === "function" ? lexKurz(p.extract || "") : (p.extract || "").slice(0, 500);
        suchOrt = { titel: p.title, lat: c.lat, lon: c.lon }; zielAktuell = -1;
        setTimeout(function () { bauen(); ACT.kaArt("foto"); if (suchPin) karte.removeLayer(suchPin);
          suchPin = L.marker([c.lat, c.lon], { interactive: true, zIndexOffset: 900, icon: L.divIcon({ className: "kapin", html: "📍", iconSize: [46, 46], iconAnchor: [23, 44] }) }).addTo(karte);
          suchPin.on("click", function () { suchOeffnen(p.title, text, c); });
          karte.flyTo([c.lat, c.lon], z, { duration: 3 }); setTimeout(function () { if (suchOrt && suchOrt.titel === p.title) suchOeffnen(p.title, text, c); }, 3300); }, 200);
        return { gefunden: p.title, wissen: text.slice(0, 700) };
      }).catch(function () { return { gefunden: "", hinweis: "Die Suche ging gerade nicht (keine Verbindung)." }; });
  }
  function suchOeffnen(titel, text, c) {
    suchOrt = { titel: titel, lat: c.lat, lon: c.lon }; zielAktuell = -1; var box = document.getElementById("kaZiel");
    box.innerHTML = '<div class="kzbox"><div class="kzbild" id="kzBild"><span>📍</span></div><h2></h2><p id="kzText"></p>' +
      '<div class="kzknoepfe"><div class="big" data-act="kzVorlesen" style="background:#6b3fa0">Vorlesen</div><div class="big" data-act="kzLexikon" style="background:#0f766e">Mehr im Lexikon</div></div>' +
      '<div class="big" data-act="kzZu" style="background:#7a6a5a">Schließen</div></div>';
    box.querySelector("h2").textContent = titel; document.getElementById("kzText").textContent = text || "";
    box.classList.add("on"); kzDiashow(titel, c.lat, c.lon);
  }
  /* Diashow: mehrere Fotos vom Ort nacheinander – erst aus dem Wikipedia-Artikel, dann Fotos aus der Umgebung (Wikimedia Commons) */
  var COMMONS = "https://commons.wikimedia.org/w/api.php?format=json&origin=*&";
  var KEIN_FOTO = /karte|map|lage|locator|location|wappen|coat|flag|flagge|logo|icon|signatur|unterschrift|plan\b|diagram|grafik|schema|stadtplan|relief|pictogram|symbol|banner|stamp|briefmarke/i;
  function bilderAus(d) {
    var l = d && d.query && d.query.pages ? Object.keys(d.query.pages).map(function (k) { return d.query.pages[k]; }) : [];
    return l.filter(function (p) { var ii = p.imageinfo && p.imageinfo[0]; return ii && /jpe?g/i.test(ii.mime || "") && (!ii.width || ii.width >= 500) && !KEIN_FOTO.test(p.title); })
      .sort(function (a, b) { return (a.index || 0) - (b.index || 0); })
      .map(function (p) { var ii = p.imageinfo[0]; return { url: ii.thumburl || ii.url, name: p.title.replace(/^(Datei|File):/, "").replace(/\.[a-z]+$/i, "").replace(/[_]/g, " ") }; });
  }
  var diaTimer = null;
  window.kzDiashow = function (titel, lat, lon, el) {
    clearInterval(diaTimer); var kb = el || document.getElementById("kzBild"); if (!kb) return; kb.dataset.dia = titel || "";
    var iiArgs = "&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200";
    var a = titel ? wq("action=query&generator=images&gimlimit=50&redirects=1&titles=" + encodeURIComponent(titel) + iiArgs).then(bilderAus).catch(function () { return []; }) : Promise.resolve([]);
    var b = lat != null ? fetch(COMMONS + "action=query&generator=geosearch&ggscoord=" + lat + "|" + lon + "&ggsradius=3000&ggslimit=30&ggsnamespace=6" + iiArgs).then(function (r) { return r.json(); }).then(bilderAus).catch(function () { return []; }) : Promise.resolve([]);
    var lead = titel && typeof lexExtract === "function" ? lexExtract(titel).then(function (x) { return x.bild ? [{ url: x.bild, name: "" }] : []; }).catch(function () { return []; }) : Promise.resolve([]);
    Promise.all([lead, a, b]).then(function (r) {
      var gesehen = {}, liste = [];
      r[0].concat(r[1], r[2]).forEach(function (x) { var k = decodeURIComponent(x.url.split("/").pop()).replace(/^\d+px-/, ""); if (!gesehen[k] && liste.length < 15) { gesehen[k] = 1; liste.push(x); } });
      if (!liste.length || kb.dataset.dia !== (titel || "") || !document.body.contains(kb)) return;
      var nr = 0, imgs = [];
      kb.innerHTML = ""; liste.forEach(function (x, i) { var im = document.createElement("img"); im.alt = ""; im.style.opacity = i ? 0 : 1; if (i < 3) im.src = x.url; else im.dataset.src = x.url;
        im.onerror = function () { im.dataset.kaputt = 1; }; kb.appendChild(im); imgs.push(im); });
      var unter = document.createElement("div"); unter.className = "kzunter"; kb.appendChild(unter);
      var zahl = document.createElement("div"); zahl.className = "kzzahl"; kb.appendChild(zahl);
      if (liste.length > 1) { ["l", "r"].forEach(function (s) { var p = document.createElement("div"); p.className = "kzpfeil " + s; p.textContent = s === "l" ? "‹" : "›";
        p.addEventListener("click", function (e) { e.stopPropagation(); zeige(nr + (s === "l" ? -1 : 1)); los(); }); kb.appendChild(p); }); }
      function zeige(n) { n = (n + imgs.length) % imgs.length; var vers = 0; while (imgs[n].dataset.kaputt && vers++ < imgs.length) n = (n + 1) % imgs.length;
        imgs.forEach(function (im, i) { im.style.opacity = i === n ? 1 : 0; });
        [n + 1, n + 2].forEach(function (j) { var im = imgs[j % imgs.length]; if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } });
        nr = n; zahl.textContent = (n + 1) + " / " + imgs.length; unter.textContent = liste[n].name || ""; unter.style.display = liste[n].name ? "" : "none"; }
      function los() { clearInterval(diaTimer); if (imgs.length > 1) diaTimer = setInterval(function () { if (!document.body.contains(kb) || !kb.offsetParent || kb.dataset.dia !== (titel || "")) { clearInterval(diaTimer); return; } zeige(nr + 1); }, 5000); }
      zeige(0); los();
    });
  };
  window.karteZiele = function () { return ZIELE.map(function (z) { return z[0]; }); };
  window.karteZieleDaten = ZIELE; window.karteZielOeffnen = zielOeffnen; window.karteBauen = bauen; window.karteZielMarker = zielMarker;
  function knoepfe(art) { document.getElementById("kaFoto").classList.toggle("an", art === "foto"); document.getElementById("kaPlan").classList.toggle("an", art === "plan"); }
  ACT.kaArt = function (art) { if (!karte) return; if (art === "plan") { karte.removeLayer(foto); plan.addTo(karte); } else { karte.removeLayer(plan); foto.addTo(karte); } knoepfe(art); };
  ACT.kaZoom = function (d) { if (karte) karte.setZoom(karte.getZoom() + (+d)); };
  ACT.kaVilla = function () { if (karte) karte.flyTo(MITTE, ZOOM, { duration: 0.8 }); };

  /* Kachel auf dem Startbildschirm, nach Himmel */
  var nach = home.querySelector('.ht[data-a="himmel"]') || home.querySelector('.ht[data-a="tv"]'), t = document.createElement("div");
  t.className = "ht c5"; t.setAttribute("data-act", "go"); t.setAttribute("data-a", "karte");
  t.innerHTML = '<span class="ic">' + (document.body.classList.contains("retro") ? "" : '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12l12-5 12 5 12-5v29l-12 5-12-5-12 5z"/><path d="M18 7v29M30 12v29"/></svg>') + "</span>Karte";
  if (nach) nach.parentNode.insertBefore(t, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("karte");
  var _s = show; show = function (id) { _s(id); if (id === "karte") setTimeout(bauen, 60); };
})();
