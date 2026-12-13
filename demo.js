/* ---------- Vorführversion ----------
   Echte Daten (Post, Fotos, Familie, Konto) bekommen nur Muttis iPad (nahbei-App) und Geräte der Familie mit Zugangscode.
   Alle anderen – etwa wer den Link geschickt bekommen hat – sehen eine Vorführversion mit erfundener Familie,
   und nichts wird an die Familie gesendet (keine Antworten, kein Status, keine Nutzung). */
(function () {
  // ?demo=1 erzwingt die Vorführung auch auf Geräten der Familie (bleibt für diesen Tab bestehen).
  // Dann bekommt die Vorführung einen eigenen Speicherbereich: der Zugangscode und alles Echte auf dem Gerät bleiben unberührt und unsichtbar.
  var erzwungen = false; try { if (/[?&]demo=1/.test(location.search)) sessionStorage.setItem("nahbeiDemo", "1"); if (/[?&]demo=0/.test(location.search)) sessionStorage.removeItem("nahbeiDemo"); erzwungen = sessionStorage.getItem("nahbeiDemo") === "1"; } catch (e) {}
  if (erzwungen && !window.NAHBEI_APP) { try { var LS = window.localStorage, P = Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem;
      P.getItem = function (k) { return g.call(this, this === LS ? "demo:" + k : k); };
      P.setItem = function (k, v) { return s.call(this, this === LS ? "demo:" + k : k, v); };
      P.removeItem = function (k) { return r.call(this, this === LS ? "demo:" + k : k); }; } catch (e) {} }
  var hatCode = false; try { hatCode = !!(localStorage.getItem("postToken") || localStorage.getItem("famToken")); } catch (e) {}
  window.ECHT_GERAET = !!window.NAHBEI_APP;               // zählt im Cockpit als Muttis Gerät
  window.DEMO = !window.NAHBEI_APP && (!hatCode || erzwungen);
  if (!window.DEMO) return;
  if (!erzwungen) try { Object.keys(localStorage).forEach(function (k) { if (/^pj_|^telnums$|^postGong$|^seenBy$/.test(k)) localStorage.removeItem(k); }); } catch (e) {}

  function z(n) { return ("0" + n).slice(-2); }
  function stempel(tageZurueck, h, m) { var d = new Date(); d.setDate(d.getDate() - tageZurueck); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + " " + z(h) + "-" + z(m) + "-00"; }
  var KONTAKTE = { mutti: { name: "Mutti" }, anna: { name: "Anna" }, peter: { name: "Peter" }, lena: { name: "Lena" } };
  var POST = [
    [3, 10, 12, "peter", { type: "text", text: "Guten Morgen, Mama! Ich hoffe, du hast gut geschlafen. Am Sonntag komme ich mit Kuchen vorbei." }],
    [2, 16, 40, "anna", { type: "foto", foto: "bilder/demo-see.svg", text: "Spaziergang am See – das Wetter war herrlich!" }],
    [2, 17, 5, "mutti", { type: "text", text: "Wie schön! Da wäre ich gern dabei gewesen." }],
    [1, 9, 30, "lena", { type: "foto", foto: "bilder/demo-kuchen.svg", text: "Ich habe deinen Apfelkuchen nachgebacken – genau wie deiner! 🍎" }],
    [1, 11, 2, "lena", { type: "video", video: "e68h3Qwm2OA", vtitle: "Weihnachtliche Musik", text: "Das hat mir so gut gefallen – hör mal rein." }],
    [0, 8, 15, "anna", { type: "foto", foto: "bilder/demo-blumen.svg", text: "Blumen vom Markt, die erinnern mich an deinen Garten." }],
    [0, 9, 40, "peter", { type: "text", text: "Denk dran: Heute Nachmittag ist Sitzgymnastik. Viel Spaß!" }]
  ].map(function (p) { var name = stempel(p[0], p[1], p[2]) + " " + p[3] + "-demo.json", o = p[4]; o.from = p[3]; o.to = p[3] === "mutti" ? "anna" : "mutti"; return { name: name, j: o }; });
  var GELD = { bank: "Meine Bank", kontoart: "Girokonto", inhaber: "Beispiel", iban_ende: "1234", kontostand: 2350.4, stand: new Date(Date.now() - 2 * 3600000).toISOString(), von: "Familie",
    eingaenge: [{ name: "Rente", betrag: 1450, tag: 1 }], ausgaben: [{ name: "Wohnen", betrag: 980, tag: 3 }, { name: "Telefon", betrag: 15, tag: 5 }, { name: "Zeitung", betrag: 32, tag: 10 }] };

  function bild(art) {
    var s = { see: '<rect width="800" height="600" fill="#bfe3f5"/><circle cx="620" cy="140" r="70" fill="#ffd66b"/><path d="M0 330 L180 200 L330 320 L470 180 L640 300 L800 220 V600 H0Z" fill="#6c9a6a"/><rect y="380" width="800" height="220" fill="#4f8fbf"/><path d="M80 470h200M380 520h260M120 560h160" stroke="#d6ecf8" stroke-width="6" stroke-linecap="round"/>',
      kuchen: '<rect width="800" height="600" fill="#f6ead7"/><ellipse cx="400" cy="430" rx="300" ry="70" fill="#fff"/><path d="M150 300 h500 v120 a250 50 0 0 1 -500 0z" fill="#d9a35b"/><ellipse cx="400" cy="300" rx="250" ry="55" fill="#e8b86d"/><g fill="#c0392b"><circle cx="300" cy="295" r="16"/><circle cx="380" cy="280" r="16"/><circle cx="460" cy="300" r="16"/><circle cx="520" cy="285" r="16"/></g>',
      blumen: '<rect width="800" height="600" fill="#eef5e8"/><path d="M340 600 L380 330 M400 600 L400 300 M460 600 L420 330" stroke="#4d7c3a" stroke-width="10"/><g fill="#e8577d"><circle cx="370" cy="300" r="55"/><circle cx="440" cy="280" r="60" fill="#f3a73b"/><circle cx="400" cy="230" r="58" fill="#c94b9a"/></g><rect x="300" y="430" width="200" height="170" rx="20" fill="#7aa4c8"/>' }[art] || "";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">' + s + "</svg>";
  }
  function antwort(body, typ, status) { return Promise.resolve(new Response(typeof body === "string" ? body : JSON.stringify(body), { status: status || 200, headers: { "Content-Type": typ || "application/json" } })); }
  function liste(dir, namen) { return namen.map(function (n) { return { type: "file", name: n, path: dir + "/" + n }; }); }

  var _fetch = window.fetch.bind(window);
  window.fetch = function (input, opt) {
    var url = typeof input === "string" ? input : (input && input.url) || "", m = (opt && opt.method || "GET").toUpperCase();
    if (/musik-post/.test(url)) {   // Familien-Daten: erfunden
      var pfad = decodeURIComponent(url.replace(/^.*musik-post\/(contents\/|main\/)?/, "").replace(/[?#].*$/, ""));
      if (m !== "GET") return antwort({ content: {} }, null, 201);
      if (pfad === "index.json") return antwort({ post: POST.map(function (p) { return p.name; }), kontakte: Object.keys(KONTAKTE).map(function (k) { return k + ".json"; }) });
      if (pfad === "kontakte") return antwort(liste("kontakte", Object.keys(KONTAKTE).map(function (k) { return k + ".json"; })));
      if (pfad === "post") return antwort(liste("post", POST.map(function (p) { return p.name; })));
      var k = /^kontakte\/(\w+)\.json$/.exec(pfad); if (k && KONTAKTE[k[1]]) return antwort(KONTAKTE[k[1]]);
      var p = POST.filter(function (x) { return "post/" + x.name === pfad; })[0]; if (p) return antwort(p.j);
      var b = /^bilder\/demo-(\w+)\.svg$/.exec(pfad); if (b) return antwort(bild(b[1]), "image/svg+xml");
      if (pfad === "geld.json") return antwort(GELD);
      return antwort({ message: "Not Found" }, null, 404);
    }
    if (/supabase\.co\/(rest|storage)\/v1\//.test(url)) {   // nichts an die Familie senden, nichts von ihr holen
      if (m === "GET" || m === "HEAD") return antwort([]);
      return antwort([], null, 201);
    }
    if (/^geld\.json/.test(url)) return antwort(GELD);
    return _fetch(input, opt);
  };
  document.addEventListener("DOMContentLoaded", function () {
    var v = document.getElementById("hVersion"); if (v) setTimeout(function () { v.textContent = "Vorführversion · " + v.textContent; }, 0);
  });
})();
