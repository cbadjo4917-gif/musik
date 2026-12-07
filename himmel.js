/* ---------- Himmel über Reinbek: Flugzeuge live, Flugzeuge sammeln, Raumstation ISS ----------
   Die Daten kommen über die kleine Supabase-Funktion „himmel“ (Flugzeuge aus offenen ADS-B-Netzen, Strecken, Fotos, ISS-Bahn).
   Ihr Zimmerfenster schaut nach Westen, leicht Nordwest; vom Balkon sieht sie auch nach Norden.
   Kommt ein Flugzeug wirklich nah und ist vom Fenster aus zu sehen, meldet die App sich tagsüber (selten, nie nachts). */
(function () {
  var ORT = { lat: 53.5123, lon: 10.2525 },          // Kursana Villa, Am Rosenplatz 12, Reinbek
      FENSTER = 285,                                  // Blickrichtung des Fensters (Grad, 0 = Norden)
      SEKTOR = [195, 30],                             // was man von Fenster und Balkon aus sieht: von Südwest im Uhrzeigersinn bis Nordnordost
      MAXKM = 40,
      URLH = (typeof SUPA_URL !== "undefined" ? SUPA_URL : "") + "/functions/v1/himmel",
      ORTE = [["Flughafen", 53.6304, 9.9882, -18], ["Hamburg", 53.5503, 9.9930, 30]];

  var AIRLINE = { DLH: "Lufthansa", CLH: "Lufthansa CityLine", LHX: "Lufthansa City", DLA: "Air Dolomiti", GEC: "Lufthansa Cargo", EWG: "Eurowings", EWL: "Eurowings", OCN: "Discover", CFG: "Condor",
    TUI: "TUIfly", RYR: "Ryanair", RUK: "Ryanair", EZY: "easyJet", EJU: "easyJet", EZS: "easyJet", KLM: "KLM", AFR: "Air France", BAW: "British Airways", SAS: "SAS Scandinavian", SWR: "Swiss", AUA: "Austrian",
    BEL: "Brussels Airlines", FIN: "Finnair", THY: "Turkish Airlines", PGT: "Pegasus", SXS: "SunExpress", UAE: "Emirates", QTR: "Qatar Airways", ETD: "Etihad", DAL: "Delta", UAL: "United", AAL: "American Airlines",
    LOT: "LOT Polish", WZZ: "Wizz Air", WMT: "Wizz Air", NOZ: "Norwegian", NSZ: "Norwegian", NAX: "Norwegian", VLG: "Vueling", IBE: "Iberia", TAP: "TAP Portugal", AEE: "Aegean", ICE: "Icelandair", BTI: "airBaltic",
    CSA: "Czech Airlines", AZA: "ITA Airways", ITY: "ITA Airways", EXS: "Jet2", TOM: "TUI UK", CCA: "Air China", KAL: "Korean Air", SIA: "Singapore Airlines", CPA: "Cathay Pacific", ANA: "ANA", JAL: "Japan Airlines",
    BCS: "DHL", DHK: "DHL", DHX: "DHL", UPS: "UPS", FDX: "FedEx", BOX: "AeroLogic", MSR: "EgyptAir", RAM: "Royal Air Maroc", ELY: "El Al", ACA: "Air Canada", SVA: "Saudia", GMI: "Germania", MBU: "Marabu", HOP: "Air France Hop",
    TVS: "Smartwings", TRA: "Transavia", TVF: "Transavia", LGL: "Luxair", AUI: "Ukraine International", ROT: "TAROM", BUC: "Bulgarian Air", CTN: "Croatia Airlines", JAF: "TUI Belgien", SHT: "British Airways", GAF: "Luftwaffe", CHX: "ADAC-Rettungshubschrauber", LBN: "Polizei-Hubschrauber" };
  var TYP = { A318: "Airbus A318", A319: "Airbus A319", A320: "Airbus A320", A20N: "Airbus A320neo", A321: "Airbus A321", A21N: "Airbus A321neo", A332: "Airbus A330", A333: "Airbus A330", A339: "Airbus A330neo",
    A359: "Airbus A350", A35K: "Airbus A350", A388: "Airbus A380 (der Doppelstöcker)", A343: "Airbus A340", A346: "Airbus A340", BCS1: "Airbus A220", BCS3: "Airbus A220", B737: "Boeing 737", B738: "Boeing 737", B739: "Boeing 737",
    B37M: "Boeing 737 MAX", B38M: "Boeing 737 MAX", B39M: "Boeing 737 MAX", B744: "Boeing 747 (Jumbo-Jet)", B748: "Boeing 747 (Jumbo-Jet)", B752: "Boeing 757", B763: "Boeing 767", B764: "Boeing 767", B772: "Boeing 777", B77W: "Boeing 777",
    B77L: "Boeing 777", B788: "Boeing 787 Dreamliner", B789: "Boeing 787 Dreamliner", B78X: "Boeing 787 Dreamliner", E170: "Embraer 170", E175: "Embraer 175", E190: "Embraer 190", E195: "Embraer 195", E290: "Embraer 190", E295: "Embraer 195",
    CRJ7: "Bombardier CRJ", CRJ9: "Bombardier CRJ", CRJX: "Bombardier CRJ", DH8D: "Dash 8 (Propellerflugzeug)", AT72: "ATR 72 (Propellerflugzeug)", AT75: "ATR 72 (Propellerflugzeug)", AT76: "ATR 72 (Propellerflugzeug)",
    A400: "Airbus A400M (Militär)", C17: "Boeing C-17 (Militär)", EC35: "Hubschrauber", EC45: "Hubschrauber", H135: "Hubschrauber", H145: "Hubschrauber", EC30: "Hubschrauber", R44: "Kleiner Hubschrauber", C172: "Cessna (Kleinflugzeug)", P28A: "Piper (Kleinflugzeug)" };
  function airlineVon(f) { return (f.route && f.route.airline) || AIRLINE[(f.cs || "").slice(0, 3)] || ""; }
  function typVon(f) { return TYP[f.typ] || (f.desc ? f.desc.replace(/\b(\w)(\w*)/g, function (m, a, b) { return a + b.toLowerCase(); }) : "") || ""; }
  function zielText(f) { var r = f.route; if (!r || !r.nach) return "";
    if (/hamburg/i.test(r.nach)) return "landet gleich in Hamburg" + (r.von ? ", kommt aus " + r.von : "");
    if (/hamburg/i.test(r.von || "")) return "gerade in Hamburg gestartet, fliegt nach " + r.nach;
    return "fliegt nach " + r.nach + (r.von ? ", kommt aus " + r.von : ""); }

  /* ---------- Rechnen: Entfernung, Richtung, Winkel über dem Horizont ---------- */
  var RAD = Math.PI / 180;
  function lage(lat, lon, altM) {
    var dLat = (lat - ORT.lat) * RAD, dLon = (lon - ORT.lon) * RAD, a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(ORT.lat * RAD) * Math.cos(lat * RAD) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    var km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var y = Math.sin(dLon) * Math.cos(lat * RAD), x = Math.cos(ORT.lat * RAD) * Math.sin(lat * RAD) - Math.sin(ORT.lat * RAD) * Math.cos(lat * RAD) * Math.cos(dLon);
    var az = (Math.atan2(y, x) / RAD + 360) % 360;
    var el = altM == null ? -90 : Math.atan2(altM - 25 - km * km * 0.0785, km * 1000) / RAD;   // 0,0785 m/km² ≈ Erdkrümmung
    return { km: km, az: az, el: el, schraeg: Math.sqrt(km * km + Math.pow((altM || 0) / 1000, 2)) };
  }
  function imSektor(az) { var b = (SEKTOR[1] - SEKTOR[0] + 360) % 360; return (az - SEKTOR[0] + 360) % 360 <= b; }
  function relativ(az) { return ((az - FENSTER + 540) % 360) - 180; }   // < 0 links vom Fenster, > 0 rechts
  function richtungText(az, el) {
    var r = relativ(az), w = Math.abs(r) <= 25 ? "direkt vor deinem Fenster" : r < 0 ? "links aus dem Fenster" : r <= 70 ? "rechts aus dem Fenster" : "vom Balkon aus Richtung Norden";
    var h = el >= 55 ? "ganz hoch oben" : el >= 28 ? "schräg nach oben" : "tief über den Dächern";
    return w + ", " + h;
  }
  function sichtbar(f) { return f.alt != null && f.alt > 80 && f.l.el >= 10 && f.l.el <= 80 && imSektor(f.l.az); }
  function nah(f) { return sichtbar(f) && f.l.el >= 18 && f.l.schraeg <= 13; }

  /* ---------- Bildschirm ---------- */
  var home = document.getElementById("home"), sec = document.createElement("section"); sec.id = "himmel"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>Himmel über Reinbek</h1>' +
    '<div class="hiwrap"><canvas id="hiRadar" width="900" height="900" aria-label="Flugzeuge rund um die Villa"></canvas>' +
    '<div class="hilegende"><span><i class="hl1"></i>vom Fenster zu sehen</span><span><i class="hl2"></i>weiter weg</span></div></div>' +
    '<div class="histat" id="hiStat">Flugzeuge werden gesucht …</div>' +
    '<div class="big green" data-act="hiAlbum" id="hiAlbumBtn">Meine Sammlung</div>' +
    '<h2 class="hih2">Jetzt vom Fenster zu sehen</h2><div id="hiListe" class="hiliste"></div>' +
    '<h2 class="hih2">Raumstation ISS</h2><div id="hiIss" class="hiiss">Wird berechnet …</div>' +
    '<h2 class="hih2">Die Villa von oben</h2><div class="hikarte"><iframe id="hiMap" title="Karte" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe><svg id="hiPunkte" class="hipunkte"></svg><div class="hisperre"></div></div>' +
    '<div class="big back" data-act="go" data-a="home" style="margin-top:20px">← Zurück zum Start</div>';
  var alb = document.createElement("section"); alb.id = "himmelAlbum"; alb.className = "screen";
  alb.innerHTML = '<div class="big back" data-act="go" data-a="himmel">← Zurück zum Himmel</div><h1>Meine Flugzeug-Sammlung</h1><div id="hiAlbumInhalt"></div>' +
    '<div class="big back" data-act="go" data-a="himmel" style="margin-top:20px">← Zurück zum Himmel</div>';
  home.parentNode.insertBefore(sec, home.nextSibling); sec.parentNode.insertBefore(alb, sec.nextSibling);

  var karte = document.createElement("div"); karte.id = "hiKarte"; karte.className = "hikarteover"; document.body.appendChild(karte);

  var css = document.createElement("style");
  css.textContent = ".hiwrap{position:relative;max-width:760px;margin:0 auto 8px}#hiRadar{width:100%;height:auto;display:block;border-radius:50%;background:#0f2a3d;box-shadow:0 6px 0 rgba(0,0,0,.18);touch-action:manipulation}" +
    "body.retro #hiRadar{border:4px solid #3b2314;box-sizing:border-box}" +
    ".hilegende{display:flex;gap:18px;justify-content:center;font-size:17px;margin-top:8px;color:#4a3b2c;font-weight:700}.hilegende i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:6px;vertical-align:-1px}.hl1{background:#ff9f1c}.hl2{background:#8fb3c9}" +
    ".histat{text-align:center;font-size:19px;color:#5a4a3a;margin:6px 0 12px}.hih2{font-size:26px;margin:22px 0 10px}" +
    ".hiliste{display:grid;gap:10px}.hizeile{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center;background:#fff;border:3px solid #e5dccb;border-radius:18px;padding:10px 14px;font-size:19px;cursor:pointer}" +
    "body.retro .hizeile{border-color:#3b2314;background:#fff8e8;box-shadow:0 4px 0 #3b2314}.hizeile b{font-size:22px;display:block}.hizeile small{display:block;color:#6b5a4a;font-size:17px;margin-top:2px}" +
    ".hiflug{width:56px;height:56px;border-radius:14px;background:#ff9f1c;display:flex;align-items:center;justify-content:center}.hiflug svg{width:38px;height:38px}" +
    ".hileer{font-size:19px;color:#6b5a4a;background:#fff;border-radius:16px;padding:14px;text-align:center;border:2px dashed #d9c9a8}" +
    ".hiiss{font-size:20px;line-height:1.4;background:#fff;border:3px solid #2b3a67;border-radius:18px;padding:14px}body.retro .hiiss{background:#fff8e8;box-shadow:0 4px 0 #3b2314;border-color:#3b2314}" +
    ".hikarte{position:relative;border-radius:18px;overflow:hidden;height:min(64vh,540px);border:3px solid #3b2314;background:#cfc3ad}.hikarte iframe{width:100%;height:100%;border:0;display:block}" +
    ".hisperre{position:absolute;inset:0;z-index:2;background:transparent}.hipunkte{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;overflow:visible}" +
    ".hikarteover{position:fixed;inset:0;z-index:62;display:none;align-items:center;justify-content:center;background:rgba(20,12,6,.55);padding:16px;box-sizing:border-box}.hikarteover.on{display:flex}" +
    ".hikbox{background:#fff8e8;border:4px solid #3b2314;border-radius:26px;max-width:620px;width:100%;max-height:92vh;overflow:auto;padding:18px;box-shadow:0 10px 0 rgba(0,0,0,.25);text-align:center;font-size:21px}" +
    ".hikbox .hiktop{font-family:Fraunces,Georgia,serif;font-weight:900;font-size:34px;color:#b2462a;margin:2px 0 8px}.hikbox img.hifoto{width:100%;max-height:300px;object-fit:cover;border-radius:16px;border:3px solid #3b2314;display:block}" +
    ".hikbox .hivon{font-size:13px;color:#8a7a6a;margin:4px 0 6px}.hikbox .hiname{font-size:28px;font-weight:900;margin:8px 0 4px}.hikbox .hidet{color:#4a3b2c;margin:4px 0}.hikbox .hiricht{background:#ffe9b8;border-radius:14px;padding:10px;margin:10px 0;font-weight:800;font-size:23px}" +
    ".hikbox .big{margin:10px 0 0}.hikbox .hiohne{width:180px;height:180px;margin:0 auto}" +
    ".hialb{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:8px 0 18px}.hialb div{background:#fff;border:3px solid #e5dccb;border-radius:16px;padding:10px;font-size:19px;font-weight:800;text-align:center}" +
    "body.retro .hialb div{border-color:#3b2314;background:#fff8e8}.hialb small{display:block;font-weight:600;color:#6b5a4a;font-size:16px}" +
    ".hizahl{text-align:center;font-family:Fraunces,Georgia,serif;font-weight:900;font-size:40px;margin:6px 0 2px;color:#b2462a}.hizahlt{text-align:center;font-size:20px;margin-bottom:14px}";
  document.head.appendChild(css);

  var FLUG_SVG = '<svg viewBox="0 0 48 48"><path d="M24 4c2 0 3 2 3 5v9l15 8v4l-15-4v9l5 4v3l-8-2-8 2v-3l5-4v-9l-15 4v-4l15-8V9c0-3 1-5 3-5z" fill="#fff" stroke="#3b2314" stroke-width="2" stroke-linejoin="round"/></svg>';

  /* Kachel auf dem Startbildschirm, nach Radio */
  var nach = home.querySelector('.ht[data-a="radio"]') || home.querySelector('.ht[data-a="musik"]'), t = document.createElement("div");
  t.className = "ht c8"; t.setAttribute("data-act", "go"); t.setAttribute("data-a", "himmel");
  t.innerHTML = '<span class="ic">' + (window.retroBild && document.body.classList.contains("retro") ? "" : '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8c1.5-2 4.5-2 4.5 1v9l13 7v4l-13-3v8l4 3v3l-6.5-2-6.5 2v-3l4-3v-8l-13 3v-4l13-7V9z"/></svg>') + "</span>Himmel";
  if (nach) nach.parentNode.insertBefore(t, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("himmel", "himmelAlbum");

  /* Karte von oben: fest eingestellt, darüber eine unsichtbare Scheibe, damit nichts verschoben werden kann */
  // Mitte der Karte zwischen Villa und Eiscafé; Zoom 17 = 256-Pixel-Kacheln, daraus lässt sich jeder Punkt genau einzeichnen
  var KMITTE = { lat: 53.51160, lon: 10.25185 }, KZOOM = 17;
  var NAH = {   // Lage aus Adressdaten (auf wenige Meter genau); bei Bedarf hier nachjustieren
    strasse: [[53.51080, 10.25155], [53.51150, 10.25135], [53.51200, 10.25115], [53.51245, 10.25100]],
    orte: [
      { lat: ORT.lat, lon: ORT.lon, art: "haus", text: "Hier wohnst du", oben: true },
      { lat: 53.51082, lon: 10.25142, art: "eis", text: "Eiscafé Veneto" },
      { lat: 53.51194, lon: 10.25088, art: "grieche", text: "Helena (Grieche)", ox: -24, seite: "links" },
      { lat: 53.51197, lon: 10.25108, art: "baum", text: "Rote Blutbuche", ox: 24, seite: "rechts" }
    ]
  };
  function kartenPunkt(lat, lon, w, h) {   // Web-Mercator in Bildschirmpunkte relativ zur Kartenmitte
    var s = 256 * Math.pow(2, KZOOM), x = function (l) { return (l + 180) / 360 * s; }, y = function (b) { var r = Math.sin(b * RAD); return (0.5 - Math.log((1 + r) / (1 - r)) / (4 * Math.PI)) * s; };
    return [w / 2 + x(lon) - x(KMITTE.lon), h / 2 + y(lat) - y(KMITTE.lat)];
  }
  function punkteZeichnen() {
    var svg = document.getElementById("hiPunkte"), b = svg.getBoundingClientRect(), w = b.width, h = b.height; if (!w) return;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var P = function (a, c) { return kartenPunkt(a, c, w, h); }, z = "";
    var weg = NAH.strasse.map(function (q) { return P(q[0], q[1]).map(function (v) { return v.toFixed(1); }).join(","); }).join(" ");
    z += '<polyline points="' + weg + '" fill="none" stroke="#fff3c4" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>' +
      '<polyline points="' + weg + '" fill="none" stroke="#f2c14e" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round" opacity=".95"/>';
    var m = P(NAH.strasse[0][0], NAH.strasse[0][1]), m2 = P(NAH.strasse[1][0], NAH.strasse[1][1]), wink = Math.atan2(m2[1] - m[1], m2[0] - m[0]) / RAD; if (wink > 90) wink -= 180; if (wink < -90) wink += 180;
    z += '<g transform="translate(' + ((m[0] + m2[0]) / 2 + 22).toFixed(1) + "," + ((m[1] + m2[1]) / 2).toFixed(1) + ") rotate(" + wink.toFixed(1) + ')"><text text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="900" font-size="20" fill="#fff" stroke="#3b2314" stroke-width="5" paint-order="stroke">Am Rosenplatz</text></g>';
    var SYM = {
      haus: '<path d="M-17 13v-17l17-14 17 14v17z" fill="#fff8e8" stroke="#3b2314" stroke-width="3" stroke-linejoin="round"/><rect x="-5" y="2" width="10" height="11" fill="#b2462a" stroke="#3b2314" stroke-width="2"/>',
      eis: '<path d="M-9-2l9 22 9-22z" fill="#e9a93b" stroke="#3b2314" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-5" cy="-6" r="8" fill="#f0a29a" stroke="#3b2314" stroke-width="2.5"/><circle cx="6" cy="-7" r="8" fill="#fff8e8" stroke="#3b2314" stroke-width="2.5"/><circle cx="0" cy="-15" r="7" fill="#8fa23e" stroke="#3b2314" stroke-width="2.5"/>',
      grieche: '<rect x="-15" y="-14" width="30" height="27" rx="5" fill="#2f6db5" stroke="#3b2314" stroke-width="2.5"/><path d="M-9-7h18M-9 0h18M-9 7h18" stroke="#fff" stroke-width="3"/><path d="M-15-14h12v12h-12z" fill="#fff"/><path d="M-9-14v12M-15-8h12" stroke="#2f6db5" stroke-width="3"/>',
      baum: '<rect x="-3" y="4" width="6" height="16" fill="#5b3a22" stroke="#3b2314" stroke-width="2"/><circle cx="0" cy="-6" r="17" fill="#7a1f3d" stroke="#3b2314" stroke-width="2.5"/><circle cx="-7" cy="-10" r="7" fill="#9b2f52"/><circle cx="7" cy="-3" r="6" fill="#62172f"/>'
    };
    NAH.orte.forEach(function (o) { var p = P(o.lat, o.lon), ox = o.ox || 0;   // dicht beieinander: Bild etwas zur Seite, dünne Linie zum echten Ort
      if (ox) z += '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + (p[0] + ox).toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#fff" stroke-width="2.5"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="#fff" stroke="#3b2314" stroke-width="1.5"/>';
      var tx = o.seite === "links" ? -30 : o.seite === "rechts" ? 30 : 0, ty = o.seite ? 6 : o.oben ? -34 : 44, an = o.seite === "links" ? "end" : o.seite === "rechts" ? "start" : "middle";
      z += '<g transform="translate(' + (p[0] + ox).toFixed(1) + "," + p[1].toFixed(1) + ')">' + '<circle r="27" fill="#fff" opacity=".35"/>' + SYM[o.art] +
        '<text x="' + tx + '" y="' + ty + '" text-anchor="' + an + '" font-family="Figtree,sans-serif" font-weight="800" font-size="19" fill="#fff" stroke="#3b2314" stroke-width="5" paint-order="stroke">' + esc(o.text) + "</text></g>"; });
    svg.innerHTML = z;
  }
  window.addEventListener("resize", function () { if (cur === "himmel") setTimeout(punkteZeichnen, 50); });
  var mapGesetzt = false;
  function mapLaden() { setTimeout(punkteZeichnen, 30); if (mapGesetzt) return; mapGesetzt = true; document.getElementById("hiMap").src = "https://maps.google.com/maps?ll=" + KMITTE.lat + "," + KMITTE.lon + "&t=k&z=" + KZOOM + "&hl=de&output=embed"; }

  /* ---------- Daten holen ---------- */
  var flieger = [], stand = 0, fehler = 0, quelle = "";
  function holen() {
    if (typeof VORSCHAU !== "undefined" && VORSCHAU) return Promise.resolve();
    return fetch(URLH, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      fehler = 0; stand = Date.now(); quelle = d.quelle || "";
      flieger = (d.ac || []).map(function (f) { f.l = lage(f.lat, f.lon, f.alt); f.t0 = Date.now(); return f; }).filter(function (f) { return f.l.km <= MAXKM + 5; });
      liste(); pruefeAnsage();
    }).catch(function () { fehler++; liste(); });
  }
  // zwischen zwei Abrufen weiterfliegen lassen, damit die Flieger sich ruhig bewegen
  function jetztPos(f) {
    var s = (Date.now() - f.t0) / 1000; if (f.kmh == null || f.track == null || s > 40) return f;
    var d = f.kmh / 3600 * s, br = f.track * RAD, lat = f.lat + d / 111.2 * Math.cos(br), lon = f.lon + d / (111.2 * Math.cos(f.lat * RAD)) * Math.sin(br);
    return { lat: lat, lon: lon, l: lage(lat, lon, f.alt) };
  }

  /* ---------- Radar: oben ist ihr Fenster ---------- */
  var cv = document.getElementById("hiRadar"), cx = cv.getContext("2d"), treffer = [];
  function rPos(km, az, R) { var r = R * Math.sqrt(Math.min(km, MAXKM) / MAXKM), a = (relativ(az)) * RAD; return [R + Math.sin(a) * r, R - Math.cos(a) * r]; }
  function zeichnen() {
    var W = cv.width, R = W / 2; cx.clearRect(0, 0, W, W);
    cx.save(); cx.beginPath(); cx.arc(R, R, R, 0, 7); cx.clip();
    cx.fillStyle = "#123049"; cx.fillRect(0, 0, W, W);
    // was man vom Fenster und Balkon sieht
    var a0 = (relativ(SEKTOR[0]) - 90) * RAD, a1 = (relativ(SEKTOR[1]) - 90) * RAD;
    cx.beginPath(); cx.moveTo(R, R); cx.arc(R, R, R, a0, a1); cx.closePath(); cx.fillStyle = "rgba(255,214,120,.16)"; cx.fill();
    // Ringe
    cx.strokeStyle = "rgba(255,255,255,.25)"; cx.lineWidth = 2; cx.fillStyle = "rgba(255,255,255,.65)"; cx.font = "600 22px Figtree, sans-serif"; cx.textAlign = "center";
    [5, 15, 40].forEach(function (k) { var r = R * Math.sqrt(k / MAXKM); cx.beginPath(); cx.arc(R, R, r, 0, 7); cx.stroke(); cx.fillText(k + " km", R + r * 0.71 + 30, R + r * 0.71 + 6); });
    // Himmelsrichtungen
    cx.font = "800 30px Figtree, sans-serif"; cx.fillStyle = "rgba(255,255,255,.8)";
    [["N", 0], ["O", 90], ["S", 180], ["W", 270]].forEach(function (h) { var a = relativ(h[1]) * RAD, r = R - 30; cx.fillText(h[0], R + Math.sin(a) * r, R - Math.cos(a) * r + 11); });
    // Orientierung: Flughafen, Hamburg
    cx.font = "600 21px Figtree, sans-serif";
    ORTE.forEach(function (o) { var l = lage(o[1], o[2], 0), p = rPos(l.km, l.az, R); cx.fillStyle = "rgba(255,255,255,.55)"; cx.beginPath(); cx.arc(p[0], p[1], 6, 0, 7); cx.fill(); cx.fillText(o[0], p[0], p[1] + o[3]); });
    // Fenster oben
    cx.fillStyle = "#ffd678"; cx.font = "800 26px Figtree, sans-serif"; cx.fillText("Dein Fenster", R, 92);
    cx.strokeStyle = "#ffd678"; cx.lineWidth = 4; cx.strokeRect(R - 22, 40, 44, 30); cx.beginPath(); cx.moveTo(R, 40); cx.lineTo(R, 70); cx.moveTo(R - 22, 55); cx.lineTo(R + 22, 55); cx.stroke();
    // die Villa in der Mitte
    cx.fillStyle = "#fff8e8"; cx.strokeStyle = "#3b2314"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(R - 20, R + 16); cx.lineTo(R - 20, R - 4); cx.lineTo(R, R - 22); cx.lineTo(R + 20, R - 4); cx.lineTo(R + 20, R + 16); cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = "#fff"; cx.font = "800 22px Figtree, sans-serif"; cx.fillText("Du", R, R + 46);
    // ISS, wenn sie gerade über dem Horizont ist
    if (issJetzt && issJetzt.el > 0) { var ip = rPos(MAXKM * 0.93, issJetzt.az, R); cx.fillStyle = "#c7f0ff"; cx.beginPath(); cx.arc(ip[0], ip[1], 12, 0, 7); cx.fill(); cx.fillStyle = "#fff"; cx.fillText("ISS", ip[0], ip[1] - 20); }
    // Flugzeuge
    treffer = [];
    flieger.forEach(function (f) {
      var p = jetztPos(f), s = sichtbar({ alt: f.alt, l: p.l }), xy = rPos(p.l.km, p.l.az, R), gr = s ? 1.35 : 0.85;
      cx.save(); cx.translate(xy[0], xy[1]); cx.rotate(((f.track || 0) - FENSTER) * RAD); cx.scale(gr, gr);
      cx.fillStyle = s ? "#ff9f1c" : "#8fb3c9"; cx.strokeStyle = "#0b1d2b"; cx.lineWidth = 2;
      cx.beginPath(); cx.moveTo(0, -18); cx.lineTo(3, -6); cx.lineTo(17, 3); cx.lineTo(17, 7); cx.lineTo(3, 3); cx.lineTo(2, 12); cx.lineTo(7, 16); cx.lineTo(7, 19); cx.lineTo(0, 17); cx.lineTo(-7, 19); cx.lineTo(-7, 16); cx.lineTo(-2, 12); cx.lineTo(-3, 3); cx.lineTo(-17, 7); cx.lineTo(-17, 3); cx.lineTo(-3, -6); cx.closePath(); cx.fill(); cx.stroke();
      cx.restore();
      if (s) { var n = airlineVon(f) || f.cs; cx.font = "800 22px Figtree, sans-serif"; cx.lineWidth = 6; cx.strokeStyle = "#123049"; cx.strokeText(n, xy[0], xy[1] + 44); cx.fillStyle = "#fff"; cx.fillText(n, xy[0], xy[1] + 44); }
      treffer.push([xy[0], xy[1], f]);
    });
    cx.restore();
  }
  var lauft = false;
  function schleife() { if (cur !== "himmel") { lauft = false; return; } zeichnen(); setTimeout(function () { requestAnimationFrame(schleife); }, 120); }
  cv.addEventListener("click", function (e) {
    var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) * cv.width / b.width, y = (e.clientY - b.top) * cv.height / b.height, best = null, bd = 70;
    treffer.forEach(function (t) { var d = Math.hypot(t[0] - x, t[1] - y); if (d < bd) { bd = d; best = t[2]; } });
    if (best) zeigeFlug(best, false);
  });

  /* ---------- Liste unter dem Radar ---------- */
  function zeile(f) {
    var a = airlineVon(f), ty = typVon(f), z = zielText(f);
    return '<div class="hizeile" data-act="hiFlug" data-a="' + f.hex + '"><div class="hiflug">' + FLUG_SVG + "</div><div><b>" + esc(a || "Flugzeug " + (f.cs || "")) + "</b>" +
      (z ? "<small>" + esc(z) + "</small>" : "") + "<small>" + esc(richtungText(f.l.az, f.l.el)) + " · " + Math.round(f.l.km) + " km entfernt · " + hoehe(f.alt) + "</small>" + (ty ? "<small>" + esc(ty) + "</small>" : "") + "</div></div>";
  }
  function hoehe(m) { return m == null ? "" : m < 1000 ? m + " m hoch" : (m / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " km hoch"; }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function liste() {
    var st = document.getElementById("hiStat"), el = document.getElementById("hiListe");
    if (!stand && fehler) { st.textContent = "Die Flugdaten kommen gerade nicht an. Es wird weiter versucht."; el.innerHTML = '<div class="hileer">Gerade keine Daten.</div>'; return; }
    if (!stand) return;
    var s = flieger.filter(sichtbar).sort(function (a, b) { return a.l.schraeg - b.l.schraeg; });
    st.textContent = flieger.length + " Flugzeuge in der Nähe, " + (s.length ? s.length + " davon vom Fenster zu sehen" : "gerade keins vom Fenster zu sehen") + (fehler ? " (Daten etwas älter)" : "");
    el.innerHTML = s.length ? s.slice(0, 8).map(zeile).join("") : '<div class="hileer">Gerade fliegt keins vor deinem Fenster vorbei. Die Liste füllt sich von selbst.</div>';
  }

  /* ---------- Große Karte: „Gerade über dir!“ ---------- */
  var kartenFlug = null, kartenTimer = 0;
  function zeigeFlug(f, ansage) {
    kartenFlug = f; clearTimeout(kartenTimer);
    var a = airlineVon(f), ty = typVon(f), z = zielText(f), p = jetztPos(f);
    karte.innerHTML = '<div class="hikbox"><div class="hiktop">' + (ansage ? "Gerade über dir!" : "Dieses Flugzeug") + '</div><div id="hiFotoBox">' + (window.retroBild ? '<div class="hiohne">' + retroBild("plane") + "</div>" : "") + "</div>" +
      '<div class="hiname">' + esc(a || "Ein Flugzeug") + "</div>" + (z ? '<div class="hidet">' + esc(z.charAt(0).toUpperCase() + z.slice(1)) + "</div>" : "") +
      '<div class="hidet">' + esc([ty, hoehe(f.alt), f.kmh ? f.kmh + " km/h schnell" : ""].filter(Boolean).join(" · ")) + "</div>" +
      '<div class="hiricht">Schau ' + esc(richtungText(p.l.az, p.l.el)) + "</div>" +
      (schonGesammelt(f) ? '<div class="hidet"><b>Das hast du heute schon gesammelt.</b></div>' : '<div class="big green" data-act="hiGesehen">Gesehen! In die Sammlung</div>') +
      '<div class="big" data-act="hiZu" style="background:#7a6a5a">Schließen</div></div>';
    karte.classList.add("on");
    fetch(URLH + "?foto=" + encodeURIComponent(f.hex)).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.src || kartenFlug !== f) return; var b = document.getElementById("hiFotoBox"); if (!b) return;
      b.innerHTML = '<img class="hifoto" alt="" src="' + esc(d.src) + '"><div class="hivon">Foto: ' + esc(d.von || "planespotters.net") + " / planespotters.net</div>"; }).catch(function () {});
    kartenTimer = setTimeout(function () { if (kartenFlug === f) zu(); }, ansage ? 120000 : 300000);
  }
  function zu() { karte.classList.remove("on"); kartenFlug = null; }
  ACT.hiZu = zu;
  ACT.hiFlug = function (hex) { var f = flieger.filter(function (x) { return x.hex === hex; })[0]; if (f) zeigeFlug(f, false); };

  /* ---------- Sammlung ---------- */
  function album() { try { return JSON.parse(localStorage.getItem("himmelAlbum") || "[]"); } catch (e) { return []; } }
  function heute() { return new Date().toDateString(); }
  function schonGesammelt(f) { return album().some(function (x) { return x.hex === f.hex && new Date(x.t).toDateString() === heute(); }); }
  function sammeln(e) {
    var l = album(); l.push(e); try { localStorage.setItem("himmelAlbum", JSON.stringify(l)); } catch (x) {}
    var n = l.length, msg = [1, 5, 10, 25, 50, 100, 200].indexOf(n) > -1 ? (n === 1 ? "Dein erstes Flugzeug in der Sammlung!" : "Schon " + n + " in deiner Sammlung!") : "In der Sammlung. Jetzt sind es " + n + ".";
    if (typeof VORSCHAU === "undefined" || !VORSCHAU) try {
      fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ an: "_himmel", text: JSON.stringify({ g: typeof geraetId !== "undefined" ? geraetId : "", n: n, neu: { a: e.airline, ty: e.typ, z: e.nach, art: e.art, t: e.t } }) }) }).catch(function () {});
    } catch (x) {}
    return msg;
  }
  ACT.hiGesehen = function () {
    var f = kartenFlug; if (!f) return;
    var msg = sammeln({ art: "flug", hex: f.hex, cs: f.cs, airline: airlineVon(f), typ: typVon(f), nach: f.route ? f.route.nach : "", von: f.route ? f.route.von : "", t: Date.now() });
    var b = karte.querySelector(".big.green"); if (b) { b.outerHTML = '<div class="hiricht" style="background:#d7f5d0">' + esc(msg) + "</div>"; }
    clearTimeout(kartenTimer); kartenTimer = setTimeout(zu, 6000);
  };
  function zaehle(l, k) { var m = {}; l.forEach(function (x) { var v = x[k]; if (v) m[v] = (m[v] || 0) + 1; }); return Object.keys(m).map(function (v) { return [v, m[v]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  ACT.hiAlbum = function () {
    var l = album(), fl = l.filter(function (x) { return x.art === "flug"; }), iss = l.filter(function (x) { return x.art === "iss"; }), h = "";
    h += '<div class="hizahl">' + l.length + '</div><div class="hizahlt">' + (l.length === 1 ? "Ding am Himmel gesammelt" : "Dinge am Himmel gesammelt") + "</div>";
    if (!l.length) h += '<div class="hileer">Noch leer. Wenn ein Flugzeug vorbeifliegt und du es siehst, tippe auf „Gesehen!“.</div>';
    var gruppe = function (titel, liste, einheit) { if (!liste.length) return ""; return '<h2 class="hih2">' + titel + '</h2><div class="hialb">' + liste.map(function (x) { return "<div>" + esc(x[0]) + "<small>" + x[1] + " " + (x[1] === 1 ? einheit[0] : einheit[1]) + "</small></div>"; }).join("") + "</div>"; };
    h += gruppe("Fluggesellschaften", zaehle(fl, "airline"), ["Mal", "Mal"]);
    h += gruppe("Flugzeugtypen", zaehle(fl, "typ"), ["Mal", "Mal"]);
    h += gruppe("Wohin sie flogen", zaehle(fl, "nach"), ["Flug", "Flüge"]);
    if (iss.length) h += '<h2 class="hih2">Raumstation ISS</h2><div class="hileer">Du hast die ISS ' + iss.length + (iss.length === 1 ? " Mal" : " Mal") + " gesehen.</div>";
    if (l.length) h += '<h2 class="hih2">Zuletzt gesehen</h2><div class="hiliste">' + l.slice(-8).reverse().map(function (x) {
      return '<div class="hizeile" style="cursor:default"><div class="hiflug">' + FLUG_SVG + "</div><div><b>" + esc(x.art === "iss" ? "Raumstation ISS" : x.airline || "Flugzeug") + "</b><small>" +
        esc(new Date(x.t).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) + ", " + new Date(x.t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr" + (x.nach ? " · nach " + x.nach : "")) + "</small></div></div>"; }).join("") + "</div>";
    document.getElementById("hiAlbumInhalt").innerHTML = h; zu(); show("himmelAlbum"); window.scrollTo(0, 0);
  };

  /* ---------- Ansagen: nur wenn wirklich nah, tagsüber, selten ---------- */
  var gemeldet = {}, ansagen = [];
  function darfMelden() {
    if (typeof VORSCHAU !== "undefined" && VORSCHAU) return false;
    var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {}
    if (a.himmelAnsage === false || (a.aus || []).indexOf("himmel") > -1) return false;
    var h = new Date().getHours(); if (h < 8 || h >= 20) return false;
    if (document.hidden || karte.classList.contains("on")) return false;
    if (["watch", "tvwatch", "lvplay", "ki", "kbs", "chat"].indexOf(cur) > -1 || (window.kiLaeuft && kiLaeuft())) return false;
    var nachts = document.getElementById("nachtruhe"); if (nachts && nachts.classList.contains("on")) return false;
    var jetzt = Date.now(); ansagen = ansagen.filter(function (t) { return jetzt - t < 3600000; });
    if (ansagen.length >= 4 || (ansagen.length && jetzt - ansagen[ansagen.length - 1] < 6 * 60000)) return false;
    return true;
  }
  function gong() { try { var c = window.kiAudio ? kiAudio() : null; if (!c) return; [660, 880].forEach(function (fq, i) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = fq; o.connect(g); g.connect(c.destination);
    var t0 = c.currentTime + i * 0.28; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.25, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9); o.start(t0); o.stop(t0 + 1); }); } catch (e) {} }
  function pruefeAnsage() {
    var kand = flieger.filter(function (f) { return nah(f) && !gemeldet[f.hex] && (f.alt || 0) > 150; }).sort(function (a, b) { return a.l.schraeg - b.l.schraeg; })[0];
    if (!kand || !darfMelden()) return;
    gemeldet[kand.hex] = Date.now(); ansagen.push(Date.now());
    kand.angesagt = true; zeigeFlug(kand, true); gong();   // Karte legt sich über jede Seite, ohne die Seite zu wechseln
    var a = airlineVon(kand), z = zielText(kand);
    var satz = "Gerade fliegt " + (a ? "ein Flugzeug von " + a : "ein Flugzeug") + " vorbei" + (z ? ", es " + z : "") + ". Schau " + richtungText(kand.l.az, kand.l.el) + "!";
    setTimeout(function () { if (window.kiVorlesen && kartenFlug === kand) kiVorlesen(satz); }, 1300);
  }

  /* ---------- ISS: Bahn berechnen, sichtbare Überflüge finden ---------- */
  var issRec = null, issJetzt = null, issPaesse = [], issGemeldet = {};
  function sonne(d) {   // Sonnenrichtung (Rektaszension, Deklination) und Vektor, genügt für „dunkel / beleuchtet“
    var n = d.getTime() / 86400000 + 2440587.5 - 2451545, L = (280.46 + 0.9856474 * n) * RAD, g = (357.528 + 0.9856003 * n) * RAD;
    var lam = L + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, eps = (23.439 - 4e-7 * n) * RAD;
    var v = [Math.cos(lam), Math.cos(eps) * Math.sin(lam), Math.sin(eps) * Math.sin(lam)];
    return { v: v, ra: Math.atan2(v[1], v[0]), dec: Math.asin(v[2]) };
  }
  function sonnenHoehe(d) { var s = sonne(d), gm = satellite.gstime(d), H = gm + ORT.lon * RAD - s.ra, la = ORT.lat * RAD;
    return Math.asin(Math.sin(la) * Math.sin(s.dec) + Math.cos(la) * Math.cos(s.dec) * Math.cos(H)) / RAD; }
  function issAn(d) {
    var pv = satellite.propagate(issRec, d); if (!pv || !pv.position) return null;
    var gm = satellite.gstime(d), ecf = satellite.eciToEcf(pv.position, gm), obs = { latitude: ORT.lat * RAD, longitude: ORT.lon * RAD, height: 0.03 };
    var lk = satellite.ecfToLookAngles(obs, ecf), p = pv.position, s = sonne(d).v, dot = p.x * s[0] + p.y * s[1] + p.z * s[2];
    var beleuchtet = dot > 0 || Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z - dot * dot) > 6371;
    return { el: lk.elevation / RAD, az: (lk.azimuth / RAD + 360) % 360, hell: beleuchtet };
  }
  function issBerechnen() {
    if (!issRec || typeof satellite === "undefined") return;
    var t = Date.now(), ende = t + 3 * 86400000, pass = null; issPaesse = [];
    for (; t < ende; t += 20000) {
      var d = new Date(t), a = issAn(d); if (!a) continue;
      var sieht = a.el >= 10 && a.hell && sonnenHoehe(d) < -6;
      if (sieht) { if (!pass) pass = { start: t, ende: t, maxEl: a.el, azStart: a.az, azMax: a.az, azEnde: a.az }; pass.ende = t; pass.azEnde = a.az; if (a.el > pass.maxEl) { pass.maxEl = a.el; pass.azMax = a.az; } }
      else if (pass) { if (pass.ende - pass.start >= 60000) issPaesse.push(pass); pass = null; }
    }
    issText();
  }
  function himmelsRichtung(az) { return ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"][Math.round(az / 45) % 8]; }
  function uhr(t) { return new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); }
  function tagWort(t) { var d = new Date(t), h = new Date(); h.setHours(0, 0, 0, 0); var x = Math.floor((d - h) / 86400000); return x === 0 ? "heute" : x === 1 ? "morgen" : x === 2 ? "übermorgen" : d.toLocaleDateString("de-DE", { weekday: "long" }); }
  function issText() {
    var el = document.getElementById("hiIss"); if (!el) return;
    var gute = issPaesse.filter(function (p) { var h = new Date(p.start).getHours(); return p.maxEl >= 20 && h >= 6 && h < 22; });
    if (!issRec) { el.textContent = "Die Bahndaten der Raumstation kommen gerade nicht an."; return; }
    if (!gute.length) { el.innerHTML = "In den nächsten Tagen fliegt die Raumstation nicht gut sichtbar vorbei. Sobald es soweit ist, steht es hier."; return; }
    var p = gute[0], vomFenster = imSektor(p.azMax) || imSektor(p.azStart) || imSektor(p.azEnde);
    el.innerHTML = "<b>Nächste Gelegenheit: " + tagWort(p.start) + " um " + uhr(p.start) + " Uhr</b><br>Ein heller Punkt, der ohne zu blinken in etwa " + Math.max(1, Math.round((p.ende - p.start) / 60000)) +
      " Minuten über den Himmel zieht: von " + himmelsRichtung(p.azStart) + " nach " + himmelsRichtung(p.azEnde) + ". " + (vomFenster ? "Vom Fenster oder Balkon aus zu sehen." : "Eher von draußen zu sehen.") +
      "<br><small>In der Raumstation leben gerade Astronautinnen und Astronauten, 400 km über der Erde.</small>";
  }
  function issPruefen() {
    if (!issRec || typeof satellite === "undefined") return;
    issJetzt = issAn(new Date());
    var jetzt = Date.now(), p = issPaesse.filter(function (x) { return x.maxEl >= 20 && x.start > jetzt && x.start - jetzt < 5 * 60000; })[0];
    if (!p || issGemeldet[p.start] || !darfMeldenIss()) return;
    issGemeldet[p.start] = 1; ansagen.push(jetzt);
    kartenFlug = { hex: "iss" + p.start, iss: p }; clearTimeout(kartenTimer);
    karte.innerHTML = '<div class="hikbox"><div class="hiktop">Gleich kommt die Raumstation!</div>' + (window.retroBild ? '<div class="hiohne">' + retroBild("star") + "</div>" : "") +
      '<div class="hiname">Um ' + uhr(p.start) + ' Uhr</div><div class="hidet">Ein heller Punkt, der ohne Blinken langsam über den Himmel zieht.</div>' +
      '<div class="hiricht">Schau nach ' + himmelsRichtung(p.azStart) + ", er zieht nach " + himmelsRichtung(p.azEnde) + "</div>" +
      '<div class="big green" data-act="hiIssGesehen">Gesehen! In die Sammlung</div><div class="big" data-act="hiZu" style="background:#7a6a5a">Schließen</div></div>';
    karte.classList.add("on"); gong(); kartenTimer = setTimeout(zu, 15 * 60000);
    setTimeout(function () { if (window.kiVorlesen) kiVorlesen("Gleich fliegt die Raumstation ISS vorbei, um " + uhr(p.start) + " Uhr. Schau nach " + himmelsRichtung(p.azStart) + ". Sie sieht aus wie ein heller Stern, der langsam über den Himmel zieht."); }, 1300);
  }
  function darfMeldenIss() { var h = new Date().getHours(); if (h >= 22 || h < 6) return false; var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {}
    return a.himmelAnsage !== false && (a.aus || []).indexOf("himmel") < 0 && !(typeof VORSCHAU !== "undefined" && VORSCHAU) && !(window.kiLaeuft && kiLaeuft()) && ["watch", "tvwatch", "lvplay", "ki"].indexOf(cur) < 0; }
  ACT.hiIssGesehen = function () { var msg = sammeln({ art: "iss", airline: "Raumstation ISS", t: Date.now() }); var b = karte.querySelector(".big.green"); if (b) b.outerHTML = '<div class="hiricht" style="background:#d7f5d0">' + esc(msg) + "</div>"; clearTimeout(kartenTimer); kartenTimer = setTimeout(zu, 6000); };
  function issLaden() {
    if (typeof VORSCHAU !== "undefined" && VORSCHAU) return;
    var c = null; try { c = JSON.parse(localStorage.getItem("issTle") || "null"); } catch (e) {}
    var nutze = function (tle) { var z = tle.trim().split("\n"); if (z.length < 3 || typeof satellite === "undefined") return; var rec = satellite.twoline2satrec(z[1].trim(), z[2].trim());
      if (Math.abs((Date.now() / 86400000 + 2440587.5) - (rec.jdsatepoch + (rec.jdsatepochF || 0))) > 10) { try { localStorage.removeItem("issTle"); } catch (e) {} return; }   // zu alte Bahndaten rechnen falsch
      issRec = rec; issBerechnen(); issPruefen(); };
    if (c && Date.now() - c.t < 12 * 3600000) { nutze(c.tle); return; }
    fetch(URLH + "?iss=1").then(function (r) { return r.json(); }).then(function (d) { if (d && d.tle) { try { localStorage.setItem("issTle", JSON.stringify({ t: Date.now(), tle: d.tle })); } catch (e) {} nutze(d.tle); } else if (c) nutze(c.tle); })
      .catch(function () { if (c) nutze(c.tle); else issText(); });
  }

  /* ---------- Takt: auf der Seite alle 8 s, sonst tagsüber alle 30 s nur für die Ansagen ---------- */
  var letzter = 0;
  setInterval(function () {
    var h = new Date().getHours(), jetzt = Date.now();
    if (cur === "himmel") { if (jetzt - letzter >= 8000) { letzter = jetzt; holen(); } }
    else if (h >= 8 && h < 20 && !document.hidden && jetzt - letzter >= 30000) { letzter = jetzt; holen(); }
  }, 2000);
  setInterval(issPruefen, 30000); setInterval(issBerechnen, 6 * 3600000);
  setTimeout(issLaden, 4000);

  var _s = show; show = function (id) {
    _s(id);
    if (id === "himmel") { mapLaden(); letzter = Date.now(); holen(); issText(); if (!lauft) { lauft = true; schleife(); } }
    if (id !== "himmel" && id !== "himmelAlbum" && karte.classList.contains("on") && kartenFlug && String(kartenFlug.hex).indexOf("iss") !== 0 && !kartenFlug.angesagt) zu();
  };

  /* ---------- für die KI ---------- */
  window.himmelJetzt = function () {
    var s = flieger.filter(sichtbar).sort(function (a, b) { return a.l.schraeg - b.l.schraeg; }).slice(0, 6).map(function (f) {
      return [airlineVon(f) || "Flugzeug", zielText(f), typVon(f), richtungText(f.l.az, f.l.el), Math.round(f.l.km) + " km entfernt", hoehe(f.alt)].filter(Boolean).join(", "); });
    var p = issPaesse.filter(function (x) { return x.maxEl >= 20; })[0], l = album();
    return { flugzeuge_in_der_naehe: flieger.length, vom_fenster_zu_sehen: s, iss_naechste_gelegenheit: p ? tagWort(p.start) + " um " + uhr(p.start) + " Uhr, von " + himmelsRichtung(p.azStart) + " nach " + himmelsRichtung(p.azEnde) : "in den nächsten Tagen keine",
      sammlung: l.length + " gesammelt", daten_aktuell: !!stand && Date.now() - stand < 120000 };
  };
  window.himmelHolen = holen;
  window.himmelTest = { issAn: function (d) { return issAn(d); }, sonnenHoehe: sonnenHoehe, lage: lage, sichtbar: sichtbar, nah: nah, richtungText: richtungText, pruefe: pruefeAnsage, zeigeFlug: zeigeFlug, issBerechnen: issBerechnen, setIss: function (tle) { var z = tle.split("\n"); issRec = satellite.twoline2satrec(z[1], z[2]); issBerechnen(); return issPaesse; } };
})();
