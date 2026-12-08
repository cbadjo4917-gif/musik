/* ---------- Gedichte & Geschichten: neu geordnet ----------
   Drei große Bereiche (Gedichte · Märchen & Geschichten · Anhören) und darunter die Wahl, wie geordnet wird:
   nach Dichter, von A bis Z, nach Jahreszeit und Thema, oder nur die eigenen Lieblinge.
   Die bisherige Vorauswahl bleibt: die Lieblingsgedichte (mit Text auf dem Gerät, gehen immer), alle Dichter,
   die Märchen-Sammlungen und alles zum Anhören. Texte, die nicht auf dem Gerät liegen, kommen aus der freien
   Bibliothek Wikisource – gesucht wird nach Titel und Dichter, es muss also kein Seitenname genau stimmen. */
(function () {
  var sec = document.getElementById("hoeren"); if (!sec || typeof GEDICHTE === "undefined") return;
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // Dichter: Kürzel -> [Nachname zum Ordnen, voller Name, Lebensjahre]
  var D = { goe: ["Goethe", "Johann Wolfgang von Goethe", "1749–1832"], sch: ["Schiller", "Friedrich Schiller", "1759–1805"], eic: ["Eichendorff", "Joseph von Eichendorff", "1788–1857"],
    hei: ["Heine", "Heinrich Heine", "1797–1856"], ril: ["Rilke", "Rainer Maria Rilke", "1875–1926"], fon: ["Fontane", "Theodor Fontane", "1819–1898"], moe: ["Mörike", "Eduard Mörike", "1804–1875"],
    sto: ["Storm", "Theodor Storm", "1817–1888"], bus: ["Busch", "Wilhelm Busch", "1832–1908"], mor: ["Morgenstern", "Christian Morgenstern", "1871–1914"], cla: ["Claudius", "Matthias Claudius", "1740–1815"],
    hoe: ["Hölderlin", "Friedrich Hölderlin", "1770–1843"], dro: ["Droste-Hülshoff", "Annette von Droste-Hülshoff", "1797–1848"], uhl: ["Uhland", "Ludwig Uhland", "1787–1862"],
    fal: ["Fallersleben", "August Heinrich Hoffmann von Fallersleben", "1798–1874"], rin: ["Ringelnatz", "Joachim Ringelnatz", "1883–1934"],
    gri: ["Grimm", "Brüder Grimm", "Kinder- und Hausmärchen"], and: ["Andersen", "Hans Christian Andersen", "1805–1875"], hau: ["Hauff", "Wilhelm Hauff", "1802–1827"], bec: ["Bechstein", "Ludwig Bechstein", "1801–1860"] };
  // Themen (Reihenfolge der Anzeige; die aktuelle Jahreszeit rückt nach vorn)
  var T = { F: "Frühling", S: "Sommer", H: "Herbst", W: "Winter und Weihnachten", N: "Abend und Nacht", T: "Natur und Wandern", L: "Liebe", B: "Balladen – Gedichte, die eine Geschichte erzählen", U: "Heiteres", G: "Leben und Besinnung" };
  // Gedichte: [Titel, Dichter, Thema]
  var G = [
    ["Wandrers Nachtlied", "goe", "N"], ["Gefunden", "goe", "T"], ["Erlkönig", "goe", "B"], ["Der Zauberlehrling", "goe", "B"], ["Heidenröslein", "goe", "L"], ["Mailied", "goe", "F"], ["Der König in Thule", "goe", "B"],
    ["Willkommen und Abschied", "goe", "L"], ["Osterspaziergang", "goe", "F"], ["Der Fischer", "goe", "B"], ["Nähe des Geliebten", "goe", "L"],
    ["Die Bürgschaft", "sch", "B"], ["Das Lied von der Glocke", "sch", "G"], ["Der Handschuh", "sch", "B"], ["Der Taucher", "sch", "B"], ["Die Kraniche des Ibykus", "sch", "B"], ["An die Freude", "sch", "G"], ["Der Ring des Polykrates", "sch", "B"],
    ["Mondnacht", "eic", "N"], ["Weihnachten", "eic", "W"], ["Sehnsucht", "eic", "T"], ["Der frohe Wandersmann", "eic", "T"], ["Wünschelrute", "eic", "G"], ["Das zerbrochene Ringlein", "eic", "L"], ["Abschied", "eic", "T"], ["Frühlingsnacht", "eic", "F"],
    ["Die Lore-Ley", "hei", "B"], ["Belsazar", "hei", "B"], ["Du bist wie eine Blume", "hei", "L"], ["Im wunderschönen Monat Mai", "hei", "F"], ["Die Grenadiere", "hei", "B"], ["Leise zieht durch mein Gemüt", "hei", "F"], ["Die schlesischen Weber", "hei", "G"],
    ["Herbsttag", "ril", "H"], ["Der Panther", "ril", "G"], ["Advent", "ril", "W"], ["Das Karussell", "ril", "U"], ["Herbst", "ril", "H"], ["Liebes-Lied", "ril", "L"], ["Ich lebe mein Leben in wachsenden Ringen", "ril", "G"],
    ["Herr von Ribbeck auf Ribbeck im Havelland", "fon", "B"], ["John Maynard", "fon", "B"], ["Die Brück’ am Tay", "fon", "B"], ["Archibald Douglas", "fon", "B"], ["Ausgang", "fon", "G"],
    ["Er ist's", "moe", "F"], ["Septembermorgen", "moe", "H"], ["Um Mitternacht", "moe", "N"], ["Der Feuerreiter", "moe", "B"], ["Gebet", "moe", "G"], ["Das verlassene Mägdlein", "moe", "L"],
    ["Die Stadt", "sto", "T"], ["Knecht Ruprecht", "sto", "W"], ["Weihnachtslied", "sto", "W"], ["Abseits", "sto", "S"], ["Oktoberlied", "sto", "H"], ["Meeresstrand", "sto", "T"], ["Über die Heide", "sto", "H"],
    ["Es sitzt ein Vogel auf dem Leim", "bus", "U"], ["Der Stern", "bus", "W"], ["Die Selbstkritik hat viel für sich", "bus", "U"], ["Fink und Frosch", "bus", "U"], ["Bewaffneter Friede", "bus", "U"],
    ["Das ästhetische Wiesel", "mor", "U"], ["Die drei Spatzen", "mor", "W"], ["Der Lattenzaun", "mor", "U"], ["Das Nasobēm", "mor", "U"], ["Das Mondschaf", "mor", "U"], ["Fisches Nachtgesang", "mor", "U"],
    ["Der Mond ist aufgegangen", "cla", "N"], ["Kriegslied", "cla", "G"], ["Ein Lied hinterm Ofen zu singen", "cla", "W"], ["Der Mensch", "cla", "G"],
    ["Hälfte des Lebens", "hoe", "H"], ["An die Parzen", "hoe", "G"], ["Abendphantasie", "hoe", "N"],
    ["Der Knabe im Moor", "dro", "B"], ["Am Turme", "dro", "G"], ["Im Grase", "dro", "S"],
    ["Frühlingsglaube", "uhl", "F"], ["Des Sängers Fluch", "uhl", "B"], ["Der gute Kamerad", "uhl", "G"], ["Einkehr", "uhl", "T"], ["Schäfers Sonntagslied", "uhl", "T"],
    ["Alle Vögel sind schon da", "fal", "F"], ["Ein Männlein steht im Walde", "fal", "T"], ["Morgen kommt der Weihnachtsmann", "fal", "W"], ["Kuckuck, Kuckuck, ruft’s aus dem Wald", "fal", "F"], ["Winters Abschied", "fal", "W"],
    ["Die Ameisen", "rin", "U"], ["Im Park", "rin", "U"], ["Bumerang", "rin", "U"], ["Ich habe dich so lieb", "rin", "L"]
  ];
  // Märchen und Geschichten: [Titel, Sammlung/Autor]
  var M = [
    ["Hänsel und Gretel", "gri"], ["Rotkäppchen", "gri"], ["Schneewittchen", "gri"], ["Aschenputtel", "gri"], ["Dornröschen", "gri"], ["Rapunzel", "gri"], ["Der Froschkönig oder der eiserne Heinrich", "gri"],
    ["Frau Holle", "gri"], ["Die Bremer Stadtmusikanten", "gri"], ["Der Wolf und die sieben jungen Geißlein", "gri"], ["Rumpelstilzchen", "gri"], ["Hans im Glück", "gri"], ["Das tapfere Schneiderlein", "gri"],
    ["Tischchen deck dich, Goldesel und Knüppel aus dem Sack", "gri"], ["Die Sterntaler", "gri"], ["Schneeweißchen und Rosenrot", "gri"], ["König Drosselbart", "gri"], ["Der gestiefelte Kater", "gri"],
    ["Brüderchen und Schwesterchen", "gri"], ["Die Gänsemagd", "gri"], ["Von dem Fischer un syner Fru", "gri"], ["Der süße Brei", "gri"], ["Die sieben Raben", "gri"], ["Der Hase und der Igel", "gri"], ["Die Wichtelmänner", "gri"],
    ["Die kleine Meerjungfrau", "and"], ["Das hässliche junge Entlein", "and"], ["Des Kaisers neue Kleider", "and"], ["Die Prinzessin auf der Erbse", "and"], ["Das kleine Mädchen mit den Schwefelhölzern", "and"],
    ["Der standhafte Zinnsoldat", "and"], ["Die Schneekönigin", "and"], ["Däumelinchen", "and"], ["Der Tannenbaum", "and"], ["Das Feuerzeug", "and"],
    ["Kalif Storch", "hau"], ["Der kleine Muck", "hau"], ["Zwerg Nase", "hau"], ["Das kalte Herz", "hau"], ["Das Gespensterschiff", "hau"],
    ["Der Rattenfänger von Hameln", "bec"], ["Das Märchen vom Schlaraffenland", "bec"], ["Die drei Federn", "bec"], ["Der Schmied von Jüterbog", "bec"]
  ];
  // die Texte, die fest auf dem Gerät liegen (gehen auch ohne Bibliothek)
  var FEST = {}; GEDICHTE.forEach(function (g, i) { FEST[g[0]] = i; });

  var css = document.createElement("style");
  css.textContent =
    "#lesen{margin-top:6px}#lesen .lart{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px}" +
    "#lesen .lart div{min-height:92px;border-radius:18px;border:4px solid #6b3fa0;background:#fff;color:#3b1d6e;font-size:clamp(19px,2.9vw,26px);font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;line-height:1.15;padding:6px}" +
    "#lesen .lart div span{font-size:30px;line-height:1}#lesen .lart div.an{background:#6b3fa0;color:#fff;box-shadow:0 4px 0 #3b1d6e}" +
    "#lesen .lord{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px}#lesen .lord b{font-size:20px;color:#444;margin-right:2px;flex-basis:100%}" +
    "#lesen .lord div{flex:1 1 150px;min-height:62px;padding:8px 12px;border-radius:14px;border:3px solid #17201d;background:#fff;font-size:21px;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.15}" +
    "#lesen .lord div.an{background:#ffd400;box-shadow:0 3px 0 #17201d}" +
    "#lesen .lkopf{position:sticky;top:0;z-index:2;background:#3b1d6e;color:#fff;border-radius:12px;padding:10px 16px;margin:16px 0 10px;font-size:24px;font-weight:800;display:flex;justify-content:space-between;align-items:baseline;gap:10px}" +
    "#lesen .lkopf small{font-size:17px;font-weight:600;opacity:.85;white-space:nowrap}#lesen .lkopf.buch{font-size:34px;padding:4px 18px;display:inline-block;min-width:64px;text-align:center}" +
    "#lesen .lz{display:flex;align-items:center;gap:12px;background:#fff;border:3px solid #6b3fa0;border-radius:16px;padding:14px 16px;margin-bottom:10px;min-height:72px}" +
    "#lesen .lz .lt{flex:1;min-width:0;font-size:25px;font-weight:800;line-height:1.2;color:#17201d;overflow-wrap:break-word}#lesen .lz .lt small{display:block;font-size:19px;font-weight:600;color:#555;margin-top:3px}" +
    "#lesen .lz .lh{flex:none;font-size:26px;color:#c2185b}#lesen .lz .lp{flex:none;font-size:30px;font-weight:900;color:#6b3fa0}" +
    "#lesen .lz.mehr{border-style:dashed;background:#f6f0ff}#lesen .lz.mehr .lt{font-size:21px;color:#3b1d6e}" +
    "#lesen .lleer{font-size:22px;line-height:1.4;background:#fff;border-radius:16px;padding:18px;border:3px dashed #b9a7d6;color:#333}" +
    "#lesen .labc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}#lesen .labc div{width:52px;height:52px;border-radius:12px;background:#fff;border:3px solid #6b3fa0;font-size:24px;font-weight:900;color:#3b1d6e;display:flex;align-items:center;justify-content:center}" +
    "#gMerk{background:#fff!important;color:#c2185b!important;border:3px solid #c2185b}#gMerk.an{background:#c2185b!important;color:#fff!important}" +
    "#hoeren.neu > h2,#hoeren.neu > #wsAutoren,#hoeren.neu > #wsMaerchen{display:none!important}";
  document.head.appendChild(css);

  var art = ls("lesenArt", "ged"), ord = ls("lesenOrd", "dichter");
  var box = el("div"); box.id = "lesen"; sec.classList.add("neu");
  var anker = sec.querySelector("h2") || sec.querySelector("#wsAutoren"); sec.insertBefore(box, anker);
  var alt = el("div"); alt.id = "lesenHoer";   // „Anhören“: die bisherigen Kacheln (Hörbücher, vorgetragene Gedichte), unverändert
  ["lvTiles", "hoerenTiles"].forEach(function (id) { var e = document.getElementById(id); if (e) alt.appendChild(e); });

  function lieb() { try { return JSON.parse(ls("lesenLieb", "[]")); } catch (e) { return []; } }
  function schluessel(x) { return x.t + "|" + x.d; }
  function daten() { var q = art === "mae" ? M : G; return q.map(function (x) { return { t: x[0], d: x[1], th: x[2] || "", a: art }; }); }
  function ordTitel(t) { return t.replace(/^(Der|Die|Das|Des|Ein|Eine|Vom|Von dem|An die|Im|Am|Um|Es)\s+/i, "").replace(/[’'„“]/g, "").toLocaleLowerCase("de"); }
  function vergl(a, b) { return a.localeCompare(b, "de"); }

  function zeile(x, mitDichter) {
    var z = el("div", "lz"); z.setAttribute("data-act", "lesenAuf"); z.setAttribute("data-a", x.t); z.setAttribute("data-b", x.d + (x.a === "mae" ? "|m" : ""));
    var t = el("div", "lt", x.t); if (mitDichter) t.appendChild(el("small", "", D[x.d][1])); z.appendChild(t);
    if (lieb().indexOf(schluessel(x)) > -1) z.appendChild(el("span", "lh", "♥"));
    z.appendChild(el("span", "lp", "›")); return z;
  }
  function kopf(text, klein, id) { var k = el("div", "lkopf", text); if (klein) k.appendChild(el("small", "", klein)); if (id) k.id = id; return k; }

  function bauen() {
    box.innerHTML = "";
    var a = el("div", "lart");
    [["ged", "✒️", "Gedichte"], ["mae", "🧚", "Märchen & Geschichten"], ["hoer", "🎧", "Anhören"]].forEach(function (x) {
      var d = el("div", art === x[0] ? "an" : ""); d.setAttribute("data-act", "lesenArt"); d.setAttribute("data-a", x[0]); d.appendChild(el("span", "", x[1])); d.appendChild(document.createTextNode(x[2])); a.appendChild(d); });
    box.appendChild(a);
    if (art === "hoer") { box.appendChild(alt); return; }
    var o = el("div", "lord"); o.appendChild(el("b", "", "Ordnen nach:"));
    var wahl = art === "ged" ? [["dichter", "Dichter"], ["az", "A bis Z"], ["thema", "Jahreszeit und Thema"], ["lieb", "♥ Meine Lieblinge"]] : [["dichter", "Sammlung"], ["az", "A bis Z"], ["lieb", "♥ Meine Lieblinge"]];
    if (!wahl.some(function (w) { return w[0] === ord; })) ord = "dichter";
    wahl.forEach(function (w) { var d = el("div", ord === w[0] ? "an" : "", w[1]); d.setAttribute("data-act", "lesenOrd"); d.setAttribute("data-a", w[0]); o.appendChild(d); });
    box.appendChild(o);
    var l = daten(), liste = el("div"); box.appendChild(liste);
    // immer oben: die Vorauswahl, die sofort etwas bringt
    if (ord !== "lieb") {
      var zf = el("div", "lz mehr"); zf.setAttribute("data-act", art === "ged" ? "wsAutor" : "wsMae"); zf.setAttribute("data-a", "1");
      zf.appendChild(el("div", "lt", art === "ged" ? "⭐ Überrasch mich: ein zufälliges Gedicht" : "⭐ Überrasch mich: ein zufälliges Märchen")); zf.appendChild(el("span", "lp", "›")); liste.appendChild(zf);
    }
    if (ord === "dichter") {
      var keys = []; l.forEach(function (x) { if (keys.indexOf(x.d) < 0) keys.push(x.d); });
      if (art === "ged") keys.sort(function (p, q) { return vergl(D[p][0], D[q][0]); });
      keys.forEach(function (k) {
        liste.appendChild(kopf(art === "ged" ? D[k][1] : D[k][1], D[k][2]));
        l.filter(function (x) { return x.d === k; }).sort(function (p, q) { return vergl(ordTitel(p.t), ordTitel(q.t)); }).forEach(function (x) { liste.appendChild(zeile(x, false)); });
        var m = el("div", "lz mehr"); m.setAttribute("data-act", "lesenMehr"); m.setAttribute("data-a", k); m.appendChild(el("div", "lt", "Noch mehr von " + D[k][0] + " aus der Bibliothek")); m.appendChild(el("span", "lp", "›")); liste.appendChild(m);
      });
      if (art === "mae") { liste.appendChild(kopf("Weitere Sammlungen")); [[5, "Sagen"], [6, "Fabeln"], [7, "Balladen"]].forEach(function (s) {
        var m = el("div", "lz mehr"); m.setAttribute("data-act", "wsMae"); m.setAttribute("data-a", s[0]); m.appendChild(el("div", "lt", s[1] + " aus der Bibliothek")); m.appendChild(el("span", "lp", "›")); liste.appendChild(m); }); }
    } else if (ord === "az") {
      l.sort(function (p, q) { return vergl(ordTitel(p.t), ordTitel(q.t)); });
      var abc = el("div", "labc"), buch = "", da = [];
      l.forEach(function (x) { var b = ordTitel(x.t).charAt(0).toUpperCase().replace("Ä", "A").replace("Ö", "O").replace("Ü", "U"); if (da.indexOf(b) < 0) da.push(b); x.b = b; });
      da.forEach(function (b) { var d = el("div", "", b); d.setAttribute("data-act", "lesenBuch"); d.setAttribute("data-a", b); abc.appendChild(d); });
      liste.appendChild(abc);
      l.forEach(function (x) { if (x.b !== buch) { buch = x.b; liste.appendChild(kopf(buch, "", "lesenB_" + buch)).classList.add("buch"); } liste.appendChild(zeile(x, true)); });
    } else if (ord === "thema") {
      var mon = new Date().getMonth(), jz = mon >= 2 && mon <= 4 ? "F" : mon >= 5 && mon <= 7 ? "S" : mon >= 8 && mon <= 10 ? "H" : "W";
      var reihe = [jz].concat(Object.keys(T).filter(function (k) { return k !== jz; }));
      reihe.forEach(function (k) { var teil = l.filter(function (x) { return x.th === k; }); if (!teil.length) return;
        liste.appendChild(kopf(T[k], k === jz ? "passt zur Jahreszeit" : ""));
        teil.sort(function (p, q) { return vergl(ordTitel(p.t), ordTitel(q.t)); }).forEach(function (x) { liste.appendChild(zeile(x, true)); }); });
    } else {
      var lb = lieb(), teil = l.filter(function (x) { return lb.indexOf(schluessel(x)) > -1; });
      if (art === "ged") { liste.appendChild(kopf("Schon für dich ausgesucht", "gehen immer")); GEDICHTE.forEach(function (g, i) { var z = el("div", "lz"); z.setAttribute("data-act", "gedOpen"); z.setAttribute("data-a", i);
        var t = el("div", "lt", g[0]); t.appendChild(el("small", "", g[1])); z.appendChild(t); z.appendChild(el("span", "lp", "›")); liste.appendChild(z); }); }
      liste.appendChild(kopf("Von dir gemerkt", teil.length ? teil.length + " Stück" : ""));
      if (!teil.length) liste.appendChild(el("div", "lleer", "Noch nichts gemerkt. Wenn dir " + (art === "ged" ? "ein Gedicht" : "eine Geschichte") + " gefällt, tippe darunter auf „♥ Merken“ – dann steht es hier."));
      teil.forEach(function (x) { liste.appendChild(zeile(x, true)); });
    }
  }

  // Text öffnen: liegt er auf dem Gerät, sofort; sonst in der Bibliothek nach Titel und Dichter suchen
  var offen = null;
  function oeffnen(t, d, mae) {
    offen = { t: t, d: d, a: mae ? "mae" : "ged" }; merkKnopf();
    if (!mae && FEST[t] != null && GEDICHTE[FEST[t]][1] === D[d][1]) { ACT.gedOpen(FEST[t]); offen = { t: t, d: d, a: "ged" }; merkKnopf(); return; }
    $("gTitle").textContent = t; $("gAuthor").textContent = D[d][1]; $("gText").textContent = "Einen Moment …"; $("gSay").textContent = "Vorlesen"; show("gedicht");
    var kurz = t.replace(/[’']/g, " ").replace(/[„“",.!?:;]/g, " ").replace(/\s+/g, " ").trim();
    var q = 'intitle:"' + kurz + '" ' + (d === "gri" ? 'incategory:"Kinder- und Hausmärchen"' : '"' + D[d][0] + '"');
    var such = function (frage) { return wsGet("action=query&list=search&srnamespace=0&srlimit=8&srsearch=" + encodeURIComponent(frage)).then(function (r) {
      return ((r.query && r.query.search) || []).filter(function (h) { return !/^(Seite|Index|Kategorie):|\/Inhalt|Register|Vorrede/.test(h.title); }); }); };
    such(q).then(function (l) { return l.length ? l : such(kurz + " " + D[d][0]); }).then(function (l) {
      if (!offen || offen.t !== t) return;
      if (!l.length) { $("gText").textContent = "Dieser Text ist in der Bibliothek gerade nicht zu finden. Bitte „Zurück“ antippen und etwas anderes aussuchen."; return; }
      var best = l.filter(function (h) { return /1857|1856/.test(h.title); })[0] || l.filter(function (h) { return h.title.toLowerCase().indexOf(kurz.toLowerCase().slice(0, 12)) === 0; })[0] || l[0];
      wsCtx = { title: best.title, lesen: 1 }; wsOpenText(best.title);
      setTimeout(function () { if (offen && offen.t === t && cur === "gedicht") { $("gTitle").textContent = t; $("gAuthor").textContent = D[d][1]; } }, 1500);
    }).catch(function () { $("gText").textContent = "Die Bibliothek ist gerade nicht erreichbar. Unter „♥ Meine Lieblinge“ gibt es Gedichte, die immer gehen."; });
  }
  // „♥ Merken“ unter dem Text
  var merk = el("div", "big", "♥ Merken"); merk.id = "gMerk"; merk.setAttribute("data-act", "lesenMerk");
  var gs = document.getElementById("gedicht"); gs.appendChild(merk);
  function merkKnopf() { if (!offen) { merk.style.display = "none"; return; } merk.style.display = ""; var an = lieb().indexOf(schluessel(offen)) > -1; merk.className = "big" + (an ? " an" : ""); merk.textContent = an ? "♥ Gemerkt (antippen zum Entfernen)" : "♥ Merken"; }

  ACT.lesenArt = function (a) { art = a; lsSet("lesenArt", a); bauen(); };
  ACT.lesenOrd = function (o) { ord = o; lsSet("lesenOrd", o); bauen(); };
  ACT.lesenAuf = function (t, d) { var p = String(d).split("|"); oeffnen(t, p[0], p[1] === "m"); };
  ACT.lesenBuch = function (b) { var k = document.getElementById("lesenB_" + b); if (k) window.scrollTo({ top: k.getBoundingClientRect().top + window.scrollY - 8, behavior: "smooth" }); };
  ACT.lesenMehr = function (k) { if (art === "mae") { var i = { gri: 0, and: 2, hau: 3, bec: 4 }[k]; return ACT.wsMae(i); }
    for (var i2 = 0; i2 < AUTOREN.length; i2++) if (AUTOREN[i2][1] === D[k][1]) return ACT.wsAutor(i2); };
  ACT.lesenMerk = function () { if (!offen) return; var l = lieb(), s = schluessel(offen), i = l.indexOf(s); if (i > -1) l.splice(i, 1); else l.push(s); lsSet("lesenLieb", JSON.stringify(l.slice(-200))); merkKnopf(); };
  // „Nächstes“: in der gewählten Ordnung weiter
  var _next = ACT.gedNext; ACT.gedNext = function () {
    if (offen && cur === "gedicht") { var z = box.querySelectorAll('.lz[data-act="lesenAuf"]');
      for (var i = 0; i < z.length; i++) if (z[i].getAttribute("data-a") === offen.t) { var n = z[(i + 1) % z.length]; return ACT.lesenAuf(n.getAttribute("data-a"), n.getAttribute("data-b")); } }
    return _next(); };
  // andere Wege zum Text (Suche, Zufall, KI): Merk-Knopf nur zeigen, wenn der Text aus der Liste stammt
  var _show = show; show = function (id) { _show(id); if (id === "hoeren") bauen(); if (id !== "gedicht") { offen = null; } if (id === "gedicht") merkKnopf(); };
  ["gedOpen", "wsPick"].forEach(function (n) { var f = ACT[n]; ACT[n] = function (a, b) { offen = null; var r = f(a, b); merkKnopf(); return r; }; });
  if (typeof FERN_NO !== "undefined") FERN_NO.lesenMerk = 1;
  bauen();
})();
