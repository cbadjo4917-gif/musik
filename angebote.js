/* ---------- Die KI meldet sich von selbst: Angebote über den Tag, Morgenüberblick, Mittagessen ----------
   – Angebote (Gedicht, klassische Musik, Märchen, von früher erzählen, kleines Rätsel …) etwa jede Stunde,
     von 9 Uhr bis 19:50 Uhr zu bewusst gestreuten Zeiten, nicht während der Mahlzeiten und eine Stunde danach (dann ist sie nicht auf dem Zimmer).
     Während Veranstaltungen im Haus ausdrücklich doch: Antwortet sie, war sie nicht dort.
   – Wird mehrmals hintereinander nicht geantwortet, werden die Abstände von selbst länger.
   – 9:05 Uhr: was heute ansteht. 30 Minuten vor dem Mittagessen: was es gibt.
   Jede Ansprache wird gemessen (kiMessung in ki.js) und im Cockpit unter Auswertung gezeigt.
   Einstellungen (Cockpit → Ansicht): angebote (an/aus), angeboteMin, mittag "12:00", abend "18:00". */
(function () {
  if (window.DEMO) return;
  function A() { try { return JSON.parse(localStorage.getItem("ansicht") || "{}") || {}; } catch (e) { return {}; } }
  function min(hm) { var p = String(hm || "").split(":"); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function jetztMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function lesen(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function schreiben(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function beschaeftigt() {
    var nr = document.getElementById("nachtruhe"); if (nr && nr.classList.contains("on")) return true;
    if (window.ruheJetzt && ruheJetzt()) return true;                 // sie wollte schlafen
    if (window.dauermusikLaeuft && dauermusikLaeuft()) return true;
    if (window.kiLaeuft && kiLaeuft()) return true;
    if (window.laeuftEtwas && laeuftEtwas()) return true;          // Film, Fernsehen, Radio, Hörbuch
    if (document.getElementById("liveZeig") && document.getElementById("liveZeig").classList.contains("on")) return true;
    if (["game", "kbs", "confirm"].indexOf(cur) > -1) return true;
    return false;
  }
  function essenszeit(a, m) {   // während der Mahlzeit und eine Stunde danach ist sie nicht auf dem Zimmer
    return [a.mittag || "12:00", a.abend || "18:00"].some(function (z) { var s = min(z); return m >= s - 5 && m < s + 60; });
  }
  function veranstaltungJetzt() {
    try { var n = new Date(), m = jetztMin(), heute = iso(n), d = window.__heimDaten;
      var tag = d && (d.activities_by_day || []).filter(function (x) { return x.date === heute; })[0]; if (!tag) return "";
      var e = tag.events.filter(function (v) { var s = min(v.time); return m >= s && m < s + 60; })[0]; return e ? e.title : ""; } catch (e) { return ""; }
  }
  fetch("erwaehnungen.json?t=" + Math.floor(Date.now() / 3600000), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : []; }).then(function (d) { window.__erwaehnungen = Array.isArray(d) ? d : []; }).catch(function () {});
  fetch("heim.json?t=" + Math.floor(Date.now() / 3600000), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { window.__heimDaten = d; }).catch(function () {});

  var ARTEN = [
    ["chronik", ""],
    ["gedicht", "Biete ihr an, ein schönes Gedicht vorzulesen – nenn eins, das zur Jahreszeit passt."],
    ["musik", "Biete ihr an, etwas klassische Musik zu spielen – schlag ein bekanntes, schönes Stück vor."],
    ["maerchen", "Biete ihr an, ein kurzes Märchen oder eine Geschichte vorzulesen."],
    ["frueher", "Frag sie neugierig nach einer Erinnerung von früher, passend zur Jahreszeit (z. B. Weihnachten in ihrer Kindheit)."],
    ["konto", "Frag sie, ob du ihr mal ihren Kontostand zeigen sollst. Sagt sie ja, öffne das Konto mit app_oeffnen (bereich „konto“)."],
    ["chronik", ""],
    ["voegel", "Frag sie, ob sie Lust hat, eine Viertelstunde die Vögel vor ihrem Fenster zu beobachten und für ihr Vogel-Tagebuch zu zählen – mit großen Bildern zum Antippen; die Familie bekommt das Ergebnis. Sagt sie ja, ruf voegel_zaehlen_starten auf."],
    ["raetsel", "Biete ihr ein kleines Rätsel oder ein Sprichwort zum Vervollständigen an."],
    ["lied", "Biete ihr an, ein altes Volkslied oder einen Schlager von früher zu spielen."]
  ];
  function naechsteArt() { var i = lesen("angebotArtI", 0); schreiben("angebotArtI", (i + 1) % ARTEN.length); return ARTEN[i % ARTEN.length]; }

  var NUR_AKTIVITAETEN = true;   // auf false setzen, damit die KI wieder von sich aus Angebote macht
  function anbieten() {
    if (NUR_AKTIVITAETEN) return;   // zurzeit: die KI meldet sich nur noch zu Aktivitäten (Haus-Programm, Essen, Morgen-Überblick, geplante Fragen der Familie)
    var a = A(); if (a.angebote === false) return;
    var abstand = (+a.angeboteMin || 60) * 60000, still = lesen("angebotStill", 0);     // unbeantwortet in Folge → Abstand wächst (bis 3 Std.)
    abstand = Math.min(180 * 60000, abstand * (1 + Math.min(2, still * 0.5)));
    var m = jetztMin();
    if (m < 9 * 60 || m > 19 * 60 + 50 || essenszeit(a, m)) {   // nicht da: danach nicht sofort losplappern, sondern wieder gestreut
      schreiben("angebotLetzt", Math.max(lesen("angebotLetzt", 0), Date.now() - abstand * 0.5)); return; }
    var ev = veranstaltungJetzt();
    if (beschaeftigt()) return;
    // Zeitpunkte bewusst gestreut, damit über die Tage jede halbe Stunde von 9 bis 19:50 Uhr einmal drankommt:
    // frühestens nach dem halben Abstand, spätestens nach dem anderthalbfachen; dazwischen zufällig – und Halbstunden,
    // die bisher selten dran waren, bekommen eine höhere Chance.
    var seit = Date.now() - lesen("angebotLetzt", 0); if (seit < abstand * 0.5) return;
    if (!ev && window.zuletztBeruehrtMin && zuletztBeruehrtMin() < 4) return;          // gerade selbst beschäftigt: nicht dazwischenreden
    var slots = lesen("angebotSlots", {}), slot = String(Math.floor(m / 30)), werte = Object.keys(slots).map(function (k) { return slots[k]; });
    var schnitt = werte.length ? werte.reduce(function (x, y) { return x + y; }, 0) / 22 : 0;   // 22 Halbstunden zwischen 9 und 20 Uhr
    var gewicht = Math.max(0.3, Math.min(3, (schnitt + 1) / ((slots[slot] || 0) + 1)));
    var chance = gewicht / Math.max(1, abstand / 60000);                                // pro Minute
    if (seit < abstand * 1.5 && Math.random() > chance) return;
    slots[slot] = (slots[slot] || 0) + 1; schreiben("angebotSlots", slots);
    schreiben("angebotLetzt", Date.now());
    // Zwischendurch: Dinge, die die Familie erwähnt haben möchte (erwaehnungen.json), höchstens wie dort eingestellt pro Tag
    var eigene = lesen("erinnerungen", []).filter(function (r) { return r && r.typ === "zwischendurch"; }), weg = lesen("erinnerungenWeg", []), ids = eigene.map(function (r) { return r.id; });
    var alle = eigene.concat((window.__erwaehnungen || []).filter(function (x) { return (!x.typ || x.typ === "zwischendurch") && ids.indexOf(x.id) < 0 && weg.indexOf(x.id) < 0; }));
    var FENSTER = { vormittags: [9 * 60, 12 * 60], mittags: [11 * 60, 15 * 60], nachmittags: [13 * 60, 18 * 60], abends: [17 * 60, 19 * 60 + 50] };
    var heuteIso = iso(new Date()), erw = alle.filter(function (x) { if (!x.text || heuteIso < (x.von || "") || heuteIso > (x.bis || "9999")) return false;
      var f = FENSTER[x.zeiten]; if (f && (m < f[0] || m > f[1])) return false;
      var z = lesen("erw_" + x.id, {}); if ((z[heuteIso] || 0) >= (x.proTag || 1)) return false;
      return Date.now() - (z.zuletzt || 0) > (x.proTag > 2 ? 2 : 3) * 3600000;   // dazwischen mindestens 3 Stunden (bei 3–4× am Tag 2 Stunden)
    })[0];
    if (erw && Math.random() < 0.6) {
      var alt = lesen("erw_" + erw.id, {}), z = { zuletzt: Date.now() }; z[heuteIso] = (alt[heuteIso] || 0) + 1; schreiben("erw_" + erw.id, z);
      if (window.kiMessung) kiMessung("erwaehnung", { ev: ev });
      var okW = false; try { okW = window.kiErzaehle && kiErzaehle("(Du meldest dich jetzt von dir aus bei ihr, ganz natürlich, wie nebenbei. Sag ihr: „" + erw.text + "“ " + (erw.hinweis || "") + ")"); } catch (e) {}
      if (!okW && window.kiMessung) kiMessung(null);
      return; }
    // Ein Tipp am Tag (10–18 Uhr): die KI zeigt ihr eine Sache, die sie mit ihr machen kann, und probiert es gleich mit ihr aus
    if (A().kennenlernen !== false && m >= 10 * 60 && m <= 18 * 60 && lesen("tippTag", "") !== iso(new Date())) {
      var TIPPS = [["musik", "dass sie dich einfach bitten kann, Musik zu spielen – zum Beispiel Lieder von Peter Alexander, Freddy Quinn oder Caterina Valente. Biete an, gleich ein Lied zu spielen."],
        ["fernsehen", "dass sie einfach sagen kann „Mach das Erste an“ oder „Ich möchte fernsehen“, dann schaltest du den Fernseher ein. Biete an, es gleich auszuprobieren."],
        ["post", "dass du ihr die Post von der Familie vorlesen kannst und dass sie einfach sprechen kann, um zu antworten. Biete an, nachzusehen, ob etwas Neues da ist."],
        ["fragen", "dass sie dich alles fragen kann, was sie wissen möchte – wie in einem Lexikon, zum Beispiel über eine Stadt, ein Lied oder früher. Biete an, dass sie gleich etwas fragt."],
        ["gedicht", "dass du ihr Gedichte und Geschichten vorlesen kannst. Biete an, gleich ein kurzes, schönes Gedicht vorzulesen."],
        ["fotos", "dass du ihr die Fotos von der Familie zeigen kannst. Biete an, sie gleich zu zeigen."],
        ["heim", "dass sie dich fragen kann, was es heute zu essen gibt oder was im Haus los ist. Biete an, es ihr gleich zu sagen."],
        ["anrufen", "dass sie dir sagen kann, wen aus der Familie sie sprechen möchte – dann gibst du Bescheid, dass zurückgerufen wird. Erkläre es kurz, ohne es gleich auszulösen."],
        ["wetter", "dass sie dich nach dem Wetter fragen kann. Biete an, gleich zu sagen, wie das Wetter heute wird."]];
      var ti = lesen("tippI", 0), tipp = TIPPS[ti % TIPPS.length]; schreiben("tippI", ti + 1); schreiben("tippTag", iso(new Date()));
      if (window.kiMessung) kiMessung("tipp_" + tipp[0], { ev: ev });
      var okT = false; try { okT = window.kiErzaehle && kiErzaehle("(Kleiner Tipp des Tages, von dir aus, freundlich und in zwei, drei Sätzen: Erzähl ihr, " + tipp[1] + " Sag ihr, wie leicht es geht: einfach „ja“ sagen. Sagt sie ja, mach es sofort mit der passenden Funktion. Sagt sie nein, ist es in Ordnung.)"); } catch (e) {}
      if (!okT && window.kiMessung) kiMessung(null);
      return; }
    var art = naechsteArt();
    if (art[0] === "chronik" && window.chronikAuftrag) { if (window.kiMessung) kiMessung("angebot_chronik", { ev: ev });
      var okC = false; try { okC = window.kiErzaehle && kiErzaehle(chronikAuftrag()); } catch (e) {} if (!okC && window.kiMessung) kiMessung(null); return; }
    window.__chronikThema = "";
    if (window.kiMessung) kiMessung("angebot_" + art[0], { ev: ev });
    var ok = false; try { ok = window.kiErzaehle && kiErzaehle("(Du meldest dich jetzt von dir aus bei ihr, ganz kurz und charmant, in ein, zwei Sätzen. " + art[1] +
      " Mach einen ganz konkreten Vorschlag und sag ihr, wie leicht es geht: „Sagen Sie einfach ja, dann …“. Wenn sie ja sagt, starte es sofort mit der passenden Funktion. Sagt sie nein oder antwortet nicht, ist es völlig in Ordnung – nicht nachhaken.)"); } catch (e) {}
    if (!ok && window.kiMessung) kiMessung(null);   // KI ging nicht (z. B. Tageslimit): nichts messen
  }
  // Ergebnis eines Angebots: unbeantwortete in Folge zählen
  window.angebotErgebnis = function (beantwortet) { schreiben("angebotStill", beantwortet ? 0 : lesen("angebotStill", 0) + 1); };

  function morgen() {
    var a = A(), n = new Date(), heute = iso(n); if (a.morgenAnsage === false) return;
    if (jetztMin() < min(a.morgenUm || "09:05") || jetztMin() > 11 * 60 || lesen("morgenGesagt", "") === heute) return;
    if (beschaeftigt()) return;
    schreiben("morgenGesagt", heute);
    if (window.kiMessung) kiMessung("morgen");
    var okM = false; try { okM = window.kiErzaehle && kiErzaehle("(Guten-Morgen-Überblick, von dir aus: Sag ihr fröhlich in drei, vier Sätzen, was heute ansteht – Veranstaltungen im Haus (mit Uhrzeit), angekündigter Besuch, Erinnerungen, und ganz kurz das Wetter, wenn du es weißt. Keine Liste vorlesen, sondern erzählen. Frag am Ende, worauf sie sich freut.)"); } catch (e) {} if (!okM && window.kiMessung) kiMessung(null);
  }
  function mittag() {
    var a = A(), n = new Date(), heute = iso(n); if (a.essenAnsage === false) return;
    var s = min(a.mittag || "12:00"), m = jetztMin(); if (m < s - 30 || m > s - 10 || lesen("mittagGesagt", "") === heute) return;
    if (window.ruheJetzt && ruheJetzt()) return;
    if (window.kiLaeuft && kiLaeuft()) return;
    schreiben("mittagGesagt", heute);
    var t = window.heimText ? heimText(n, true) : ""; var essen = (t.split("Essen: ")[1] || "").trim();
    if (!essen) return;
    if (window.kiMessung) kiMessung("mittag");
    var okE = false; try { okE = window.kiErzaehle && kiErzaehle("(Von dir aus, appetitlich und kurz: In einer halben Stunde gibt es Mittagessen. Heute: " + essen + " Sag die Gerichte so, dass man Lust bekommt, und frag, was sie nehmen möchte.)"); } catch (e) {} if (!okE && window.kiMessung) kiMessung(null);
  }
  // Einmalige Fragen zu einem Zeitfenster (erwaehnungen.json, typ "einmal"): sobald sie im Fenster das iPad berührt – sonst spätestens zur angegebenen Uhrzeit
  function einmalig() {
    if (window.ruheJetzt && ruheJetzt()) return;
    var heute = iso(new Date()), m = jetztMin();
    (window.__erwaehnungen || []).forEach(function (x) {
      if (x.typ !== "einmal" || x.datum !== heute || m < min(x.von) || m > min(x.bis) || lesen("einmal_" + x.id, 0)) return;
      var beruehrt = window.zuletztBeruehrtMin && zuletztBeruehrtMin() < 1;
      if (!beruehrt && m < min(x.spaetestens || x.bis)) return;
      if (window.kiLaeuft && kiLaeuft()) return;
      var nr = document.getElementById("nachtruhe"); if (nr) nr.classList.remove("on");
      schreiben("einmal_" + x.id, Date.now());
      if (window.kiMessung) kiMessung("frage");
      var ok = false; try { ok = window.kiErzaehle && kiErzaehle("(Von dir aus, jetzt: " + x.auftrag + ")"); } catch (e) {}
      if (!ok) { if (window.kiMessung) kiMessung(null); if (window.kiAnsage) kiAnsage(x.auftrag); }
    });
  }
  setInterval(function () { if (window.VORSCHAU) return; try { einmalig(); } catch (e) {} }, 15000);   // Vorschau im Cockpit: keine Angebote
  setInterval(function () { if (window.VORSCHAU) return; try { morgen(); mittag(); anbieten(); } catch (e) {} }, 60000);
})();
