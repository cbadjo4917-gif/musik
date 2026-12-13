/* ---------- Familienwissen (verschlüsselt) und Omas Lebens-Chronik ----------
   Familienwissen: Die Familie trägt es im Cockpit ein; es liegt nur verschlüsselt (Zugangscode) in der Datenbank
   und kommt nie in den öffentlichen Programmcode. Die KI bekommt es als Hintergrund.
   Chronik: Die KI befragt sie Kapitel für Kapitel wie eine Journalistin; ihre Erzählungen sammelt das Cockpit zu einem Buch für die Enkel. */
(function () {
  var wissen = "";
  try { wissen = localStorage.getItem("familienWissen") || ""; } catch (e) {}
  function tok() { try { return (typeof postToken !== "undefined" && postToken) || localStorage.getItem("postToken") || ""; } catch (e) { return ""; } }
  function laden() {
    var t = tok(); if (!t || !window.crypto || !crypto.subtle || typeof SUPA_URL === "undefined") return;
    fetch(SUPA_URL + "/rest/v1/antworten?select=text&an=eq._familie&order=id.desc&limit=1", { headers: { apikey: SUPA_KEY } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
      if (!l[0]) return; var bin = atob(l[0].text), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode("nahbei-familie:" + t)).then(function (h) { return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]); })
        .then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, k, u.slice(12)); })
        .then(function (p) { wissen = new TextDecoder().decode(p).slice(0, 6000); try { localStorage.setItem("familienWissen", wissen); } catch (e) {} });
    }).catch(function () {});
  }
  laden(); setInterval(laden, 30 * 60000);
  window.familienWissen = function () {
    if (!wissen) return "";
    return "Hintergrund über ihre Familie (von der Familie aufgeschrieben, vertraulich – nur behutsam und passend nutzen, nie aufzählen): " + wissen +
      " Halte dich genau an die Hinweise darin, wen du nicht von dir aus ansprechen sollst (z. B. Stefanie). Über Werner darf sie gern erzählen, auch für ihr Buch. Erwähnt sie Verstorbene selbst, sei warm, ruhig und hör zu; keine Floskeln. " +
      "Steht in den nächsten Tagen ein Geburtstag an, darfst du sie freundlich daran erinnern. ";
  };

  // Kapitel der Chronik: jeweils ein Thema mit mehreren Einstiegsfragen
  var KAPITEL = [
    ["Kindheit", ["Wo sind Sie aufgewachsen, und wie sah es da aus?", "Was haben Sie als Kind am liebsten gespielt?", "Woran erinnern Sie sich, wenn Sie an Ihr Elternhaus denken?"]],
    ["Eltern und Geschwister", ["Wie waren Ihre Eltern so?", "Was haben Sie mit Karl-Heinz und Peter früher angestellt?", "Was hat Ihre Mutter immer gekocht?"]],
    ["Schulzeit", ["Wie war Ihre Schulzeit?", "Hatten Sie eine Lieblingslehrerin oder einen Lieblingslehrer?"]],
    ["Hamburg früher", ["Wie war Hamburg, als Sie jung waren?", "Wo sind Sie früher in Hamburg am liebsten hingegangen?"]],
    ["Werner", ["Wie haben Sie Werner kennengelernt?", "Wie war Ihre Hochzeit?", "Was hat Werner besonders ausgemacht?"]],
    ["Die Kinder", ["Wie war es, als Kathrin geboren wurde?", "Was waren Torge und Tjark für Jungs?", "Was haben Sie mit den Kindern am Wochenende gemacht?"]],
    ["Arbeit und Alltag", ["Was haben Sie beruflich gemacht?", "Wie sah ein ganz normaler Tag bei Ihnen früher aus?"]],
    ["Feste und Weihnachten", ["Wie haben Sie früher Weihnachten gefeiert?", "Welche Plätzchen gab es bei Ihnen immer?", "Wie wurden bei Ihnen Geburtstage gefeiert?"]],
    ["Reisen und Ausflüge", ["Wohin ging es früher in den Urlaub?", "Was verbinden Sie mit der Lüneburger Heide?"]],
    ["Rezepte", ["Welches Rezept sollten die Enkel unbedingt von Ihnen kennen?", "Was war Ihr Sonntagsessen?"]],
    ["Lebensweisheiten", ["Was möchten Sie Ihren Enkeln fürs Leben mitgeben?", "Was war die schönste Zeit in Ihrem Leben?"]]
  ];
  function lesen(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function schreiben(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // Menschen, über die sie im Buch erzählen soll – stehen verschlüsselt im Familienwissen als Zeilen „Buch: Name | Hinweis für die KI“
  window.buchPersonen = function () { var l = [];
    var re = /Buch:\s*([^|\n]+?)\s*(?:\|\s*([^\n]*?))?\s*(?=Buch:|\n|$)/gi, m;   // auch wenn Zeilenumbrüche beim Einfügen verloren gingen
    while ((m = re.exec(String(wissen || "")))) { var n = m[1].trim(); if (n && !l.some(function (x) { return x.name === n; })) l.push({ name: n.slice(0, 60), hinweis: (m[2] || "").trim() }); }
    return l; };
  window.chronikNaechste = function () {
    var n = lesen("chronikNr", 0), p = buchPersonen(); schreiben("chronikNr", n + 1);
    if (p.length && n % 2 === 0) {   // jedes zweite Mal: ein Mensch aus ihrem Leben – zuerst die, über die noch nichts im Buch steht
      var g = window.buchInhalt ? buchInhalt() : {}, offen = p.filter(function (x) { return !g[x.name]; }), w = (offen.length ? offen : p)[Math.floor(n / 2) % (offen.length || p.length)];
      window.__chronikThema = w.name;
      return { thema: w.name, frage: "Erzählen Sie mir von " + w.name + " – wer war das für Sie, und was fällt Ihnen als Erstes ein?", hinweis: w.hinweis };
    }
    var k = KAPITEL[n % KAPITEL.length], f = k[1][Math.floor(n / KAPITEL.length) % k[1].length];
    window.__chronikThema = k[0]; return { thema: k[0], frage: f };
  };
  window.chronikAuftrag = function (thema) {
    var c = chronikNaechste(); if (thema) { c.thema = thema; window.__chronikThema = thema; c.hinweis = ""; var k = KAPITEL.filter(function (x) { return x[0] === thema; })[0]; if (k) c.frage = k[1][Math.floor(Math.random() * k[1].length)];
      else { var pp = buchPersonen().filter(function (x) { return x.name === thema; })[0]; c.frage = "Erzählen Sie mir von " + thema + "."; if (pp) c.hinweis = pp.hinweis; } }
    if (window.kiGanzOhr) kiGanzOhr(60);
    var n = buchAnzahl();
    return "(Du schreibst mit ihr zusammen ein ECHTES BUCH: ihre Lebensgeschichte „Mein Leben“, Kapitel für Kapitel – es wird wirklich aufgeschrieben, sie kann es jederzeit unter „Mein Buch“ ansehen und sich vorlesen lassen, und die Familie bekommt es später gedruckt. " +
      (n ? "Es hat schon " + n + " Abschnitte. " : "Es ist noch ganz neu – heute beginnt es. ") +
      "Sag ihr das mit Begeisterung in eigenen Worten, und auch, dass es nicht nur für sie ist: Johannes würde sich ganz enorm darüber freuen, und die Enkel später auch. Kapitel jetzt: „" + c.thema + "“. " +
      (c.hinweis ? "Hinweis der Familie für dieses Kapitel: " + c.hinweis + ". " : "") +
      "Stell diese Frage: „" + c.frage + "“ Hör geduldig und lange zu, unterbrich nicht, frag ein-, zweimal interessiert nach Einzelheiten (Namen, Orte, Gerüche, wie es sich angefühlt hat). " +
      "Dann schreib daraus einen schönen Buch-Abschnitt in IHRER Ich-Form und mit ihren Worten (3 bis 8 Sätze, nichts dazuerfinden), lies ihn ihr vor und frag: „Soll das so in Ihr Buch?“ Bei Ja ruf buch_abschnitt_speichern auf (bei Änderungswunsch erst anpassen). " +
      "Sag danach stolz, dass der Abschnitt jetzt in ihrem Buch steht. " +
      "Sei auch die Lektorin: Mach aktiv Vorschläge zur Struktur – in welches Kapitel eine Erzählung am besten passt, ob ein neues Kapitel sinnvoll wäre (z. B. „Meine Brüder“, „Die Weingalerie von Torge“), welche Kapitel noch fehlen und womit es als Nächstes weitergehen könnte. Bisher: " + buchUeberblick() + ". " +
      "Und regt sie ab und zu (nicht jedes Mal) an, ein paar Sätze mit ihrer eigenen Stimme ins Buch aufzunehmen – z. B. einen Gruß an die Enkel oder eine Lieblingserinnerung –, damit Kinder und Enkel sie auch in Jahrzehnten noch hören können. Sagt sie ja, ruf buch_stimme_aufnehmen auf. " +
      "Will sie gerade nicht, ist das völlig in Ordnung.)";
  };

  /* ---------- „Mein Buch“: echte Abschnitte, verschlüsselt gespeichert, auf dem iPad lesbar und vorlesbar ---------- */
  var buch = lesen("buch", []);   // [{k: Kapitel, t: Text, ts}]
  function buchKey(art) { var t = tok(); return crypto.subtle.digest("SHA-256", new TextEncoder().encode("nahbei-buch:" + t)).then(function (h) { return crypto.subtle.importKey("raw", h, "AES-GCM", false, [art]); }); }
  function b64(u) { var s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function buchLaden() {
    var t = tok(); if (!t || !window.crypto || !crypto.subtle || typeof SUPA_URL === "undefined") return;
    fetch(SUPA_URL + "/rest/v1/antworten?select=text&an=eq._buch&order=id.asc&limit=1000", { headers: { apikey: SUPA_KEY } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
      return buchKey("decrypt").then(function (k) { return Promise.all(l.map(function (x) { var bin = atob(x.text), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, k, u.slice(12)).then(function (p) { return JSON.parse(new TextDecoder().decode(p)); }).catch(function () { return null; }); })); });
    }).then(function (a) { if (!a) return; a = a.filter(Boolean); if (a.length >= buch.length) { buch = a; schreiben("buch", buch); } }).catch(function () {});
  }
  setTimeout(buchLaden, 3000); setInterval(buchLaden, 30 * 60000);
  function buchAnzahl() { return aktuell().length; }
  function buchUeberblick() { var g = {}; aktuell().forEach(function (e) { g[e.k] = (g[e.k] || 0) + 1; }); var l = Object.keys(g).map(function (k) { return k + " (" + g[k] + ")"; });
    var leer = KAPITEL.map(function (k) { return k[0]; }).concat(buchPersonen().map(function (p) { return p.name; })).filter(function (k) { return !g[k]; }); return (l.length ? "geschrieben: " + l.join(", ") : "noch nichts geschrieben") + (leer.length ? "; noch leer: " + leer.join(", ") : "") + (buchTon().length ? "; Stimmaufnahmen: " + buchTon().length : "; noch keine Stimmaufnahme"); }
  window.buchUeberblick = buchUeberblick;
  window.buchSpeichern = function (kapitel, text, ton) {
    var e = { k: String(kapitel || "Erinnerungen").slice(0, 60), t: String(text || "").trim().slice(0, 3000), ts: Date.now() }; if (ton) e.a = ton; if (!e.t && !e.a) return Promise.resolve(false);
    if (window.verlauf) verlauf("buch", "Neuer Abschnitt in „Mein Buch“ – Kapitel " + e.k, { gs: e.t ? [{ w: "sie", t: e.t }] : [], thema: e.k });
    return anhaengen(e); };
  // Änderungen werden als eigene Einträge angehängt (op: set/move/del auf ts) – so bleibt alles nachvollziehbar und verschlüsselt
  function aktuell() { var l = [], meta = {};
    buch.forEach(function (e) { if (e.op === "meta") { if (e.titel) meta.titel = e.titel; if (e.widmung != null) meta.widmung = e.widmung; return; }
      if (e.op) { var z = l.filter(function (x) { return x.ts === e.ref; })[0]; if (!z) return; if (e.op === "del") l.splice(l.indexOf(z), 1); if (e.op === "set") z.t = e.t; if (e.op === "move") z.k = e.k; return; }
      l.push({ k: e.k, t: e.t, a: e.a, ts: e.ts }); });
    l.meta = meta; return l; }
  window.buchAktuell = aktuell;
  window.buchInhalt = function () { var g = {}; aktuell().forEach(function (e) { if (e.t) (g[e.k] = g[e.k] || []).push(e.t); }); return g; };
  window.buchTon = function (k) { return aktuell().filter(function (e) { return e.a && (!k || e.k === k); }); };
  function anhaengen(e) { buch.push(e); schreiben("buch", buch); if (!tok() || !window.ECHT_GERAET) return Promise.resolve(true);
    return buchKey("encrypt").then(function (k) { var iv = crypto.getRandomValues(new Uint8Array(12)); return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(JSON.stringify(e))).then(function (c) {
      var ct = new Uint8Array(c), all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
      return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_buch", text: b64(all) }) }); }); }).then(function () { return true; }).catch(function () { return true; }); }
  window.buchAendern = function (kapitel, nr, aktion, text, neuK) {
    var l = aktuell().filter(function (e) { return e.k === kapitel && e.t; }); if (!l.length) return Promise.resolve({ ok: false, fehler: "In diesem Kapitel steht noch nichts." });
    var z = l[nr < 0 ? l.length + nr : nr - 1]; if (!z) return Promise.resolve({ ok: false, fehler: "Diesen Abschnitt gibt es nicht. Das Kapitel hat " + l.length + " Abschnitte." });
    var op = aktion === "loeschen" ? { op: "del", ref: z.ts, ts: Date.now() } : aktion === "verschieben" ? { op: "move", ref: z.ts, k: String(neuK || kapitel).slice(0, 60), ts: Date.now() } : { op: "set", ref: z.ts, t: String(text || "").trim().slice(0, 3000), ts: Date.now() };
    if (op.op === "set" && !op.t) return Promise.resolve({ ok: false, fehler: "Kein neuer Text." });
    if (window.verlauf) verlauf("buch", "Buch geändert: " + kapitel + " (" + (aktion || "aendern") + ")");
    return anhaengen(op).then(function () { if (cur === "buch") buchZeichnen(); return { ok: true }; }); };
  window.buchMeta = function (titel, widmung) { var e = { op: "meta", ts: Date.now() }; if (titel) e.titel = String(titel).slice(0, 80); if (widmung != null) e.widmung = String(widmung).slice(0, 300); return anhaengen(e).then(function () { if (cur === "buch") buchZeichnen(); }); };
  // ihre Stimme ins Buch: ein paar Sätze aufnehmen, die Kinder und Enkel noch in Jahrzehnten hören können
  window.buchStimme = function (kapitel) { if (!window.stimmeAufnehmen) return false; var k = kapitel || buchKap || "Meine Stimme";
    stimmeAufnehmen(null, "", function (url, dauer) { return buchSpeichern(k, "", url).then(function () { if (cur === "buch") buchZeichnen(); }); }); return true; };
  ACT.buchStimme = function () { buchStimme(buchKap); };
  window.buchKapitelNamen = function () { return KAPITEL.map(function (k) { return k[0]; }); };

  // Bildschirm „Mein Buch“
  var css = document.createElement("style");
  css.textContent = "#buch .bkap{display:block;padding:20px;margin:0 0 10px;border-radius:18px;background:#fff;border:2px solid #e7dccb;font:800 25px Figtree,sans-serif;color:#3b2314}#buch .bkap small{display:block;font:600 17px Figtree,sans-serif;color:#7a6a5a;margin-top:2px}" +
    "#buch .bseite{background:#fffdf7;border:2px solid #e7dccb;border-radius:20px;padding:22px 24px;font:500 25px/1.6 Georgia,serif;color:#2b1d12;box-shadow:0 4px 14px rgba(0,0,0,.08)}#buch .bseite p{margin:0 0 18px}" +
    "#buch .btitel{font:900 40px Fraunces,Georgia,serif;color:#3b2314;margin:4px 0 0}#buch .bunter{font:600 20px Figtree,sans-serif;color:#7a6a5a;margin:0 0 16px}#buch .bknoepfe{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}#buch .bknoepfe .big{margin:0!important}";
  document.head.appendChild(css);
  var sec = document.createElement("section"); sec.id = "buch"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="buchZurueck">← Zurück</div><div id="buchInhalt"></div>';
  var nach = document.getElementById("post") || document.querySelector(".screen:last-of-type"); nach.parentNode.insertBefore(sec, nach.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("buch");
  var buchKap = "";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function buchZeichnen() { var g = buchInhalt(), el = document.getElementById("buchInhalt");
    if (!buchKap) { var akt = aktuell(), n = akt.length, meta = akt.meta || {};
      el.innerHTML = '<div class="btitel">' + esc(meta.titel || "Mein Leben") + '</div>' + (meta.widmung ? '<div class="bunter" style="font-style:italic">' + esc(meta.widmung) + "</div>" : "") + '<div class="bunter">Mein Buch · ' + (n ? n + " Abschnitte" : "noch leer – erzählen Sie der KI einfach etwas") + "</div>" +
        '<div class="big" data-act="buchSchreiben" style="background:#15803d;margin-bottom:14px!important">✍️ Weiterschreiben mit der KI</div>' +
        KAPITEL.map(function (k) { var a = (g[k[0]] || []).length; return '<div class="bkap" data-act="buchKapitel" data-a="' + esc(k[0]) + '">' + esc(k[0]) + "<small>" + (a ? a + (a === 1 ? " Abschnitt" : " Abschnitte") : "noch nichts – antippen und erzählen") + "</small></div>"; }).join("") +
        buchPersonen().filter(function (p) { return !g[p.name]; }).map(function (p) { return '<div class="bkap" data-act="buchKapitel" data-a="' + esc(p.name) + '">' + esc(p.name) + "<small>noch nichts – antippen und erzählen</small></div>"; }).join("") +
        Object.keys(g).filter(function (k) { return !KAPITEL.some(function (x) { return x[0] === k; }); }).map(function (k) { return '<div class="bkap" data-act="buchKapitel" data-a="' + esc(k) + '">' + esc(k) + "<small>" + g[k].length + " Abschnitte</small></div>"; }).join("");
      return; }
    var t = g[buchKap] || [], tone = buchTon(buchKap);
    el.innerHTML = '<div class="btitel">' + esc(buchKap) + '</div><div class="bunter">aus „Mein Leben“</div>' +
      (tone.length ? tone.map(function (e, i) { return '<div class="big" data-act="buchHoeren" data-a="' + esc(e.a) + '" style="background:#0f766e;margin:0 0 10px!important">▶ Meine Stimme anhören (' + new Date(e.ts).toLocaleDateString("de-DE") + ")</div>"; }).join("") : "") +
      (t.length ? '<div class="bseite">' + t.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" : '<div class="bseite"><p>Dieses Kapitel ist noch leer. Tippen Sie unten auf „Erzählen“ – die KI fragt Sie, und zusammen schreiben Sie es auf.</p></div>') +
      '<div class="bknoepfe">' + (t.length ? '<div class="big" data-act="buchVorlesen" style="background:#6b3fa0">Vorlesen</div>' : "") + '<div class="big" data-act="buchSchreiben" style="background:#15803d">✍️ ' + (t.length ? "Weiterschreiben" : "Erzählen") + "</div></div>" +
      '<div class="big" data-act="buchStimme" style="background:#b45309">🎙 Meine Stimme ins Buch aufnehmen</div><div class="bunter" style="margin-top:6px">Ein paar Sätze in Ihrer eigenen Stimme – damit Kinder und Enkel Sie auch in vielen Jahren noch hören können.</div>'; window.scrollTo(0, 0); }
  ACT.buchHoeren = function (url) { if (window.tonSpielen) tonSpielen(url); };
  ACT.buchKapitel = function (k) { buchKap = k; buchZeichnen(); };
  ACT.buchZurueck = function () { if (buchKap) { buchKap = ""; buchZeichnen(); } else show("home"); };
  ACT.buchVorlesen = function () { var t = (buchInhalt()[buchKap] || []).join(" "); if (!t) return; if (!(window.kiVorlesen && kiVorlesen(buchKap + ". " + t)) && window.sag) sag(buchKap + ". " + t); };
  ACT.buchSchreiben = function () { try { if (window.kiMessung) kiMessung("angebot_chronik"); if (window.kiErzaehle) kiErzaehle(chronikAuftrag(buchKap || "")); } catch (e) {} };
  var _sB = show; show = function (id) { _sB(id); if (id === "buch") buchZeichnen(); };
})();
