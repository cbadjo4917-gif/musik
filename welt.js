/* ---------- Die Welt erkunden ----------
   Auf der Karte: die bekannten Sehenswürdigkeiten plus alle UNESCO-Welterbestätten (Kultur und Natur, aus Wikidata).
   Jeder geöffnete oder angeflogene Ort gilt als „entdeckt“: gesammelt werden Orte, Länder und Kontinente.
   Die KI kann als Reiseführerin von Ort zu Ort fliegen, heranzoomen und erzählen. */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function flagge(iso) { return iso && iso.length === 2 ? String.fromCodePoint.apply(null, iso.toUpperCase().split("").map(function (c) { return 127397 + c.charCodeAt(0); })) : ""; }

  /* Länder der bekannten Sehenswürdigkeiten (die UNESCO-Liste bringt ihre Länder mit) */
  var ZLAND = { "Schloss Reinbek": "DE", "Bergedorfer Schloss": "DE", "Elbphilharmonie": "DE", "Michel": "DE", "Hamburger Rathaus": "DE", "Speicherstadt": "DE", "Landungsbrücken": "DE", "Hagenbecks Tierpark": "DE",
    "Brandenburger Tor": "DE", "Kölner Dom": "DE", "Schloss Neuschwanstein": "DE", "Zugspitze": "DE", "Frauenkirche Dresden": "DE", "Holstentor Lübeck": "DE", "Kreidefelsen Rügen": "DE", "Sylt": "DE",
    "Heidelberger Schloss": "DE", "Loreley": "DE", "Eiffelturm": "FR", "Mont-Saint-Michel": "FR", "Big Ben": "GB", "Tower Bridge": "GB", "Stonehenge": "GB", "Kolosseum": "IT", "Petersdom": "VA",
    "Schiefer Turm von Pisa": "IT", "Markusplatz Venedig": "IT", "Akropolis": "GR", "Sagrada Família": "ES", "Alhambra": "ES", "Wiener Riesenrad": "AT", "Schloss Schönbrunn": "AT", "Prager Burg": "CZ",
    "Matterhorn": "CH", "Atomium": "BE", "Kleine Meerjungfrau": "DK", "Nordkap": "NO", "Rijksmuseum Amsterdam": "NL", "Freiheitsstatue": "US", "Empire State Building": "US", "Niagarafälle": "CA",
    "Golden Gate Bridge": "US", "Grand Canyon": "US", "Hollywood": "US", "Christus-Statue Rio": "BR", "Machu Picchu": "PE", "Osterinsel": "CL", "Pyramiden von Gizeh": "EG", "Petra": "JO", "Jerusalem": "IL",
    "Burj Khalifa": "AE", "Taj Mahal": "IN", "Mount Everest": "NP", "Chinesische Mauer": "CN", "Angkor Wat": "KH", "Fuji": "JP", "Opernhaus Sydney": "AU", "Uluru": "AU", "Kilimandscharo": "TZ",
    "Victoriafälle": "ZM", "Tafelberg Kapstadt": "ZA" };
  var LANDNAME = { DE: "Deutschland", FR: "Frankreich", GB: "Großbritannien", IT: "Italien", VA: "Vatikanstadt", GR: "Griechenland", ES: "Spanien", AT: "Österreich", CZ: "Tschechien", CH: "Schweiz",
    BE: "Belgien", DK: "Dänemark", NO: "Norwegen", NL: "Niederlande", US: "USA", CA: "Kanada", BR: "Brasilien", PE: "Peru", CL: "Chile", EG: "Ägypten", JO: "Jordanien", IL: "Israel",
    AE: "Vereinigte Arabische Emirate", IN: "Indien", NP: "Nepal", CN: "China", KH: "Kambodscha", JP: "Japan", AU: "Australien", TZ: "Tansania", ZM: "Sambia", ZA: "Südafrika" };
  var KONT = {
    "Europa": "AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA VA XK",
    "Asien": "AE AF AM AZ BD BH BN BT CN GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MV MY NP OM PH PK PS QA SA SG SY TH TJ TM TR TL TW UZ VN YE",
    "Afrika": "AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RW SC SD SL SN SO SS ST SZ TD TG TN TZ UG ZA ZM ZW",
    "Nordamerika": "AG BB BS BZ CA CR CU DM DO GD GT HN HT JM KN LC MX NI PA SV TT US VC",
    "Südamerika": "AR BO BR CL CO EC GY PE PY SR UY VE",
    "Ozeanien": "AU FJ FM KI MH NR NZ PG PW SB TO TV VU WS" };
  var KONT_VON = {}; Object.keys(KONT).forEach(function (k) { KONT[k].split(" ").forEach(function (i) { KONT_VON[i] = k; }); });

  /* Alle Orte in einer Liste: { id, name, lat, lon, iso, land, wiki, natur, bild, top } */
  var ORTE = [], NACH_ID = {}, unescoGeladen = false, landName = {}, zieleDa = false;
  function zieleUebernehmen() {
    if (zieleDa || !window.karteZieleDaten) return; zieleDa = true;
    (window.karteZieleDaten || []).forEach(function (z, i) {
      var iso = ZLAND[z[0]] || "", o = { id: "z" + i, name: z[0], lat: z[1], lon: z[2], iso: iso, land: LANDNAME[iso] || "", wiki: z[4], natur: 0, bild: z[3], top: true, satz: z[5] };
      ORTE.push(o); NACH_ID[o.id] = o; if (iso) landName[iso] = o.land;
    });
  }
  function unescoLaden() {
    zieleUebernehmen();
    if (unescoGeladen) return unescoGeladen.then ? unescoGeladen : Promise.resolve();
    return unescoGeladen = fetch("welt-orte.json?v=1").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (l) {
      l.forEach(function (x) {
        // schon als bekannte Sehenswürdigkeit drin? dann nicht doppelt
        var doppelt = ORTE.some(function (o) { return o.top && Math.abs(o.lat - x[2]) < 0.02 && Math.abs(o.lon - x[3]) < 0.02; });
        if (doppelt) return;
        var o = { id: "w" + x[0], name: x[1], lat: x[2], lon: x[3], iso: x[4], land: x[5], wiki: x[6], natur: x[7], bild: x[7] ? "🏞" : "🏛", top: false };
        ORTE.push(o); NACH_ID[o.id] = o; if (o.iso && o.land) landName[o.iso] = o.land;
      });
      zeichnen();
    }).catch(function () { unescoGeladen = false; });
  }

  /* ---------- Entdeckt / gesammelt ---------- */
  function entdeckt() { try { return JSON.parse(localStorage.getItem("weltEntdeckt") || "{}"); } catch (e) { return {}; } }
  function stats() {
    var e = entdeckt(), ids = Object.keys(e), laender = {}, kont = {};
    ids.forEach(function (id) { var iso = e[id].iso; if (iso) { laender[iso] = (laender[iso] || 0) + 1; if (KONT_VON[iso]) kont[KONT_VON[iso]] = 1; } });
    return { orte: ids.length, laender: laender, anzLaender: Object.keys(laender).length, kontinente: Object.keys(kont) };
  }
  // merkt sich den Ort; gibt einen kleinen Hinweis zurück, wenn er neu ist (für die Karte)
  var zuletztNeu = { id: "", html: "", t: 0 };
  window.weltMerke = function (id) {
    var o = NACH_ID[id]; if (!o) return "";
    var e = entdeckt(); if (e[id]) return zuletztNeu.id === id && Date.now() - zuletztNeu.t < 20000 ? zuletztNeu.html : "";
    var vorher = stats(), neuesLand = o.iso && !vorher.laender[o.iso], neuerKont = o.iso && KONT_VON[o.iso] && vorher.kontinente.indexOf(KONT_VON[o.iso]) < 0;
    e[id] = { t: Date.now(), iso: o.iso, n: o.name }; try { localStorage.setItem("weltEntdeckt", JSON.stringify(e)); } catch (x) {}
    var s = stats(), satz = neuerKont ? "Neuer Kontinent: " + KONT_VON[o.iso] + "!" : neuesLand ? "Neues Land: " + flagge(o.iso) + " " + o.land + " – das " + s.anzLaender + ". Land!" : "Neu entdeckt! Ort Nummer " + s.orte + ".";
    try { fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ an: "_welt", text: JSON.stringify({ g: typeof geraetId !== "undefined" ? geraetId : "", orte: s.orte, laender: s.anzLaender, kont: s.kontinente.length, neu: { n: o.name, l: o.land } }) }) }).catch(function () {}); } catch (x) {}
    knopfZahl(); setTimeout(zeichnen, 50);
    zuletztNeu = { id: id, html: '<div class="kzneu">' + esc(satz) + "</div>", t: Date.now() };
    return zuletztNeu.html;
  };
  window.weltLandZeile = function (id) { var o = NACH_ID[id]; return o && o.land ? '<div class="kzland">' + flagge(o.iso) + " " + esc(o.land) + (KONT_VON[o.iso] ? " · " + KONT_VON[o.iso] : "") + "</div>" : ""; };
  function knopfZahl() { var b = $("weltAlbumBtn"), s = stats(); if (b) b.textContent = s.orte ? "Entdeckt: " + s.orte + " Orte" : "Meine Entdeckungen"; }

  /* ---------- Karte: UNESCO-Orte nur im sichtbaren Ausschnitt (sonst wird das iPad langsam) ---------- */
  var karte = null, marker = {}, MAXM = 140;
  window.weltNachBau = function (k) { karte = k; zieleUebernehmen(); unescoLaden(); k.on("moveend zoomend", zeichnen); knopfZahl(); };
  function zeichnen() {
    if (!karte) return; var z = karte.getZoom(), b = karte.getBounds().pad(0.15), e = entdeckt(), da = {};
    if (z >= 3.5) {
      var drin = ORTE.filter(function (o) { return !o.top && b.contains([o.lat, o.lon]); });
      if (drin.length > MAXM) { var schritt = drin.length / MAXM, aus = []; for (var i = 0; i < MAXM; i++) aus.push(drin[Math.floor(i * schritt)]);
        drin.forEach(function (o) { if (e[o.id] && aus.indexOf(o) < 0) aus.push(o); }); drin = aus; }
      drin.forEach(function (o) {
        da[o.id] = 1; var m = marker[o.id], ent = !!e[o.id], k = ent ? "e" : "n";
        var html = '<div class="wpunkt' + (ent ? " ent" : "") + '">' + o.bild + "</div>" + (z >= 7 ? '<div class="kzname">' + esc(o.name.length > 34 ? o.name.slice(0, 32) + "…" : o.name) + "</div>" : "");
        if (!m) { m = L.marker([o.lat, o.lon], { icon: L.divIcon({ className: "kaziel welt", html: html, iconSize: [40, 40], iconAnchor: [20, 20] }) });
          m.on("click", function () { ortOeffnen(o.id); }); m.addTo(karte); m._k = k + (z >= 7); marker[o.id] = m; }
        else if (m._k !== k + (z >= 7)) { m.setIcon(L.divIcon({ className: "kaziel welt", html: html, iconSize: [40, 40], iconAnchor: [20, 20] })); m._k = k + (z >= 7); }
      });
    }
    Object.keys(marker).forEach(function (id) { if (!da[id]) { karte.removeLayer(marker[id]); delete marker[id]; } });
    // goldene Ränder für die entdeckten bekannten Sehenswürdigkeiten
    (window.karteZielMarker || []).forEach(function (x, i) { var el = x[0].getElement(), p = el && el.querySelector(".kzpunkt"); if (p) p.classList.toggle("ent", !!e["z" + i]); });
  }

  /* ---------- Ort öffnen (Karte mit Foto, Land, Text) ---------- */
  var aktuell = null;
  function ortOeffnen(id) {
    var o = NACH_ID[id]; if (!o) return;
    if (o.top) { var i = +id.slice(1); if (window.karteZielOeffnen) return karteZielOeffnen(i); }
    aktuell = o; var neu = weltMerke(id), box = $("kaZiel");
    box.innerHTML = '<div class="kzbox"><div class="kzbild" id="kzBild"><span>' + o.bild + "</span></div><h2>" + esc(o.name) + "</h2>" + weltLandZeile(id) + neu +
      '<p id="kzText">' + (o.natur ? "Ein Naturwunder" : "Ein Ort") + ", den die UNESCO zum Welterbe der Menschheit erklärt hat.</p>" +
      '<div class="kzknoepfe"><div class="big" data-act="weltVorlesen" style="background:#6b3fa0">Erzählen</div><div class="big" data-act="weltHin" style="background:#1d4f91">Hinfliegen</div></div>' +
      '<div class="big" data-act="kzZu" style="background:#7a6a5a">Schließen</div></div>';
    box.classList.add("on");
    if (window.kzDiashow) kzDiashow(o.wiki, o.lat, o.lon);
    if (typeof lexExtract === "function") lexExtract(o.wiki).then(function (a) { if (aktuell !== o) return;
      if (a.bild && !window.kzDiashow) { var kb = $("kzBild"), im = document.createElement("img"); im.alt = ""; im.src = a.bild; kb.innerHTML = ""; kb.appendChild(im); }
      if (a.text) $("kzText").textContent = typeof lexKurz === "function" ? lexKurz(a.text) : a.text.slice(0, 420); }).catch(function () {});
  }
  ACT.weltHin = function () { var o = aktuell; if (!o) return; ACT.kzZu(); hinfliegen(o, 15); };
  ACT.weltVorlesen = function () {
    var o = aktuell, t = $("kzText"); if (!o || !t) return;
    var auftrag = "(Sie schaut sich auf der Weltkarte „" + o.name + "“ in " + o.land + " an. Erzähl ihr in deiner Art, lebendig und kurz, was dort besonders ist. Hintergrund: " + t.textContent + " Frag dann, ob ihr weiterreisen wollt.)";
    if (window.kiErzaehle && kiErzaehle(auftrag)) { ACT.kzZu(); return; }
    if (window.kiVorlesen) kiVorlesen(o.name + ". " + t.textContent);
  };
  function wo(o) { var w = $("kaWo"); if (!w) return; w.innerHTML = "📍 " + esc(o.name) + (o.land ? " · " + flagge(o.iso) + " " + esc(o.land) : ""); w.classList.add("on"); clearTimeout(wo.t); wo.t = setTimeout(function () { w.classList.remove("on"); }, 15000); }
  function hinfliegen(o, zoom) {
    if (cur !== "karte") show("karte");
    var los = function () { if (!karte) { setTimeout(los, 200); return; } if (window.ACT && ACT.kaArt) ACT.kaArt("foto");
      var weit = karte.distance(karte.getCenter(), [o.lat, o.lon]) / 1000, dauer = Math.min(6, 1.5 + weit / 3000);
      karte.flyTo([o.lat, o.lon], zoom || 15, { duration: dauer }); wo(o); weltMerke(o.id); };
    setTimeout(los, cur === "karte" ? 0 : 350);
  }

  /* ---------- Zufallsreise ---------- */
  ACT.weltZufall = function () {
    unescoLaden().then(function () {
      var e = entdeckt(), neu = ORTE.filter(function (o) { return !e[o.id] && o.lat > -60; }); if (!neu.length) neu = ORTE;
      var o = neu[Math.floor(Math.random() * neu.length)];
      hinfliegen(o, 14); setTimeout(function () { ortOeffnen(o.id); }, 1000 * Math.min(6, 2 + 1));
    });
  };

  /* ---------- Meine Entdeckungen ---------- */
  var sec = document.createElement("section"); sec.id = "weltAlbum"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="go" data-a="karte">← Zurück zur Karte</div><h1>Meine Entdeckungen</h1><div id="weltAlbumInhalt"></div>';
  var kar = $("karte"); kar.parentNode.insertBefore(sec, kar.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("weltAlbum");
  var css = document.createElement("style");
  css.textContent = ".wpunkt{width:34px;height:34px;border-radius:50%;background:#fff8e8;border:2px solid #3b2314;font-size:19px;line-height:31px;text-align:center;margin:3px;box-shadow:0 2px 0 #3b2314}" +
    ".wpunkt.ent{border:3px solid #e0a400;background:#fff3c4;box-shadow:0 0 0 3px rgba(224,164,0,.35)}.kaklein .wpunkt{width:26px;height:26px;font-size:14px;line-height:23px}" +
    ".kzpunkt.ent{border-color:#e0a400!important;background:#fff3c4!important;box-shadow:0 0 0 4px rgba(224,164,0,.4)!important}.kzland{font-size:20px;font-weight:700;color:#6b5a4a;margin:-2px 0 8px}.kzneu{background:#d7f5d0;border-radius:14px;padding:8px 12px;font-weight:900;font-size:20px;margin:0 0 10px}" +
    ".wzahlen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}.wzahlen div{background:#fff;border:3px solid #d9c9a8;border-radius:18px;padding:10px;text-align:center;font-size:17px;font-weight:700}" +
    "body.retro .wzahlen div,body.retro .wkont div{background:#fff8e8;border-color:#3b2314;box-shadow:0 3px 0 #3b2314}.wzahlen b{display:block;font:900 40px/1.1 Fraunces,Georgia,serif;color:#b2462a}" +
    ".wkont{display:grid;gap:8px;margin-bottom:14px}.wkont div{background:#fff;border:2px solid #e5dccb;border-radius:14px;padding:8px 12px;font-size:18px;font-weight:800}" +
    ".wbalken{height:12px;border-radius:6px;background:#eadfca;margin-top:6px;overflow:hidden}.wbalken i{display:block;height:100%;background:#e0a400}" +
    ".wlaender{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.wlaender span{background:#fff;border:2px solid #e5dccb;border-radius:99px;padding:6px 12px;font-size:18px;font-weight:700}";
  document.head.appendChild(css);
  ACT.weltAlbum = function () {
    unescoLaden().then(function () {
      var s = stats(), e = entdeckt(), h = "";
      h += '<div class="wzahlen"><div><b>' + s.orte + "</b>Orte</div><div><b>" + s.anzLaender + "</b>Länder</div><div><b>" + s.kontinente.length + "</b>von 6 Kontinenten</div></div>";
      if (!s.orte) h += '<div class="hileer">Noch nichts entdeckt. Tippe auf der Karte auf einen Ort oder auf „Überrasch mich!“.</div>';
      // je Kontinent: wie viele der Länder mit Sehenswürdigkeiten schon erkundet sind
      var landMitOrt = {}; ORTE.forEach(function (o) { if (o.iso) landMitOrt[o.iso] = 1; });
      h += '<h2 class="hih2">Kontinente</h2><div class="wkont">';
      Object.keys(KONT).forEach(function (k) { var alle = Object.keys(landMitOrt).filter(function (i) { return KONT_VON[i] === k; }), mein = alle.filter(function (i) { return s.laender[i]; });
        h += "<div>" + k + ": " + mein.length + " von " + alle.length + ' Ländern<div class="wbalken"><i style="width:' + (alle.length ? Math.round(mein.length / alle.length * 100) : 0) + '%"></i></div></div>'; });
      h += "</div>";
      if (s.anzLaender) { h += '<h2 class="hih2">Meine Länder</h2><div class="wlaender">' + Object.keys(s.laender).sort(function (a, b) { return (landName[a] || a).localeCompare(landName[b] || b); })
        .map(function (i) { return "<span>" + flagge(i) + " " + esc(landName[i] || i) + " · " + s.laender[i] + "</span>"; }).join("") + "</div>"; }
      var zuletzt = Object.keys(e).sort(function (a, b) { return e[b].t - e[a].t; }).slice(0, 10);
      if (zuletzt.length) h += '<h2 class="hih2">Zuletzt entdeckt</h2><div class="hiliste">' + zuletzt.map(function (id) { var o = NACH_ID[id] || { name: e[id].n, iso: e[id].iso, land: landName[e[id].iso] || "", bild: "📍" };
        return '<div class="hizeile" data-act="weltZeig" data-a="' + id + '"><div class="hiflug" style="background:#fff3c4;font-size:28px">' + (o.bild || "📍") + "</div><div><b>" + esc(o.name) + "</b><small>" + flagge(o.iso) + " " + esc(o.land || "") + "</small></div></div>"; }).join("") + "</div>";
      $("weltAlbumInhalt").innerHTML = h; show("weltAlbum"); window.scrollTo(0, 0);
    });
  };
  ACT.weltZeig = function (id) { var o = NACH_ID[id]; if (o) { hinfliegen(o, 14); setTimeout(function () { ortOeffnen(id); }, 2500); } };

  /* ---------- Für die KI: Reiseführerin ---------- */
  function suchen(q) {
    q = String(q || "").toLowerCase().trim(); if (!q) return [];
    var treffer = ORTE.filter(function (o) { return o.name.toLowerCase().indexOf(q) > -1 || (o.land || "").toLowerCase() === q || (o.wiki || "").toLowerCase().indexOf(q) > -1; });
    treffer.sort(function (a, b) { return (b.top - a.top) || (a.name.length - b.name.length); });
    return treffer.slice(0, 10);
  }
  function kurz(o) { return { id: o.id, name: o.name, land: o.land, natur: !!o.natur, schon_entdeckt: !!entdeckt()[o.id] }; }
  window.weltKI = {
    suchen: function (q) { return unescoLaden().then(function () { return suchen(q).map(kurz); }); },
    fliegen: function (wer) {
      return unescoLaden().then(function () {
        var o = NACH_ID[wer] || suchen(wer)[0]; if (!o) return { ok: false, grund: "Ort nicht gefunden – erst welt_orte_suchen benutzen" };
        var warNeu = !entdeckt()[o.id], vorher = stats().anzLaender; hinfliegen(o, o.natur ? 12 : 15);
        var info = typeof lexExtract === "function" ? lexExtract(o.wiki).then(function (a) { return typeof lexKurz === "function" ? lexKurz(a.text) : a.text.slice(0, 500); }).catch(function () { return ""; }) : Promise.resolve("");
        return info.then(function (t) { var s = stats();
          return { ok: true, ort: o.name, land: o.land, kontinent: KONT_VON[o.iso] || "", neu_entdeckt: warNeu, neues_land: s.anzLaender > vorher, entdeckt_gesamt: s.orte + " Orte in " + s.anzLaender + " Ländern", wissen: t }; });
      });
    },
    naehe: function (wer, anzahl) {
      return unescoLaden().then(function () {
        var o = NACH_ID[wer] || suchen(wer)[0]; if (!o) return [];
        return ORTE.filter(function (x) { return x !== o; }).map(function (x) { var d = Math.hypot(x.lat - o.lat, (x.lon - o.lon) * Math.cos(o.lat * Math.PI / 180)) * 111; return [d, x]; })
          .sort(function (a, b) { return a[0] - b[0]; }).slice(0, anzahl || 6).map(function (p) { var k = kurz(p[1]); k.km = Math.round(p[0]); return k; });
      });
    },
    stand: function () { var s = stats(); return { orte: s.orte, laender: s.anzLaender, kontinente: s.kontinente, laenderliste: Object.keys(s.laender).map(function (i) { return landName[i] || i; }) }; },
    zuhause: function () { show("karte"); setTimeout(function () { if (ACT.kaVilla) ACT.kaVilla(); }, 300); return { ok: true }; }
  };
  setTimeout(knopfZahl, 1500);
})();
