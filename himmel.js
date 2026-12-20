/* ---------- Himmel über Reinbek: Flugzeuge live, Flugzeuge sammeln, Raumstation ISS ----------
   Die Daten kommen über die kleine Supabase-Funktion „himmel“ (Flugzeuge aus offenen ADS-B-Netzen, Strecken, Fotos, ISS-Bahn).
   Ihr Zimmerfenster schaut nach Westen, leicht Nordwest; vom Balkon sieht sie auch nach Norden.
   Kommt ein Flugzeug wirklich nah und ist vom Fenster aus zu sehen, meldet die App sich tagsüber (selten, nie nachts). */
(function () {
  var ORT = { lat: 53.5123, lon: 10.2525 },          // Kursana Villa, Am Rosenplatz 12, Reinbek
      FENSTER = 285,                                  // Blickrichtung des Fensters (Grad, 0 = Norden)
      SEKTOR = [195, 30],                             // was man von Fenster und Balkon aus sieht: von Südwest im Uhrzeigersinn bis Nordnordost
      MAXKM = 75,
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
  var STADT = { Lisbon: "Lissabon", Munich: "München", Cologne: "Köln", Nuremberg: "Nürnberg", Vienna: "Wien", Zurich: "Zürich", Rome: "Rom", Milan: "Mailand", Venice: "Venedig", Naples: "Neapel",
    Prague: "Prag", Warsaw: "Warschau", Copenhagen: "Kopenhagen", Brussels: "Brüssel", Athens: "Athen", Moscow: "Moskau", Seville: "Sevilla", Belgrade: "Belgrad", Bucharest: "Bukarest", Gothenburg: "Göteborg",
    Cairo: "Kairo", Hanover: "Hannover", "Frankfurt am Main": "Frankfurt", "Frankfurt-am-Main": "Frankfurt", Geneva: "Genf", Florence: "Florenz", Krakow: "Krakau", Kyiv: "Kiew", Kiev: "Kiew", Tenerife: "Teneriffa",
    "Palma De Mallorca": "Palma de Mallorca", Majorca: "Mallorca", Lyon: "Lyon", Marseille: "Marseille", Nice: "Nizza", "The Hague": "Den Haag", Luxembourg: "Luxemburg", Thessaloniki: "Thessaloniki", Heraklion: "Heraklion",
    Rhodes: "Rhodos", Corfu: "Korfu", Crete: "Kreta", Sofia: "Sofia", Riga: "Riga", Vilnius: "Wilna", Tallinn: "Tallinn", Helsinki: "Helsinki", Stockholm: "Stockholm", Oslo: "Oslo", Reykjavik: "Reykjavík",
    Dublin: "Dublin", London: "London", Edinburgh: "Edinburgh", Barcelona: "Barcelona", Madrid: "Madrid", Malaga: "Málaga", Faro: "Faro", Porto: "Porto", Funchal: "Madeira", "Las Palmas": "Gran Canaria",
    Dubai: "Dubai", Doha: "Doha", "New York": "New York", Beijing: "Peking", Tokyo: "Tokio", Singapore: "Singapur", "Tel Aviv": "Tel Aviv", Bergen: "Bergen", Billund: "Billund", Gdansk: "Danzig", Wroclaw: "Breslau",
    Poznan: "Posen", Szczecin: "Stettin", Brunswick: "Braunschweig", Muenster: "Münster", "Muenster/Osnabrueck": "Münster/Osnabrück", Duesseldorf: "Düsseldorf", Dusseldorf: "Düsseldorf", Basel: "Basel" };
  function deStadt(n) { n = String(n || "").trim(); return STADT[n] || n; }
  function zielText(f) { var r0 = f.route; if (!r0 || !r0.nach) return ""; var r = { nach: deStadt(r0.nach), von: deStadt(r0.von) };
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
    '<div class="hilayout"><div class="hilinks"><div class="hiwrap"><div id="hiKarteLive" class="hilive"></div><div class="kazoom"><div data-act="hiZoom" data-a="1">+</div><div data-act="hiZoom" data-a="-1">−</div></div></div>' +
    '<div class="hilegende"><span><i class="hl1"></i>vom Fenster zu sehen</span><span><i class="hl2"></i>andere</span><span id="hiStat" class="histat">Flugzeuge werden gesucht …</span></div></div>' +
    '<div class="hirechts"><div id="hiCount" class="hicount"></div><div id="hiListe" class="hiliste"></div>' +
    '<div class="hiunten"><div class="big green" data-act="hiAlbum" id="hiAlbumBtn">Meine Sammlung</div><div id="hiIss" class="hiiss">Wird berechnet …</div></div></div></div>' +
    '<div class="big back" data-act="go" data-a="home" style="margin-top:20px">← Zurück zum Start</div>';
  var alb = document.createElement("section"); alb.id = "himmelAlbum"; alb.className = "screen";
  alb.innerHTML = '<div class="big back" data-act="go" data-a="himmel">← Zurück zum Himmel</div><h1>Meine Flugzeug-Sammlung</h1><div id="hiAlbumInhalt"></div>' +
    '<div class="big back" data-act="go" data-a="himmel" style="margin-top:20px">← Zurück zum Himmel</div>';
  home.parentNode.insertBefore(sec, home.nextSibling); sec.parentNode.insertBefore(alb, sec.nextSibling);

  var karte = document.createElement("div"); karte.id = "hiKarte"; karte.className = "hikarteover"; document.body.appendChild(karte);

  var css = document.createElement("style");
  css.textContent = ".hilive{height:min(62vh,600px);border-radius:20px;overflow:hidden;border:3px solid #3b2314;background:#cfc3ad}.hiwrap .kazoom{position:absolute;right:12px;top:12px;z-index:500}" +
    ".hiwrap{position:relative;max-width:900px;margin:0 auto 8px}.hiflieger{background:none;border:0}.hiflieger svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}" +
    ".hifname{position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;font:800 17px Figtree,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 4px #000,0 0 6px #000;margin-top:2px}" +
    ".hifblick{font:800 14px Figtree,sans-serif;color:#7a4a00;text-align:center;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 5px #fff;white-space:nowrap;pointer-events:none}.hifenster{font:900 18px Fraunces,Georgia,serif;color:#7a4a00;background:#ffe9b8;border:2px solid #3b2314;border-radius:12px;padding:4px 10px;white-space:nowrap;box-shadow:0 2px 0 #3b2314}" +
    ".hiwrap{position:relative;max-width:760px;margin:0 auto 8px}#hiRadar{width:100%;height:auto;display:block;border-radius:50%;background:#0f2a3d;box-shadow:0 6px 0 rgba(0,0,0,.18);touch-action:manipulation}" +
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
    ".hikarteover{position:fixed;inset:0;z-index:1500;display:none;align-items:center;justify-content:center;background:rgba(20,12,6,.55);padding:16px;box-sizing:border-box}.hikarteover.on{display:flex}" +
    ".hikbox{background:#fff8e8;border:4px solid #3b2314;border-radius:26px;max-width:620px;width:100%;max-height:92vh;overflow:auto;padding:18px;box-shadow:0 10px 0 rgba(0,0,0,.25);text-align:center;font-size:21px}" +
    ".hikbox .hiktop{font-family:Fraunces,Georgia,serif;font-weight:900;font-size:34px;color:#b2462a;margin:2px 0 8px}.hikbox img.hifoto{width:100%;max-height:300px;object-fit:cover;border-radius:16px;border:3px solid #3b2314;display:block}" +
    ".hikbox .hivon{font-size:13px;color:#8a7a6a;margin:4px 0 6px}.hikbox .hiname{font-size:28px;font-weight:900;margin:8px 0 4px}.hikbox .hidet{color:#4a3b2c;margin:4px 0}.hikbox .hiricht{background:#ffe9b8;border-radius:14px;padding:10px;margin:10px 0;font-weight:800;font-size:23px}" +
    ".hikarteover.unten{align-items:flex-end;background:transparent;pointer-events:none;padding:0 10px calc(env(safe-area-inset-bottom) + 118px)}.hikarteover.unten .hikbox{pointer-events:auto;max-height:46vh;padding:12px 14px}" +
    ".hikarteover.unten .hikbox img.hifoto{max-height:150px}.hikarteover.unten .hiohne{width:110px;height:110px}.hikarteover.unten .hiktop{font-size:26px}.hikarteover.unten .hiname{font-size:24px}" +
    ".hiwahl{position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;border:5px solid #e11d48;box-shadow:0 0 0 4px rgba(255,255,255,.8);animation:hiblink 1s ease-in-out infinite;pointer-events:none}" +
    "@keyframes hiblink{0%,100%{transform:scale(.75);opacity:1}50%{transform:scale(1.15);opacity:.35}}" +
    ".hikquer{display:grid!important;grid-template-columns:minmax(110px,34%) 1fr;gap:8px 14px;text-align:left!important;overflow:visible!important;max-height:none!important;padding:12px 14px!important}" +
    ".hikquer .hiktop{grid-column:1/-1;text-align:center;margin:0!important}.hikquer .hikbild{align-self:start}.hikquer .hikbild img.hifoto{width:100%;height:auto;max-height:170px!important;aspect-ratio:4/3;object-fit:cover}" +
    ".hikquer .hiohne{width:100%!important;height:auto!important;aspect-ratio:1}.hikquer .hivon{font-size:11px!important;margin:2px 0 0!important}.hikquer .hiname{margin:0 0 2px!important;font-size:25px!important;line-height:1.1}" +
    ".hikquer .hidet{margin:2px 0!important;font-size:18px}.hikquer .hidet.klein{font-size:15px;color:#6b5a4a}.hikquer .hiricht{margin:6px 0 0!important;font-size:18px!important;padding:7px 10px!important}" +
    ".hikknoepfe{grid-column:1/-1;display:grid;grid-template-columns:1.4fr 1fr;gap:10px;align-items:center}.hikknoepfe .big{margin:0!important;padding:13px 8px!important;font-size:20px!important}" +
    ".hikarteover.unten .hikquer .hiktop{display:none}" +
    ".hikbox .big{margin:10px 0 0}.hikbox .hiohne{width:180px;height:180px;margin:0 auto}" +
    ".hialb{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin:8px 0 18px}.hialb div{background:#fff;border:3px solid #e5dccb;border-radius:16px;padding:10px;font-size:19px;font-weight:800;text-align:center}" +
    "body.retro .hialb div{border-color:#3b2314;background:#fff8e8}.hialb small{display:block;font-weight:600;color:#6b5a4a;font-size:16px}" +
    ".hizahl{text-align:center;font-family:Fraunces,Georgia,serif;font-weight:900;font-size:40px;margin:6px 0 2px;color:#b2462a}.hizahlt{text-align:center;font-size:20px;margin-bottom:14px}";
  css.textContent += ".hilayout{display:grid;gap:12px}.hilive{height:calc(100vh - 600px)!important;min-height:260px;max-height:620px}" +
    ".hilegende{margin-top:6px!important;flex-wrap:wrap;font-size:16px!important;gap:6px 14px!important}.histat{margin:0!important;font-size:16px!important;font-weight:600;color:#6b5a4a;flex-basis:100%;text-align:center}" +
    ".hiliste{gap:8px!important}.hizeile{grid-template-columns:46px 1fr!important;padding:7px 12px!important;font-size:17px!important;border-radius:14px!important}.hizeile b{font-size:19px!important}.hizeile small{font-size:15px!important}" +
    ".hizeile .hiflug{width:44px;height:44px;border-radius:12px}.hizeile .hiflug svg{width:30px;height:30px}.hizeile small.hityp{display:none}" +
    ".hiunten{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:stretch;margin-top:10px}.hiunten .big{margin:0!important;padding:12px 16px!important;font-size:20px!important;display:flex;align-items:center}" +
    ".hiiss{font-size:15px!important;line-height:1.35!important;padding:8px 12px!important}.hiiss small{display:none}" +
    "@media (orientation:landscape) and (min-width:900px){.hilayout{grid-template-columns:1.35fr 1fr;align-items:start}.hilive{height:calc(100vh - 220px)!important;max-height:none}" +
    ".hirechts{max-height:calc(100vh - 170px);overflow:auto}.hiunten{grid-template-columns:1fr}}";
  css.textContent += ".hicount{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:center;background:#123049;color:#fff;border-radius:14px;padding:5px 12px 5px 5px;margin-bottom:8px;border:2px solid #3b2314}" +
    ".hicount svg{width:44px;height:44px;display:block}.hicount b{display:block;font:800 17px/1.2 Figtree,sans-serif}.hicount small{display:block;font-size:14px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".hicount.jetzt{background:#b45309;animation:hijetzt 1.2s ease-in-out infinite}@keyframes hijetzt{50%{background:#d97706}}";
  document.head.appendChild(css);

  var FLUG_SVG = '<svg viewBox="0 0 48 48"><path d="M24 4c2 0 3 2 3 5v9l15 8v4l-15-4v9l5 4v3l-8-2-8 2v-3l5-4v-9l-15 4v-4l15-8V9c0-3 1-5 3-5z" fill="#fff" stroke="#3b2314" stroke-width="2" stroke-linejoin="round"/></svg>';

  /* Kachel auf dem Startbildschirm, nach Radio */
  var nach = home.querySelector('.ht[data-a="radio"]') || home.querySelector('.ht[data-a="musik"]'), t = document.createElement("div");
  t.className = "ht c8"; t.setAttribute("data-act", "go"); t.setAttribute("data-a", "himmel");
  t.innerHTML = '<span class="ic">' + (window.retroBild && document.body.classList.contains("retro") ? "" : '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8c1.5-2 4.5-2 4.5 1v9l13 7v4l-13-3v8l4 3v3l-6.5-2-6.5 2v-3l4-3v-8l-13 3v-4l13-7V9z"/></svg>') + "</span>Himmel";
  if (nach) nach.parentNode.insertBefore(t, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("himmel", "himmelAlbum");

  /* Karte von oben: fest eingestellt, darüber eine unsichtbare Scheibe, damit nichts verschoben werden kann */
  /* ---------- Daten holen ---------- */
  var flieger = [], stand = 0, fehler = 0, quelle = "", direkt = -1;
  // Solange der eigene Zwischenserver noch nicht läuft: direkt bei offenen Flugdaten-Netzen fragen (gleiches Format)
  var DIREKT = [
    "https://opendata.adsb.fi/api/v2/lat/" + ORT.lat + "/lon/" + ORT.lon + "/dist/40",
    "https://api.airplanes.live/v2/point/" + ORT.lat + "/" + ORT.lon + "/25",
    "https://api.adsb.lol/v2/lat/" + ORT.lat + "/lon/" + ORT.lon + "/dist/40",
    "opensky"
  ];
  function ausV2(d) { return (d.ac || d.aircraft || []).filter(function (a) { return a.lat != null && a.alt_baro !== "ground"; }).map(function (a) { var cs = (a.flight || "").trim();
    return { hex: a.hex, cs: cs, reg: a.r || "", typ: a.t || "", desc: a.desc || "", alt: typeof a.alt_baro === "number" ? Math.round(a.alt_baro * 0.3048) : typeof a.alt_geom === "number" ? Math.round(a.alt_geom * 0.3048) : null,
      lat: a.lat, lon: a.lon, track: a.track != null ? a.track : a.true_heading, kmh: a.gs != null ? Math.round(a.gs * 1.852) : null, route: strecken[cs] || null }; }); }
  function ausOpenSky(d) { return (d.states || []).filter(function (x) { return x[5] != null && !x[8]; }).map(function (x) { var cs = (x[1] || "").trim();
    return { hex: x[0], cs: cs, typ: "", alt: x[7] != null ? Math.round(x[7]) : x[13] != null ? Math.round(x[13]) : null, lat: x[6], lon: x[5], track: x[10], kmh: x[9] != null ? Math.round(x[9] * 3.6) : null, route: strecken[cs] || null }; }); }
  function direktHolen(i) {
    var u = DIREKT[i]; if (!u) return Promise.reject(new Error("keine Quelle"));
    if (u === "opensky") u = "https://opensky-network.org/api/states/all?lamin=" + (ORT.lat - 0.4) + "&lamax=" + (ORT.lat + 0.4) + "&lomin=" + (ORT.lon - 0.65) + "&lomax=" + (ORT.lon + 0.65);
    var ctl = window.AbortController ? new AbortController() : null, tt = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    return fetch(u, { cache: "no-store", signal: ctl ? ctl.signal : undefined }).then(function (r) { clearTimeout(tt); if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { direkt = i; quelle = new URL(u).host; return DIREKT[i] === "opensky" ? ausOpenSky(d) : ausV2(d); })
      .catch(function () { clearTimeout(tt); return direktHolen(i + 1); });
  }
  var strecken = {}, streckeLaeuft = {};
  function streckenNachladen() {   // Ziel und Airline für die sichtbaren Flieger (nur wenn der Server sie nicht schon liefert)
    flieger.filter(function (f) { return f.cs && !f.route && !(f.cs in strecken) && !streckeLaeuft[f.cs]; }).slice(0, 3).forEach(function (f) {
      streckeLaeuft[f.cs] = 1;
      fetch("https://api.adsbdb.com/v0/callsign/" + encodeURIComponent(f.cs)).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        var x = d && d.response && d.response.flightroute; strecken[f.cs] = x ? { airline: x.airline ? x.airline.name : "", von: x.origin ? x.origin.municipality || x.origin.name : "", nach: x.destination ? x.destination.municipality || x.destination.name : "" } : null;
        flieger.forEach(function (g) { if (g.cs === f.cs) g.route = strecken[f.cs]; }); liste(); }).catch(function () { strecken[f.cs] = null; });
    });
  }
  function holen() {
    if (typeof VORSCHAU !== "undefined" && VORSCHAU) return Promise.resolve();
    var ueberServer = direkt < 0 ? fetch(URLH, { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { quelle = d.quelle || ""; return d.ac || []; }) : Promise.reject(0);
    return ueberServer.catch(function () { return direktHolen(direkt > -1 ? direkt : 0); }).then(function (ac) {
      fehler = 0; stand = Date.now();
      flieger = ac.map(function (f) { f.l = lage(f.lat, f.lon, f.alt); f.t0 = Date.now(); return f; }).filter(function (f) { return f.l.km <= MAXKM + 5; });
      liste(); kartePflegen(); pruefeAnsage(); streckenNachladen(); countdown();
    }).catch(function () { fehler++; direkt = -1; liste(); });
  }
  // zwischen zwei Abrufen weiterfliegen lassen, damit die Flieger sich ruhig bewegen
  function jetztPos(f) {
    var s = (Date.now() - f.t0) / 1000; if (f.kmh == null || f.track == null || s > 40) return f;
    var d = f.kmh / 3600 * s, br = f.track * RAD, lat = f.lat + d / 111.2 * Math.cos(br), lon = f.lon + d / (111.2 * Math.cos(f.lat * RAD)) * Math.sin(br);
    return { lat: lat, lon: lon, l: lage(lat, lon, f.alt) };
  }

  /* ---------- Live-Karte: echte Karte, darauf die Flugzeuge ---------- */
  var lk = null, lkMarker = {}, lkIss = null;
  function punktAus(az, km) { var br = az * RAD, d = km / 6371, la = ORT.lat * RAD, lo = ORT.lon * RAD;
    var la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(br)), lo2 = lo + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
    return [la2 / RAD, lo2 / RAD]; }
  function karteBauen() {
    if (lk || typeof L === "undefined") { if (lk) lk.invalidateSize(); return; }
    lk = L.map("hiKarteLive", { center: punktAus(FENSTER, 9), zoom: 10, minZoom: 7, maxZoom: 15, zoomControl: false, zoomSnap: 0.5, tap: false, boxZoom: false, keyboard: false,
      maxBounds: [[52.6, 8.4], [54.4, 12.2]], maxBoundsViscosity: 1 });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap-Mitwirkende" }).addTo(lk);
    // was man vom Fenster und Balkon aus sieht: heller Fächer
    var fl = [[ORT.lat, ORT.lon]]; for (var w = 0; w <= 195; w += 5) fl.push(punktAus((SEKTOR[0] + w) % 360, 30)); fl.push([ORT.lat, ORT.lon]);
    L.polygon(fl, { color: "#e9a93b", weight: 2, fillColor: "#ffd678", fillOpacity: .18, interactive: false }).addTo(lk);
    L.marker(punktAus(FENSTER, 27), { interactive: false, icon: L.divIcon({ className: "", html: '<div class="hifblick">Fensterblick</div>', iconSize: [110, 20], iconAnchor: [55, 10] }) }).addTo(lk);
    L.marker([ORT.lat, ORT.lon], { interactive: false, zIndexOffset: 500, icon: L.divIcon({ className: "kaort",
      html: '<svg viewBox="-24 -24 48 48"><path d="M-17 13v-17l17-14 17 14v17z" fill="#fff8e8" stroke="#3b2314" stroke-width="3" stroke-linejoin="round"/><rect x="-5" y="2" width="10" height="11" fill="#b2462a" stroke="#3b2314" stroke-width="2"/></svg><div class="kaname">Du</div>', iconSize: [48, 48], iconAnchor: [24, 24] }) }).addTo(lk);
    L.marker([53.6304, 9.9882], { interactive: false, icon: L.divIcon({ className: "", html: '<div class="hifenster" style="background:#fff;color:#1d4f91">Flughafen</div>', iconSize: [110, 30], iconAnchor: [55, 15] }) }).addTo(lk);
    kartePflegen();
  }
  function fliegerSvg(f, s) { return '<svg viewBox="-20 -20 40 40" style="transform:rotate(' + Math.round(f.track || 0) + 'deg)"><path d="M0-18L3-6 17 3v4L3 3 2 12l5 4v3l-7-2-7 2v-3l5-4-1-9-14 4v-4L-3-6z" fill="' + (s ? "#ff9f1c" : "#4f86c6") + '" stroke="#0b1d2b" stroke-width="1.8" stroke-linejoin="round"/></svg>'; }
  function kartePflegen() {
    if (!lk) return; var da = {};
    flieger.forEach(function (f) {
      var p = jetztPos(f), s = sichtbar({ alt: f.alt, l: p.l }), w = f.hex === gewaehlt, gr = s || w ? 46 : 32, k = (s ? "s" : "n") + (w ? "w" : "") + Math.round((f.track || 0) / 5), m = lkMarker[f.hex];
      da[f.hex] = 1;
      var html = (w ? '<div class="hiwahl"></div>' : "") + fliegerSvg(f, s) + (s || w ? '<div class="hifname">' + esc(airlineVon(f) || f.cs || "") + "</div>" : "");
      if (!m) { m = L.marker([p.lat, p.lon], { zIndexOffset: w ? 900 : s ? 300 : 0, icon: L.divIcon({ className: "hiflieger", html: html, iconSize: [gr, gr], iconAnchor: [gr / 2, gr / 2] }) });
        m.on("click", function () { var g = flieger.filter(function (x) { return x.hex === f.hex; })[0]; if (g) zeigeFlug(g, false); }); m.addTo(lk); m._k = k; lkMarker[f.hex] = m; }
      else { m.setLatLng([p.lat, p.lon]); if (m._k !== k) { m.setIcon(L.divIcon({ className: "hiflieger", html: html, iconSize: [gr, gr], iconAnchor: [gr / 2, gr / 2] })); m.setZIndexOffset(w ? 900 : s ? 300 : 0); m._k = k; } }
    });
    Object.keys(lkMarker).forEach(function (h) { if (!da[h]) { lk.removeLayer(lkMarker[h]); delete lkMarker[h]; } });
  }
  setInterval(function () { if (cur === "himmel" && lk) kartePflegen(); }, 1000);
  ACT.hiZoom = function (d) { if (lk) lk.setZoom(lk.getZoom() + (+d)); };

  /* ---------- Liste unter dem Radar ---------- */
  function zeile(f) {
    var a = airlineVon(f), ty = typVon(f), z = zielText(f);
    return '<div class="hizeile" data-act="hiFlug" data-a="' + f.hex + '"><div class="hiflug">' + FLUG_SVG + "</div><div><b>" + esc(a || "Flugzeug " + (f.cs || "")) + "</b>" +
      (z ? "<small>" + esc(z) + "</small>" : "") + "<small>" + esc(richtungText(f.l.az, f.l.el)) + " · " + Math.round(f.l.km) + " km entfernt · " + hoehe(f.alt) + "</small>" + (ty ? '<small class="hityp">' + esc(ty) + "</small>" : "") + "</div></div>";
  }
  function hoehe(m) { return m == null ? "" : m < 1000 ? m + " m hoch" : (m / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " km hoch"; }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function liste() {
    var st = document.getElementById("hiStat"), el = document.getElementById("hiListe");
    if (!stand && fehler) { st.textContent = "Die Flugdaten kommen gerade nicht an. Es wird weiter versucht (Internet prüfen)."; el.innerHTML = '<div class="hileer">Gerade keine Daten.</div>'; return; }
    if (!stand) return;
    var s = flieger.filter(sichtbar).sort(function (a, b) { return a.l.schraeg - b.l.schraeg; });
    st.textContent = flieger.length + (flieger.length === 1 ? " Flugzeug" : " Flugzeuge") + " in der Nähe, " + (s.length ? s.length + " vom Fenster zu sehen" : "gerade keins vor dem Fenster") + (fehler ? " (Daten etwas älter)" : "");
    el.innerHTML = s.length ? s.slice(0, innerWidth > innerHeight ? 6 : 4).map(zeile).join("") : '<div class="hileer">Gerade fliegt keins vor deinem Fenster vorbei. Die Liste füllt sich von selbst.</div>';
  }

  /* ---------- Countdown: wann kommt das nächste Flugzeug am Fenster vorbei? ----------
     Jeder Flieger wird auf seinem Kurs bis 15 Minuten weitergerechnet (Geschwindigkeit, Richtung, Steigen/Sinken). */
  var HORIZONT = 30 * 60;
  function vorbei(f) { return sichtbar(f) && f.l.schraeg <= 25; }   // für den Countdown etwas großzügiger als die Ansage
  function prognose() {
    var best = null, jetzt = Date.now();
    flieger.forEach(function (f) {
      if (f.kmh == null || f.track == null || f.alt == null || f.kmh < 80) return;
      var s0 = (jetzt - f.t0) / 1000, br = f.track * RAD, v = f.kmh / 3600, steig = (f.steig || 0) * 0.3048 / 60;
      for (var t = 0; t <= HORIZONT; t += 15) {
        var d = v * (s0 + t), lat = f.lat + d / 111.2 * Math.cos(br), lon = f.lon + d / (111.2 * Math.cos(f.lat * RAD)) * Math.sin(br), alt = Math.max(0, f.alt + steig * (s0 + t));
        if (vorbei({ alt: alt, l: lage(lat, lon, alt) })) { if (!best || t < best.t) best = { t: t, f: f }; return; }
      }
    });
    return best;
  }
  var RING = 2 * Math.PI * 34;
  function countdown() {
    var el = document.getElementById("hiCount"); if (!el || cur !== "himmel") return;
    if (!stand) { el.style.display = "none"; return; } el.style.display = "";
    var p = prognose(), min = p ? Math.ceil(p.t / 60) : null, anteil = p ? 1 - p.t / HORIZONT : 0;
    var zahl = !p ? "–" : p.t < 30 ? "!" : String(min);
    var svg = '<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="34" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="9"/>' +
      '<circle cx="42" cy="42" r="34" fill="none" stroke="#ff9f1c" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (RING * anteil).toFixed(1) + " " + RING.toFixed(1) + '" transform="rotate(-90 42 42)"/>' +
      '<text x="42" y="' + (p && p.t >= 30 ? 44 : 52) + '" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="900" font-size="' + (p && p.t >= 30 ? 30 : 34) + '" fill="#fff">' + zahl + "</text>" +
      (p && p.t >= 30 ? '<text x="42" y="62" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="700" font-size="12" fill="#fff">Min.</text>' : "") + "</svg>";
    var txt;
    if (!p) txt = "<b>Gerade keins auf dem Weg zum Fenster</b>";
    else { var n = airlineVon(p.f), z = zielText(p.f);
      txt = (p.t < 30 ? "<b>Jetzt! Schau aus dem Fenster</b>" : "<b>Nächstes am Fenster: in ca. " + min + " Min.</b>") +
        "<small>" + esc((n || "Ein Flugzeug") + (z ? ", " + z : "")) + "</small>"; }
    el.className = "hicount" + (p && p.t < 30 ? " jetzt" : "");
    el.innerHTML = svg + "<div>" + txt + "</div>";
  }
  setInterval(countdown, 1000);

  /* ---------- Große Karte: „Gerade über dir!“ ---------- */
  var kartenFlug = null, kartenTimer = 0;
  var gewaehlt = "";
  function zeigeFlug(f, ansage) {
    kartenFlug = f; clearTimeout(kartenTimer); gewaehlt = f.hex;
    // auf der Karte: hinschwenken und das Flugzeug blinken lassen; die Infos kommen unten, damit die Karte sichtbar bleibt
    var unten = !ansage && cur === "himmel";
    karte.classList.toggle("unten", unten);
    if (cur === "himmel" && lk) { var pp = jetztPos(f); if (unten) window.scrollTo({ top: 0, behavior: "smooth" }); lk.panTo([pp.lat, pp.lon], { animate: true, duration: 0.8 }); kartePflegen(); }
    var a = airlineVon(f), ty = typVon(f), z = zielText(f), p = jetztPos(f);
    // kompakt nebeneinander: Bild links, Infos rechts, Knöpfe in einer Reihe – passt ohne Scrollen
    karte.innerHTML = '<div class="hikbox hikquer">' + (ansage ? '<div class="hiktop">Gerade über dir!</div>' : "") +
      '<div class="hikbild" id="hiFotoBox">' + (window.retroBild ? '<div class="hiohne">' + retroBild("plane") + "</div>" : "") + "</div>" +
      '<div class="hikinfo"><div class="hiname">' + esc(a || "Ein Flugzeug") + "</div>" + (z ? '<div class="hidet">' + esc(z.charAt(0).toUpperCase() + z.slice(1)) + "</div>" : "") +
      '<div class="hidet klein">' + esc([ty, hoehe(f.alt), f.kmh ? f.kmh + " km/h" : ""].filter(Boolean).join(" · ")) + "</div>" +
      '<div class="hiricht">Schau ' + esc(richtungText(p.l.az, p.l.el)) + "</div></div>" +
      '<div class="hikknoepfe">' + (schonGesammelt(f) ? '<div class="hidet"><b>Heute schon gesammelt</b></div>' : '<div class="big green" data-act="hiGesehen">Gesehen! Sammeln</div>') +
      '<div class="big" data-act="hiZu" style="background:#7a6a5a">Schließen</div></div></div>';
    karte.classList.add("on");
    fetch(URLH + "?foto=" + encodeURIComponent(f.hex)).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.src || kartenFlug !== f) return; var b = document.getElementById("hiFotoBox"); if (!b) return;
      b.innerHTML = '<img class="hifoto" alt="" src="' + esc(d.src) + '"><div class="hivon">Foto: ' + esc(d.von || "planespotters.net") + "</div>"; }).catch(function () {});
    kartenTimer = setTimeout(function () { if (kartenFlug === f) zu(); }, ansage ? 8000 : 300000);   // Meldung „Gerade über dir“: nur 8 Sekunden
    if (ansage) karte.addEventListener("touchstart", function halt() { karte.removeEventListener("touchstart", halt); if (kartenFlug === f) { clearTimeout(kartenTimer); kartenTimer = setTimeout(function () { if (kartenFlug === f) zu(); }, 60000); } }, { passive: true });   // angetippt: bleibt eine Minute zum Lesen/Sammeln
  }
  function zu() { karte.classList.remove("on"); kartenFlug = null; gewaehlt = ""; kartePflegen(); }
  ACT.hiZu = zu;
  // irgendwo anders hintippen: Fenster verschwindet (ein anderes Flugzeug öffnet danach gleich sein eigenes)
  document.addEventListener("pointerdown", function (e) { if (karte.classList.contains("on") && !e.target.closest(".hikbox")) zu(); }, true);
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
    var msg = sammeln({ art: "flug", hex: f.hex, cs: f.cs, airline: airlineVon(f), typ: typVon(f), nach: f.route ? deStadt(f.route.nach) : "", von: f.route ? deStadt(f.route.von) : "", t: Date.now() });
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
  function darfMelden(sehrNah) {
    if (typeof VORSCHAU !== "undefined" && VORSCHAU) return false;
    var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {}
    if (a.himmelAnsage === false || (a.aus || []).indexOf("himmel") > -1) return false;
    var h = new Date().getHours(); if (h < 8 || h >= 20) return false;
    if (document.hidden || karte.classList.contains("on")) return false;
    if (["watch", "tvwatch", "lvplay", "ki", "kbs", "chat"].indexOf(cur) > -1 || (window.kiLaeuft && kiLaeuft())) return false;
    var nachts = document.getElementById("nachtruhe"); if (nachts && nachts.classList.contains("on")) return false;
    // seltener: höchstens alle 40 Minuten, höchstens 5 am Tag – bei schlechter Sicht nur alle 2 Stunden
    var jetzt = Date.now(), tag = new Date().toDateString(), z = { t: "", n: 0, l: 0 }; try { z = JSON.parse(localStorage.getItem("flugAnsagen") || "{}"); } catch (e) {}
    if (z.t !== tag) z = { t: tag, n: 0, l: z.l || 0 };
    // alle 15 Minuten, höchstens 15 am Tag; fliegt einer GANZ nah drüber, schon nach 5 Minuten wieder – bei schlechter Sicht nur stündlich
    // nur bei klarem Himmel, und selten: höchstens alle 90 Minuten (ganz nah: 45), höchstens 4 am Tag
    if (sicht().chance !== "gut") return false;
    var abstand = sehrNah ? 45 : 90;
    if (z.n >= 4 || jetzt - (z.l || 0) < abstand * 60000) return false;
    return true;
  }
  function gong() { try { var c = window.kiAudio ? kiAudio() : null; if (!c) return; [660, 880].forEach(function (fq, i) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = fq; o.connect(g); g.connect(c.destination);
    var t0 = c.currentTime + i * 0.28; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.25, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9); o.start(t0); o.stop(t0 + 1); }); } catch (e) {} }
  /* Wetter: Bei Wolken, Dunst, Nebel, Regen oder Schnee sieht man Flugzeuge kaum – das wird ehrlich dazugesagt */
  var wetter = null, wetterZeit = 0;
  function wetterHolen() { if (Date.now() - wetterZeit < 20 * 60000) return; wetterZeit = Date.now();
    fetch("https://api.open-meteo.com/v1/forecast?latitude=" + ORT.lat + "&longitude=" + ORT.lon + "&current=cloud_cover,cloud_cover_low,visibility,weather_code").then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.current) wetter = d.current; }).catch(function () { wetterZeit = 0; }); }
  function sicht() {   // { chance: "gut" | "mäßig" | "schlecht", grund }
    if (!wetter) return { chance: "unbekannt", grund: "" };
    var w = wetter.weather_code, wo = wetter.cloud_cover, wl = wetter.cloud_cover_low, v = wetter.visibility;
    if ((w >= 45 && w <= 48) || (v != null && v < 3000)) return { chance: "schlecht", grund: "es ist neblig und diesig" };
    if (w >= 51) return { chance: "schlecht", grund: w >= 71 && w <= 77 ? "es schneit" : "es regnet" };
    if (wo >= 85 || wl >= 70) return { chance: "schlecht", grund: "der Himmel ist dicht bewölkt" };
    if (wo >= 55 || (v != null && v < 10000)) return { chance: "mäßig", grund: v != null && v < 10000 ? "es ist etwas diesig" : "es ist ziemlich bewölkt" };
    return { chance: "gut", grund: "" };
  }
  window.himmelSicht = sicht; wetterHolen(); setInterval(wetterHolen, 10 * 60000);
  function pruefeAnsage() {
    var kand = flieger.filter(function (f) { return nah(f) && !gemeldet[f.hex] && (f.alt || 0) > 150; }).sort(function (a, b) { return a.l.schraeg - b.l.schraeg; })[0];
    if (!kand || !darfMelden(kand.l.schraeg <= 6 && kand.l.el >= 35) || (window.ruheJetzt && ruheJetzt())) return;
    gemeldet[kand.hex] = Date.now(); ansagen.push(Date.now());
    try { var zz = JSON.parse(localStorage.getItem("flugAnsagen") || "{}"), tg = new Date().toDateString(); if (zz.t !== tg) zz = { t: tg, n: 0 }; zz.n++; zz.l = Date.now(); localStorage.setItem("flugAnsagen", JSON.stringify(zz)); } catch (e) {}
    kand.angesagt = true; zeigeFlug(kand, true); gong();   // Karte legt sich über jede Seite, ohne die Seite zu wechseln
    var a = airlineVon(kand), z = zielText(kand), ty = typVon(kand), r0 = kand.route || {}, si = sicht(), wo = richtungText(kand.l.az, kand.l.el);
    // Jedes Mal anders: ein anderer Einstieg und ein anderes Thema, über das die KI ein, zwei Sätze erzählt
    var EIN = ["Gerade fliegt " + (a ? "ein Flugzeug von " + a : "ein Flugzeug") + " vorbei", "Da oben ist wieder einer unterwegs" + (a ? " – " + a : ""), "Da brummt gerade " + (a ? "ein Flieger von " + a : "ein Flieger") + " über uns", (a ? a : "Ein Flugzeug") + " zieht gerade über Reinbek", "Da oben kommt " + (ty ? "ein " + ty : "ein Flugzeug")];
    var THEMEN = [
      r0.nach ? "etwas Schönes oder Überraschendes über das Ziel " + deStadt(r0.nach) + " (Sehenswürdigkeit, Essen, Klima, eine kleine Geschichte)" : "",
      r0.von ? "etwas über den Startort " + deStadt(r0.von) + " und wie lange der Flug von dort ungefähr dauert" : "",
      ty ? "etwas über den Flugzeugtyp " + ty + ": wo er gebaut wird (viele Airbusse entstehen ganz in der Nähe in Hamburg-Finkenwerder!), wie viele Menschen hineinpassen, wie lang er ist – in Bildern aus ihrem Alltag" : "",
      a ? "eine kleine Geschichte oder Anekdote über die Fluggesellschaft " + a : "",
      kand.alt ? "wie hoch das Flugzeug gerade ist (" + hoehe(kand.alt) + ") – mit einem Vergleich, den man sich vorstellen kann (z. B. wie viele Michel-Türme übereinander)" : "",
      kand.kmh ? "wie schnell es ist (etwa " + Math.round(kand.kmh / 10) * 10 + " km/h) – verglichen mit einem Auto oder einem Zug" : "",
      "wie das Fliegen früher war, als sie jung war, und frag sie, ob sie selbst schon einmal geflogen ist und wohin"
    ].filter(Boolean);
    var thema = THEMEN[Math.floor(Math.random() * THEMEN.length)], einst = EIN[Math.floor(Math.random() * EIN.length)];
    var satz = einst + (z ? ", " + z.replace(/^fliegt /, "unterwegs ") : "") + ". Schau " + wo + "!";
    if (si.chance === "schlecht") satz += " Allerdings " + si.grund + " – sehen wirst du ihn wohl kaum, vielleicht hörst du ihn."; else if (si.chance === "mäßig") satz += " Weil " + si.grund + ", ist er vielleicht schwer zu entdecken.";
    var auftrag = "(Flugzeug-Ansage" + (kand.l.schraeg <= 6 ? ", diesmal GANZ NAH – das darf man ruhig mit Begeisterung sagen" : "") + ". Fakten: " + [a && "Fluggesellschaft " + a, ty && "Typ " + ty, r0.von && "von " + deStadt(r0.von), r0.nach && "nach " + deStadt(r0.nach), kand.alt && hoehe(kand.alt), "zu sehen: " + wo].filter(Boolean).join(", ") +
      (si.chance !== "gut" && si.grund ? ". Sicht: " + si.grund + " – sag ehrlich, dass man ihn wohl eher hört als sieht" : "") +
      ". Sag in EINEM kurzen Satz, wo sie hinschauen soll, mit eigenen Worten und nicht wie sonst. Dann erzähl in ein, zwei Sätzen " + thema + ". Keine Zahlenkolonnen, kein Vortrag, locker und mit Witz. Dann Schluss – frag höchstens kurz, ob sie ihn entdeckt hat.)";
    setTimeout(function () { if (kartenFlug === kand) { if (window.kiMessung) kiMessung("flugzeug"); if (window.verlauf) verlauf("flug", satz);
      var ok = false; try { ok = window.kiErzaehle && kiErzaehle(auftrag); } catch (e) {}
      if (!ok) { if (window.kiAnsage) kiAnsage(satz); else if (window.kiVorlesen) kiVorlesen(satz); } } }, 1300);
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
    el.innerHTML = "<b>Raumstation ISS: " + tagWort(p.start) + " um " + uhr(p.start) + " Uhr</b><br>Ein heller Punkt, der ohne zu blinken in etwa " + Math.max(1, Math.round((p.ende - p.start) / 60000)) +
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
    setTimeout(function () { (window.kiAnsage || window.kiVorlesen || function () {})("Gleich fliegt die Raumstation ISS vorbei, um " + uhr(p.start) + " Uhr. Schau nach " + himmelsRichtung(p.azStart) + ". Sie sieht aus wie ein heller Stern, der langsam über den Himmel zieht."); }, 1300);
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
    if (id === "himmel") { letzter = Date.now(); setTimeout(karteBauen, 60); holen(); issText(); }
    if (id !== "himmel" && id !== "himmelAlbum" && karte.classList.contains("on") && kartenFlug && String(kartenFlug.hex).indexOf("iss") !== 0 && !kartenFlug.angesagt) zu();
  };

  /* ---------- für die KI ---------- */
  window.himmelJetzt = function () {
    var s = flieger.filter(sichtbar).sort(function (a, b) { return a.l.schraeg - b.l.schraeg; }).slice(0, 6).map(function (f) {
      return [airlineVon(f) || "Flugzeug", zielText(f), typVon(f), richtungText(f.l.az, f.l.el), Math.round(f.l.km) + " km entfernt", hoehe(f.alt)].filter(Boolean).join(", "); });
    var p = issPaesse.filter(function (x) { return x.maxEl >= 20; })[0], l = album();
    return { flugzeuge_in_der_naehe: flieger.length, vom_fenster_zu_sehen: s, iss_naechste_gelegenheit: p ? tagWort(p.start) + " um " + uhr(p.start) + " Uhr, von " + himmelsRichtung(p.azStart) + " nach " + himmelsRichtung(p.azEnde) : "in den nächsten Tagen keine",
      sammlung: l.length + " gesammelt", daten_aktuell: !!stand && Date.now() - stand < 120000,
      sicht_vom_fenster: (function () { var si = sicht(); return si.chance === "unbekannt" ? "Wetter unbekannt" : "Chance, Flugzeuge wirklich zu sehen: " + si.chance + (si.grund ? " (" + si.grund + ") – das ehrlich dazusagen" : ""); })() };
  };
  window.himmelHolen = holen;
  window.himmelTest = { issAn: function (d) { return issAn(d); }, sonnenHoehe: sonnenHoehe, lage: lage, sichtbar: sichtbar, nah: nah, richtungText: richtungText, pruefe: pruefeAnsage, zeigeFlug: zeigeFlug, issBerechnen: issBerechnen, setIss: function (tle) { var z = tle.split("\n"); issRec = satellite.twoline2satrec(z[1], z[2]); issBerechnen(); return issPaesse; } };
})();
