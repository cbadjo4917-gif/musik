/* ---------- Familienwissen (verschlüsselt) und Muttis Lebens-Chronik ----------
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
  // Das Buch ist EIN Gesamtwerk, chronologisch erzählt. Die Kapitel sind nur die Lebensabschnitte;
  // wonach gefragt wird, ergibt sich aus dem Familienwissen (Menschen, Orte, Zeiten) – das ist das Grundgerüst.
  var KAPITEL = [
    ["Herkunft", ["Woher stammt Ihre Familie – was wissen Sie über Ihre Eltern und Großeltern?"]],
    ["Kindheit", ["Wo sind Sie aufgewachsen, und wie sah es da aus?", "Was haben Sie als Kind am liebsten gespielt?"]],
    ["Jugend", ["Wie war Ihre Schulzeit?", "Was haben Sie als junge Frau gern gemacht?"]],
    ["Werner und die ersten gemeinsamen Jahre", ["Wie haben Sie Werner kennengelernt?", "Wie war Ihre erste gemeinsame Wohnung?"]],
    ["Die Kinder", ["Wie war es, als die Kinder klein waren?"]],
    ["Die mittleren Jahre", ["Wie sah Ihr Alltag aus, als die Kinder größer wurden?"]],
    ["Reisen und Ferien", ["Wohin ging es früher in die Ferien?"]],
    ["Die späteren Jahre", ["Wie war die Zeit, als Sie und Werner wieder zu zweit waren?"]],
    ["Heute", ["Wie geht es Ihnen heute – was ist Ihnen jetzt wichtig?"]],
    ["Was ich weitergeben möchte", ["Was möchten Sie Ihren Enkeln fürs Leben mitgeben?"]]
  ];

  /* Fragenfäden: eine leichte, bildhafte Einstiegsfrage und kleine Nachfragen, die sich fast von selbst beantworten.
     [Thema, Lebensabschnitt, Fragen, Monate (0 = Januar) – dann bevorzugt]. Namen der Familie stehen hier bewusst nicht,
     die setzt der Butler aus dem verschlüsselten Familienwissen ein. */
  var FAEDEN = [
    ["Weihnachten", "Kindheit", ["Welches Weihnachten ist das erste, an das Sie sich erinnern?", "Wo war das?", "Wer war alles dabei?", "Waren Ihre Großeltern auch da?", "Was gab es zu essen?", "Wurde gesungen?", "Erinnern Sie sich an ein Geschenk?"], [10, 11]],
    ["Weihnachten mit den eigenen Kindern", "Die Kinder", ["Wer hat bei Ihnen den Baum geschmückt?", "Wann war Bescherung?", "Kam auch Besuch aus der Familie?", "Was haben sich die Kinder am meisten gewünscht?"], [10, 11]],
    ["Silvester", "Jugend", ["Wie haben Sie früher Silvester gefeiert?", "Waren Sie tanzen?", "Mit wem?", "Was hatten Sie an?"], [11, 0]],
    ["Winter", "Kindheit", ["Sind Sie als Kind Schlitten gefahren?", "Wo war der Hügel?", "Wer war dabei?", "Wie wurde es danach zu Hause wieder warm?"], [0, 1]],
    ["Ostern", "Kindheit", ["Wie haben Sie als Kind Ostern gefeiert?", "Wo wurden die Eier versteckt?", "Wer hat mitgesucht?", "Kamen die Großeltern dazu?", "Gab es etwas Besonderes zu essen?"], [2, 3]],
    ["Geburtstag", "Kindheit", ["Wie wurde Ihr Geburtstag gefeiert, als Sie klein waren?", "Gab es einen Kuchen, und wer hat ihn gebacken?", "Wer durfte kommen?"], [4]],
    ["Sommer", "Reisen und Ferien", ["Wohin ging es im Sommer?", "Wie sind Sie dorthin gekommen?", "Wer fuhr mit?", "Haben Sie dort gebadet?"], [5, 6, 7]],
    ["Großeltern", "Herkunft", ["Haben Sie Ihre Großeltern noch gekannt?", "Wo haben sie gewohnt?", "Wie oft waren Sie dort?", "Wonach roch es bei ihnen?"]],
    ["Die Eltern", "Herkunft", ["Was hat Ihr Vater gearbeitet?", "Was konnte Ihre Mutter besonders gut?", "Wem von beiden sind Sie ähnlicher?"]],
    ["Zuhause als Kind", "Kindheit", ["Wo haben Sie als Kind geschlafen?", "Hatten Sie das Zimmer für sich?", "Wie wurde geheizt?", "Was sah man aus dem Fenster?"]],
    ["Sonntage", "Kindheit", ["Was gab es bei Ihnen sonntags zu essen?", "Wer saß mit am Tisch?", "Was haben Sie nachmittags gemacht?"]],
    ["Schule", "Jugend", ["Wie kamen Sie zur Schule, zu Fuß?", "Mit wem sind Sie gegangen?", "Welchen Lehrer haben Sie nicht vergessen?", "Was mochten Sie am liebsten?"]],
    ["Freundinnen", "Jugend", ["Wer war Ihre beste Freundin?", "Wie haben Sie sich kennengelernt?", "Was haben Sie zusammen angestellt?"]],
    ["Tanzen", "Jugend", ["Wo sind Sie tanzen gegangen?", "Was wurde gespielt?", "Wer hat Sie nach Hause gebracht?"]],
    ["Kennenlernen", "Werner und die ersten gemeinsamen Jahre", ["Wo haben Sie Werner zum ersten Mal gesehen?", "Wer hat wen angesprochen?", "Was hat Ihnen an ihm gefallen?", "Was haben Ihre Eltern gesagt?"]],
    ["Hochzeit", "Werner und die ersten gemeinsamen Jahre", ["Wo haben Sie geheiratet?", "Wie sah Ihr Kleid aus?", "Wer war dabei?", "Wie war das Wetter?"]],
    ["Erste Wohnung", "Werner und die ersten gemeinsamen Jahre", ["Wo war Ihre erste gemeinsame Wohnung?", "Wie viele Zimmer hatte sie?", "Welches Möbelstück haben Sie zuerst gekauft?"]],
    ["Als die Kinder klein waren", "Die Kinder", ["Was haben die Kinder am liebsten gespielt?", "Wer war der größte Frechdachs?", "Was haben Sie ihnen abends vorgesungen?"]],
    ["Alltag", "Die mittleren Jahre", ["Wie fing bei Ihnen ein ganz normaler Tag an?", "Wo haben Sie eingekauft?", "Was haben Sie am liebsten gekocht?"]],
    ["Besuch", "Die mittleren Jahre", ["Wer kam bei Ihnen oft zu Besuch?", "Wann haben Sie sich gesehen – nur zu Festen oder auch zwischendurch?", "Was haben Sie dann gemacht?"]],
    ["Wieder zu zweit", "Die späteren Jahre", ["Was haben Sie und Werner gemacht, als die Kinder aus dem Haus waren?", "Wohin sind Sie zusammen gefahren?", "Worüber haben Sie beide gelacht?"]],
    ["Enkel", "Die späteren Jahre", ["Was haben Sie mit den Enkeln am liebsten gemacht?", "Was gab es bei Ihnen immer zu essen?"]],
    ["Heute", "Heute", ["Was ist heute das Schönste an Ihrem Tag?", "Worüber haben Sie zuletzt gelacht?"]],
    ["Für die Enkel", "Was ich weitergeben möchte", ["Welchen Rat hätten Sie selbst gern früher gehört?", "Von wem haben Sie am meisten gelernt?"]]
  ];
  // nächster Faden: passt zum gewählten Kapitel, sonst zur Jahreszeit; am längsten nicht gefragte zuerst
  function fadenNaechster(kapitel) {
    var war = lesen("buchFaeden", {}), mon = new Date().getMonth(), l = FAEDEN.filter(function (f) { return kapitel ? f[1] === kapitel : !f[3] || f[3].indexOf(mon) > -1; });
    if (!l.length) return null;
    l = l.map(function (f, i) { return { f: f, z: (war[f[0]] || 0), i: i, s: f[3] && f[3].indexOf(mon) > -1 ? 0 : 1 }; }).sort(function (a, b) { return a.z - b.z || a.s - b.s || a.i - b.i; });
    var f = l[0].f; war[f[0]] = Date.now(); schreiben("buchFaeden", war); return f; }
  var FRAGEART = "Alle genannten Fragen sind nur BEISPIELE für die Art zu fragen, keine Liste zum Abarbeiten: Denk dir selbst immer neue aus, die genau zu ihr, zu ihrer Familie und zu dem passen, was sie gerade gesagt hat – über alles im Leben: Menschen, Orte, Feste, Arbeit, Essen, Kleidung, Musik, Tiere, Reisen, Nachbarn, Streiche, Alltag. Wiederhole keine Frage. " +
    "So fragst du: kurz, konkret und bildhaft, sodass ihr sofort etwas vor Augen steht. Immer nur EINE Frage, dann warten und zuhören. " +
    "Gut sind: Wo war das? Wer war dabei? Waren die Großeltern auch da? Kam jemand dazu, oder habt ihr euch da nie gesehen? Was gab es zu essen? Wann hat sie einen bestimmten Menschen immer gesehen? " +
    "Nimm dafür die Namen aus dem Familienwissen und frag nach diesen Menschen (außer nach denen, die du laut Familie nicht ansprechen sollst). " +
    "Vermeide große, allgemeine Fragen wie „Wie war Ihre Kindheit?“ oder „Erzählen Sie mal“. Weiß sie etwas nicht mehr, ist das nicht schlimm: Sag das freundlich und stell eine leichtere Frage, nie abfragen oder verbessern. " +
    "Sprich sie so an wie sonst auch (du oder Sie). ";
  window.butlerFrageart = function () { return FRAGEART; };

  function lesen(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function schreiben(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // Menschen, über die sie im Buch erzählen soll – stehen verschlüsselt im Familienwissen als Zeilen „Buch: Name | Hinweis für die KI“
  window.buchPersonen = function () { var l = [];
    var re = /Buch:\s*([^|\n]+?)\s*(?:\|\s*([^\n]*?))?\s*(?=Buch:|\n|$)/gi, m;   // auch wenn Zeilenumbrüche beim Einfügen verloren gingen
    while ((m = re.exec(String(wissen || "")))) { var n = m[1].trim(); if (n && !l.some(function (x) { return x.name === n; })) l.push({ name: n.slice(0, 60), hinweis: (m[2] || "").trim() }); }
    return l; };
  window.chronikNaechste = function (kapitel) {
    var f = fadenNaechster(kapitel) || [kapitel, kapitel, ["Woran denken Sie bei „" + kapitel + "“ zuerst?", "Wo war das?", "Wer war dabei?", "Wann ungefähr war das?"]]; window.__chronikThema = kapitel || f[1];
    var selbst = !kapitel && schreibZahl() % 2 === 0, war = lesen("buchFaeden", {});
    if (selbst) { delete war[f[0]]; schreiben("buchFaeden", war); }   // nur Ersatz, noch nicht wirklich gefragt
    return { thema: kapitel || f[1], faden: f[0], frage: f[2][0], nachfragen: f[2].slice(1), art: FRAGEART, frei: !!wissen, selbst: selbst, gefragt: Object.keys(war).join(", ") }; };
  function schreibZahl() { var n = lesen("chronikNr", 0) + 1; schreiben("chronikNr", n); return n; }   // jedes zweite Mal sucht der Butler den Faden ganz selbst aus

  window.chronikAuftrag = function (thema) {
    var c = chronikNaechste(thema || "");
    if (window.kiGanzOhr) kiGanzOhr(60);
    var n = buchAnzahl();
    return "(Du schreibst mit ihr zusammen ein ECHTES BUCH: ihre Lebensgeschichte „Mein Leben“, Kapitel für Kapitel – es wird wirklich aufgeschrieben, sie kann es jederzeit unter „Mein Buch“ ansehen und sich vorlesen lassen, und die Familie bekommt es später gedruckt. " +
      (n ? "Es hat schon " + n + " Abschnitte. " : "Es ist noch ganz neu – heute beginnt es. ") +
      (n ? "Keine lange Einleitung – höchstens ein halber Satz, dann gleich die erste Frage. " : "Sag ihr in einem Satz, dass Johannes und die Enkel sich sehr darüber freuen werden, dann gleich die erste Frage. ") + "Das Buch ist EIN zusammenhängendes Werk, chronologisch erzählt; Lebensabschnitte: " + KAPITEL.map(function (x) { return x[0]; }).join(", ") + ". " +
      (c.selbst ? "Such dir heute selbst einen Faden aus, nach dem noch nie gefragt wurde – am liebsten aus dem Familienwissen (ein Mensch, ein Ort, eine Zeit) oder aus etwas, das sie neulich erwähnt hat. Schon dran waren: " + c.gefragt + ". Fällt dir nichts ein, nimm diesen: " : "") +
      "Faden für heute: „" + c.faden + "“ (Lebensabschnitt „" + c.thema + "“). Eine mögliche erste Frage: „" + c.frage + "“ " +
      (c.nachfragen.length ? "Mögliche weitere: " + c.nachfragen.join(" ") + " " : "") +
      "Steht zu diesem Faden schon etwas im Buch, frag nicht dasselbe noch einmal, sondern nach dem, was noch fehlt. Erzählt sie von etwas anderem, geh mit – ihr Faden geht vor. " + FRAGEART +
      "Folge den Hinweisen der Familie (wen du nicht ansprechen sollst, was unsicher ist, wie etwas eingeleitet werden soll). " +
      "Sie soll nicht bei null anfangen müssen: Weißt du zu dem Faden schon etwas (Familienwissen, bisherige Abschnitte), sag es in einem halben Satz vor der Frage dazu. Erfinde nichts: Was du nicht weißt, sag als Frage, nicht als Tatsache. " +
      "Hör geduldig und lange zu, unterbrich nicht. Nach vier, fünf solchen kleinen Fragen, wenn sie im Erzählen ist, geh behutsam tiefer, wieder einzeln: Wie war das für sie? Worauf hat sie sich gefreut? Was war schwer? Wer war ihr damals wichtig, und warum? Was denkt sie heute darüber? " +
      "Frag mit Wärme und echtem Interesse, nicht wie ein Fragebogen; greif ihre eigenen Worte auf. Wird es traurig, sei still und mitfühlend und dräng nicht weiter. Will sie nicht tiefer, ist das in Ordnung. " +
      "Das Wesentliche (Gefühle, Bedeutung, Lehren) gehört mit in den Abschnitt. " +
      "Dann schreib daraus einen schönen Buch-Abschnitt in IHRER Ich-Form und mit ihren Worten (4 bis 10 Sätze, nichts dazuerfinden), lies ihn ihr vor und frag: „Soll das so in Ihr Buch?“ Bei Ja ruf buch_abschnitt_speichern auf (bei Änderungswunsch erst anpassen). " +
      "Sag danach stolz, dass der Abschnitt jetzt in ihrem Buch steht. " +
      "Sei auch die Lektorin: Mach aktiv Vorschläge zur Struktur – in welchen Lebensabschnitt eine Erzählung gehört, wo im Buch noch Lücken sind (Menschen, Orte, Zeiten aus dem Familienwissen, über die noch nichts steht) und womit es als Nächstes weitergehen könnte – das Buch bleibt ein zusammenhängendes Werk, neue Kapitel nur, wenn etwas wirklich nirgends hineinpasst. Bisher: " + buchUeberblick() + ". " +
      "Sprachaufnahme: Schlag ihr in jedem Gespräch EINMAL vor, etwas mit ihrer eigenen Stimme aufzunehmen – am besten direkt nach einer schönen oder bewegenden Stelle, passend zu dem, was sie gerade erzählt hat, " +
      "z. B. „Möchten Sie das noch einmal mit Ihren eigenen Worten aufsprechen? Dann können die Enkel später Ihre Stimme dazu hören.“ oder einen kurzen Gruß an die Enkel. Sagt sie ja, ruf buch_stimme_aufnehmen auf. " +
      "Sagt sie nein oder gar nichts dazu, ist das völlig egal: nicht nachhaken, nicht wiederholen, einfach normal weitermachen.)";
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
    var leer = KAPITEL.map(function (k) { return k[0]; }).filter(function (k) { return !g[k]; }); return (l.length ? "geschrieben: " + l.join(", ") : "noch nichts geschrieben") + (leer.length ? "; noch leer: " + leer.join(", ") : "") + (buchTon().length ? "; Stimmaufnahmen: " + buchTon().length : "; noch keine Stimmaufnahme"); }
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
      var body = JSON.stringify({ an: "_buch", text: b64(all) });
      return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: body })
        .then(function (r) { if (r.ok) return r; return fetch(SUPA_URL + "/functions/v1/kiassist?speichern=1", { method: "POST", headers: { "Content-Type": "application/json", "x-fam": tok() }, body: body }); }); }); }).then(function () { return true; }).catch(function () { return true; }); }   // nimmt die Tabelle es nicht direkt, über den Server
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
        '<div class="bknoepfe" style="margin:0 0 14px"><div class="big" data-act="buchSchreiben" style="background:#15803d">✍️ Erinnerungen festhalten</div>' + (n ? '<div class="big" data-act="buchAllesVorlesen" style="background:#6b3fa0">🔊 Vorlesen</div>' : '<div class="big" data-act="buchHilfe" style="background:#6b3fa0">❓ Wie geht das?</div>') + "</div>" +
        KAPITEL.map(function (k) { var a = (g[k[0]] || []).length; return '<div class="bkap" data-act="buchKapitel" data-a="' + esc(k[0]) + '">' + esc(k[0]) + "<small>" + (a ? a + (a === 1 ? " Abschnitt" : " Abschnitte") : "noch nichts – antippen und erzählen") + "</small></div>"; }).join("") +
        Object.keys(g).filter(function (k) { return !KAPITEL.some(function (x) { return x[0] === k; }); }).map(function (k) { return '<div class="bkap" data-act="buchKapitel" data-a="' + esc(k) + '">' + esc(k) + "<small>" + g[k].length + " Abschnitte</small></div>"; }).join("");
      return; }
    var t = g[buchKap] || [], tone = buchTon(buchKap);
    el.innerHTML = '<div class="btitel">' + esc(buchKap) + '</div><div class="bunter">aus „Mein Leben“</div>' +
      (tone.length ? tone.map(function (e, i) { return '<div class="big" data-act="buchHoeren" data-a="' + esc(e.a) + '" style="background:#0f766e;margin:0 0 10px!important">▶ Meine Stimme anhören (' + new Date(e.ts).toLocaleDateString("de-DE") + ")</div>"; }).join("") : "") +
      (t.length ? '<div class="bseite">' + t.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>" : '<div class="bseite"><p>Dieses Kapitel ist noch leer. Tippen Sie unten auf „Erzählen“ – die KI fragt Sie, und zusammen schreiben Sie es auf.</p></div>') +
      '<div class="bknoepfe">' + (t.length ? '<div class="big" data-act="buchVorlesen" style="background:#6b3fa0">Vorlesen</div>' : "") + '<div class="big" data-act="buchSchreiben" style="background:#15803d">✍️ ' + (t.length ? "Weiterschreiben" : "Erzählen") + "</div></div>" +
      '<div class="big" data-act="buchStimme" style="background:#b45309">🎙 Meine Stimme ins Buch aufnehmen</div><div class="bunter" style="margin-top:6px">Ein paar Sätze in Ihrer eigenen Stimme – damit Kinder und Enkel Sie auch in vielen Jahren noch hören können.</div>'; window.scrollTo(0, 0); }
  ACT.buchAllesVorlesen = function () { var g = buchInhalt(), t = Object.keys(g).map(function (k) { return k + ". " + g[k].join(" "); }).join(" "); if (!t) return; if (!(window.kiVorlesen && kiVorlesen(t.slice(0, 4000))) && window.sag) sag(t.slice(0, 4000)); };
  ACT.buchHilfe = function () { var s = "Ganz einfach: Tippen Sie auf „Erinnerungen festhalten“ und erzählen Sie mir etwas aus Ihrem Leben. Ich schreibe es für Sie auf und lese es Ihnen vor. Wenn es Ihnen gefällt, sagen Sie ja – dann steht es in Ihrem Buch."; if (!(window.kiVorlesen && kiVorlesen(s)) && window.sag) sag(s); };
  ACT.buchHoeren = function (url) { if (window.tonSpielen) tonSpielen(url); };
  ACT.buchKapitel = function (k) { buchKap = k; buchZeichnen(); };
  ACT.buchZurueck = function () { if (buchKap) { buchKap = ""; buchZeichnen(); } else if (!(window.wegZurueck && wegZurueck())) show(document.getElementById("m_familie") ? "m_familie" : "home"); };   // das Buch steht jetzt unter „Familie“
  ACT.buchVorlesen = function () { var t = (buchInhalt()[buchKap] || []).join(" "); if (!t) return; if (!(window.kiVorlesen && kiVorlesen(buchKap + ". " + t)) && window.sag) sag(buchKap + ". " + t); };
  ACT.buchSchreiben = function () { try { if (window.kiMessung) kiMessung("angebot_chronik"); if (window.kiErzaehle) kiErzaehle(chronikAuftrag(buchKap || ""), true, true); } catch (e) {} };   // sie hat selbst getippt – die KI darf anfangen
  var _sB = show; show = function (id) { _sB(id); if (id === "buch") buchZeichnen(); };
})();
