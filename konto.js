/* ---------- Konto: wirkt wie eine echte Banking-App ----------
   Das echte Konto darf nicht angebunden werden. Jo spiegelt den Stand im Cockpit (privates Daten-Repo),
   hier wird er so dargestellt, wie Mutti es von einer Bank kennt: Kontokarte, Umsätze mit Buchungsart und Saldo,
   Daueraufträge und Lastschriften, darunter die Reichweite. Eigene Gestaltung, kein Logo einer echten Bank. */
(function () {
  var css = document.createElement("style");
  css.textContent =
    "#geld .kb2{max-width:760px;margin:0 auto;text-align:left;font-family:Figtree,system-ui,sans-serif;color:#1f2937}" +
    "#geld .kbar{display:flex;align-items:center;gap:12px;background:#b3121b;color:#fff;border-radius:16px 16px 0 0;padding:14px 18px}" +
    "#geld .kbar .kic{width:40px;height:40px;flex:none;border-radius:10px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}" +
    "#geld .kbar .kic svg{width:26px;height:26px}#geld .kbar b{font-size:22px;font-weight:800;letter-spacing:.2px;flex:1;min-width:0}#geld .kbar small{font-size:15px;opacity:.85;white-space:nowrap}" +
    "#geld .kkarte{background:linear-gradient(160deg,#fff,#f6f7f9);border:1px solid #e5e7eb;border-top:0;border-radius:0 0 16px 16px;padding:16px 18px 14px;box-shadow:0 4px 14px rgba(0,0,0,.08);margin-bottom:14px}" +
    "#geld .kkopf{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}#geld .kart{font-size:20px;font-weight:800}#geld .kinh{font-size:16px;color:#6b7280}" +
    "#geld .kiban{font-size:17px;color:#6b7280;letter-spacing:1px;margin-top:2px;font-variant-numeric:tabular-nums}" +
    "#geld .ksal{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:12px;flex-wrap:wrap}#geld .ksal span{font-size:18px;color:#4b5563}" +
    "#geld .ksal b{font-size:44px;font-weight:800;letter-spacing:-.5px;font-variant-numeric:tabular-nums;line-height:1}#geld .ksal b.neg{color:#b91c1c}" +
    "#geld .kstand{display:flex;align-items:center;gap:8px;margin-top:12px;padding:9px 12px;border-radius:10px;background:#f0f6ff;color:#1e3a5f;font-size:16px;line-height:1.3}" +
    "#geld .kmsp{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 12px 4px}@media(max-width:520px){#geld .kmsp{grid-template-columns:1fr}}" +
    "#geld .kmc{border-radius:14px;padding:10px 12px}#geld .kmin{background:#ecfdf3;color:#14532d}#geld .kmout{background:#fef2f2;color:#7f1d1d}" +
    "#geld .kmt{font-size:20px;font-weight:900;margin-bottom:6px}#geld .kmz,#geld .kms{display:flex;justify-content:space-between;gap:8px;font-size:18px;padding:4px 0}#geld .kmz b{white-space:nowrap}" +
    "#geld .kms{border-top:2px solid currentColor;margin-top:4px;padding-top:6px;font-weight:900;font-size:20px}" +
    "#geld .kmrest{display:flex;justify-content:space-between;align-items:center;margin:8px 12px 12px;padding:12px 14px;border-radius:14px;background:#15803d;color:#fff;font-size:20px;font-weight:800}#geld .kmrest b{font-size:26px;white-space:nowrap}#geld .kmrest.neg{background:#b91c1c}" +
    "#geld .calc .cbil{display:none}" +
    "#geld .kstand.alt{background:#fff7e6;color:#7a4b00}#geld .kstand i{font-style:normal;font-size:20px}" +
    "#geld .kblock{background:#fff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;margin-bottom:14px;box-shadow:0 2px 8px rgba(0,0,0,.06)}" +
    "#geld .khead{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;font-size:18px;font-weight:800;color:#374151;border-bottom:1px solid #eef0f3;background:#fafafa}" +
    "#geld .khead small{font-weight:600;color:#6b7280;font-size:15px}" +
    "#geld .kmon{position:sticky;top:0;z-index:1;background:#f3f4f6;font-size:16px;font-weight:800;color:#4b5563;padding:7px 18px;text-transform:uppercase;letter-spacing:.4px}" +
    "#geld .kums{overflow:hidden}" +
    "#geld .kueb{display:block;width:100%;margin:0 0 14px;padding:22px;border:0;border-radius:18px;background:#b91c1c;color:#fff;font:800 28px Figtree,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,.15)}" +
    "#ueb{position:fixed;inset:0;z-index:8000;background:#f4f1ec;display:none;flex-direction:column;padding:calc(env(safe-area-inset-top) + 14px) 18px 18px;overflow:hidden}#ueb.on{display:flex}" +
    "#ueb h2{font:900 32px Fraunces,Georgia,serif;margin:6px 0 12px;color:#3b2314}#ueb .uwer{display:grid;grid-template-columns:1fr 1fr;gap:12px}#ueb .uwer div{background:#fff;border:3px solid #d6cfc4;border-radius:18px;padding:22px 10px;font:800 25px Figtree,sans-serif;text-align:center}" +
    "#ueb .ubetrag{background:#fff;border:3px solid #b91c1c;border-radius:18px;padding:16px;text-align:center;font:900 52px Figtree,sans-serif;margin-bottom:12px}#ueb .uan{font:700 22px Figtree,sans-serif;text-align:center;margin-bottom:10px}" +
    "#ueb .utast{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;flex:1;max-height:46vh}#ueb .utast div{background:#fff;border:2px solid #d6cfc4;border-radius:16px;font:800 38px Figtree,sans-serif;display:flex;align-items:center;justify-content:center}" +
    "#ueb .uknopf{margin-top:12px;padding:22px;border-radius:18px;text-align:center;font:900 30px Figtree,sans-serif;color:#fff;background:#15803d}#ueb .uknopf.aus{background:#9ca3af}#ueb .uzu{padding:14px;border-radius:16px;text-align:center;font:800 22px Figtree,sans-serif;background:#e7e0d6;margin-top:10px}" +
    "#ueb .uok{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font:800 28px Figtree,sans-serif;line-height:1.4}#ueb .uok b{font-size:90px;color:#15803d}" +
    "#geld .kxz{display:grid;grid-template-columns:62px minmax(0,1fr) auto;gap:4px 12px;padding:12px 18px;border-bottom:1px solid #f1f2f4;align-items:start}" +
    "#geld .kxz .kxd{font-size:17px;font-weight:800;color:#6b7280;padding-top:2px;font-variant-numeric:tabular-nums}" +
    "#geld .kxz .kxn{font-size:20px;font-weight:700;line-height:1.25;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto}" +
    "#geld .kxz .kxv{font-size:15px;color:#6b7280;font-weight:600;display:block;margin-top:2px}" +
    "#geld .kxz .kxb{text-align:right;font-size:20px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}#geld .kxz .kxb.in{color:#15803d}" +
    "#geld .kxz .kxs{display:block;font-size:14px;font-weight:600;color:#9ca3af;margin-top:3px}" +
    "#geld .kfuss{font-size:14px;color:#6b7280;padding:10px 18px 12px;line-height:1.35}" +
    "#geld .kda .kxz{grid-template-columns:minmax(0,1fr) auto}" +
    "#geld .bank.calc{border-radius:16px}body:has(#fback.on) #geld > .big.back{display:none}";
  document.head.appendChild(css);

  var HAUS = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3 20h18"/></svg>';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function tt(d) { return ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "."; }
  function buchungsart(u) {
    if (u.art) return u.art;
    var n = (u.n || "").toLowerCase();
    if (u.b >= 0) return /rente|versorgung/.test(n) ? "Rentenzahlung" : /versicherung|kasse/.test(n) ? "Gutschrift" : "Überweisung (Eingang)";
    return /kursana|miete|heim/.test(n) ? "Lastschrift" : "Kartenzahlung";
  }
  function umsaetze(g) {
    if (g.umsaetze && g.umsaetze.length) return g.umsaetze.map(function (u) { return { d: new Date(u.datum), n: u.name, b: Number(u.betrag) || 0, art: u.art, z: u.zweck }; }).filter(function (u) { return !isNaN(u.d); });
    var l = [], heute = isNaN(new Date(g.stand)) ? new Date() : new Date(g.stand);
    for (var m = 0; m < 4; m++) {
      var mon = new Date(heute.getFullYear(), heute.getMonth() - m, 1);
      (g.eingaenge || []).forEach(function (x) { var d = new Date(mon.getFullYear(), mon.getMonth(), x.tag || 1); if (d <= heute) l.push({ d: d, n: x.name, b: +x.betrag || 0 }); });
      (g.ausgaben || []).forEach(function (x) { var d = new Date(mon.getFullYear(), mon.getMonth(), x.tag || 3); if (d <= heute) l.push({ d: d, n: x.name, b: -(+x.betrag || 0) }); });
    }
    return l;
  }

  /* Regelmäßige Ein- und Ausgänge, die seit Jos letztem Spiegeln fällig waren, werden selbst gebucht –
     so stimmt der Kontostand jeden Tag, ohne dass Jo nachtragen muss. */
  function seitStand(g) { var ab = new Date(g.stand), jetzt = new Date(), l = []; if (isNaN(ab)) return l;
    for (var m = new Date(ab.getFullYear(), ab.getMonth(), 1); m <= jetzt; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
      (g.eingaenge || []).forEach(function (x) { var d = new Date(m.getFullYear(), m.getMonth(), x.tag || 1, 6); if (d > ab && d <= jetzt) l.push({ d: d, n: x.name, b: +x.betrag || 0 }); });
      (g.ausgaben || []).forEach(function (x) { var d = new Date(m.getFullYear(), m.getMonth(), x.tag || 3, 6); if (d > ab && d <= jetzt) l.push({ d: d, n: x.name, b: -(+x.betrag || 0), art: "Lastschrift" }); }); }
    return l; }

  /* ---------- Geheimzahl: nur zur Anschauung, jede Eingabe ist richtig ----------
     Beim Öffnen des Kontos erscheint ein PIN-Feld wie bei der Bank. Die KI sagt dazu, dass es keine Begrenzung der Versuche gibt. */
  var pcss = document.createElement("style");
  pcss.textContent =
    "#kPin{max-width:560px;margin:6px auto 0;text-align:center;font-family:Figtree,system-ui,sans-serif;color:#1f2937}" +
    "#kPin .kpk{background:#fff;border:1px solid #e5e7eb;border-radius:20px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.1)}" +
    "#kPin .kpt{font-size:24px;font-weight:800;margin:18px 16px 4px}#kPin .kpu{font-size:18px;color:#4b5563;margin:0 16px 14px;line-height:1.35}" +
    "#kPin .kpp{display:flex;justify-content:center;gap:18px;margin:6px 0 18px}#kPin .kpp i{width:24px;height:24px;border-radius:50%;border:3px solid #b3121b;transition:background .15s,transform .15s}" +
    "#kPin .kpp i.v{background:#b3121b;transform:scale(1.1)}#kPin .kpp.ok i{border-color:#15803d;background:#15803d}" +
    "#kPin .kpg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 18px 18px}" +
    "#kPin .kpg div{height:min(82px,9vh);min-height:58px;border-radius:16px;background:#f3f4f6;border:1px solid #e5e7eb;font-size:34px;font-weight:800;display:flex;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none}" +
    "#kPin .kpg div:active{background:#e5e7eb;transform:scale(.97)}#kPin .kpg .kpx{font-size:22px;background:#fff}#kPin .kpg .kpl{visibility:hidden}" +
    "#kPin .kpm{font-size:20px;font-weight:800;color:#15803d;min-height:28px;margin:-6px 0 14px}";
  document.head.appendChild(pcss);
  var pinZahl = 0, pinOffen = false;
  function pinZeigen() {
    var sec = $("geld"), p = $("kPin"); pinZahl = 0; pinOffen = false;
    if (!p) { p = el("div"); p.id = "kPin"; sec.insertBefore(p, $("geldBox")); }
    p.innerHTML = '<div class="kpk"><div class="kbar" style="border-radius:0"><span class="kic">' + HAUS + '</span><b>Anmelden</b><small>Konto</small></div>' +
      '<div class="kpt">Bitte Geheimzahl eingeben</div><div class="kpu">' + (window.anr ? anr("Vier Ziffern antippen. Sie können es so oft versuchen, wie Sie möchten.", "Vier Ziffern antippen. Du kannst es so oft versuchen, wie du möchtest.") : "Vier Ziffern antippen.") + '</div>' +
      '<div class="kpp"><i></i><i></i><i></i><i></i></div><div class="kpm" id="kPinMsg"></div><div class="kpg">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<div data-act="pinTaste" data-a="' + n + '">' + n + "</div>"; }).join("") +
      '<div class="kpl"></div><div data-act="pinTaste" data-a="0">0</div><div class="kpx" data-act="pinTaste" data-a="x">⌫</div></div></div>';
    p.style.display = ""; $("geldBox").style.display = "none";
    // Beim Code-Eingeben bleibt alles still – keine KI, keine Vorlesestimme
    clearTimeout(geheimUhr);
  }
  var geheimUhr = null;
  window.kontoFreigeben = function () {
    if (cur !== "geld" || pinOffen) return; pinOffen = true; pinZahl = 4;
    var pp = document.querySelectorAll("#kPin .kpp i"); for (var i = 0; i < pp.length; i++) pp[i].className = "v";
    document.querySelector("#kPin .kpp").className = "kpp ok"; $("kPinMsg").textContent = "✓ Richtig – willkommen!";
    setTimeout(function () { $("kPin").style.display = "none"; $("geldBox").style.display = ""; window.scrollTo(0, 0); }, 1200);
  };
  ACT.pinTaste = function (d) {
    if (pinOffen) return;
    if (d === "x") pinZahl = Math.max(0, pinZahl - 1); else pinZahl = Math.min(4, pinZahl + 1);
    var pp = document.querySelectorAll("#kPin .kpp i"); for (var i = 0; i < pp.length; i++) pp[i].className = i < pinZahl ? "v" : "";
    if (pinZahl < 4) return;
    pinOffen = true; $("kPinMsg").textContent = "Wird geprüft …";
    setTimeout(function () { document.querySelector("#kPin .kpp").className = "kpp ok"; $("kPinMsg").textContent = "✓ Richtig – willkommen!"; }, 250);
    setTimeout(function () { try { speechSynthesis.cancel(); } catch (e) {} $("kPin").style.display = "none"; $("geldBox").style.display = ""; window.scrollTo(0, 0); }, 800);
  };
  var _showK = show; show = function (id) { _showK(id); if (id === "geld") pinZeigen(); };

  /* ---------- Überweisung, ganz einfach: Empfänger antippen, Betrag eintippen, fertig ----------
     Das echte Konto ist nicht angebunden (die Bank erlaubt es nicht). Darum geht der Auftrag an Johannes (Post + Cockpit-Verlauf),
     und er erledigt ihn. Mutti bekommt das ehrlich so bestätigt. */
  var EMPF = ["Kathrin Kröger", "Torge Thies", "Tjark Thies", "Robert Kröger", "Johannes Kröger", "Lukas Kröger"];
  var ueb = document.createElement("div"); ueb.id = "ueb"; document.body.appendChild(ueb);
  var uWer = "", uCent = "";
  function uBetrag() { return (+(uCent || 0)).toLocaleString("de-DE") + ",00 €"; }   // ganze Euro: „5“ „0“ = 50 €
  function uSchritt1() { uWer = ""; uCent = "";
    ueb.innerHTML = '<h2>An wen?</h2><div class="uwer">' + EMPF.map(function (n, i) { return '<div data-act="uebWer" data-a="' + i + '">' + n + "</div>"; }).join("") + '</div><div style="flex:1"></div><div class="uzu" data-act="uebZu">Abbrechen</div>';
    ueb.classList.add("on"); }
  function uSchritt2() {
    ueb.innerHTML = '<h2>Wie viel?</h2><div class="uan">an ' + EMPF[uWer] + '</div><div class="ubetrag" id="uBetrag"></div><div class="utast">' +
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map(function (t) { return '<div data-act="uebTaste" data-a="' + t + '">' + t + "</div>"; }).join("") + "</div>" +
      '<div class="uknopf aus" id="uOk" data-act="uebSenden">Überweisen</div><div class="uzu" data-act="uebZu">Abbrechen</div>';
    $("uBetrag").textContent = uBetrag(); }
  ACT.uebStart = function () { uSchritt1(); };
  ACT.uebZu = function () { ueb.classList.remove("on"); ueb.innerHTML = ""; };
  ACT.uebWer = function (i) { uWer = +i; uSchritt2(); };
  ACT.uebTaste = function (t) {
    var MAX = 1000, neu = (uCent + t).replace(/^0+/, "");
    if (t === "⌫") uCent = uCent.slice(0, -1); else if (t && +neu <= MAX) uCent = neu; else if (t) { var b = $("uBetrag"); if (b) { b.textContent = "höchstens 1.000 €"; b.style.color = "#b91c1c"; setTimeout(function () { b.style.color = ""; b.textContent = uBetrag(); }, 1600); } return; }   // höchstens 1.000 € pro Überweisung
    $("uBetrag").textContent = uBetrag(); $("uOk").className = "uknopf" + (+uCent > 0 ? "" : " aus"); };
  ACT.uebSenden = function () {
    if (!(+uCent > 0) || +uCent > 1000) return; var betrag = uBetrag(), an = EMPF[uWer], text = "💶 Überweisungswunsch von Mutti: " + betrag + " an " + an;
    if (window.verlauf) verlauf("geld", text);
    try { var ul = JSON.parse(localStorage.getItem("ueberweisungen") || "[]"); var ux = { t: Date.now(), an: an, e: +uCent }; ul.push(ux); localStorage.setItem("ueberweisungen", JSON.stringify(ul.slice(-60))); ueberweisungTeilen(ux); } catch (e) {}
    setTimeout(function () { if (window.loadGeld) loadGeld(); }, 300);   // gleich im Konto abziehen und als Umsatz zeigen
    try { var jo = Object.keys(typeof contacts !== "undefined" ? contacts : {}).filter(function (id) { return /^jo(hannes)?\b/i.test(contacts[id].name || "") || id === "jo"; })[0];
      if (jo && window.ECHT_GERAET) fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: jo, text: text }) }).catch(function () {}); } catch (e) {}
    ueb.innerHTML = '<div class="uok"><b>✓</b>Ihre Überweisung über<br>' + betrag + "<br>an " + an + "<br>ist in Auftrag gegeben.<br><br>Johannes kümmert sich darum.</div>" + '<div class="uknopf" data-act="uebZu">Fertig</div>';
    if (window.kiVorlesen && !kiVorlesen("Ihre Überweisung über " + betrag + " an " + an + " ist in Auftrag gegeben. Johannes kümmert sich darum.")) {}
  };
  if (typeof FERN_NO !== "undefined") FERN_NO.uebSenden = 1;   // Überweisen nur von Mutti selbst, nicht aus der Ferne
  var _showU = show; show = function (id) { if (id !== "geld") ACT.uebZu(); _showU(id); };

  /* Ihre Überweisungen liegen nicht nur auf dem Gerät, sondern (mit dem Familien-Zugangscode verschlüsselt) im Postfach „_ueberweisungen“.
     So sieht jedes Gerät – iPad, Live-Ansicht im Cockpit – dieselben Überweisungen, auch nach Neuinstallation der App.
     Ältere Überweisungen werden einmalig aus den Nachrichten an Jo („Überweisungswunsch von Mutti …“) übernommen. */
  function uTok() { try { return (typeof postToken !== "undefined" && postToken) || localStorage.getItem("postToken") || ""; } catch (e) { return ""; } }
  var uKey = null;
  function uSchluessel() { if (uKey) return uKey; var t = uTok(); if (!t || !window.crypto || !crypto.subtle) return Promise.reject(new Error("kein Code"));
    return uKey = crypto.subtle.digest("SHA-256", new TextEncoder().encode("nahbei-ueberweisung:" + t)).then(function (h) { return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]); }); }
  function u64(u8) { var x = ""; for (var i = 0; i < u8.length; i++) x += String.fromCharCode(u8[i]); return btoa(x); }
  function uLokal() { try { return JSON.parse(localStorage.getItem("ueberweisungen") || "[]"); } catch (e) { return []; } }
  function uMerken(l) { var g = {}, r = []; l.forEach(function (x) { if (!x || !(x.e > 0) || !x.t) return; var k = Math.round(x.t / 60000) + "|" + x.e + "|" + x.an; if (!g[k]) { g[k] = 1; r.push(x); } });
    r.sort(function (a, b) { return a.t - b.t; }); try { localStorage.setItem("ueberweisungen", JSON.stringify(r.slice(-60))); } catch (e) {} }
  window.ueberweisungTeilen = function (x) { if (window.DEMO) return; x.geteilt = 1; uTeilen(x); };
  function uTeilen(x) { var y = { t: x.t, an: x.an, e: x.e };
    uSchluessel().then(function (k) { var iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(JSON.stringify(y))).then(function (c) { var ct = new Uint8Array(c), a = new Uint8Array(12 + ct.length); a.set(iv); a.set(ct, 12);
        return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_ueberweisungen", text: u64(a) }) }); }); }).catch(function () {}); }
  function uSync() {
    if (window.DEMO || typeof SUPA_URL === "undefined") return Promise.resolve();
    var H = { headers: { apikey: SUPA_KEY } }, j = function (r) { return r.ok ? r.json() : []; };
    var a = uSchluessel().then(function (k) { return fetch(SUPA_URL + "/rest/v1/antworten?select=text&an=eq._ueberweisungen&order=id.desc&limit=60", H).then(j).then(function (l) {
      return Promise.all(l.map(function (row) { try { var b = Uint8Array.from(atob(row.text), function (c) { return c.charCodeAt(0); });
        return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, k, b.slice(12)).then(function (p) { return JSON.parse(new TextDecoder().decode(p)); }, function () { return null; }); } catch (e) { return null; } })); }); }).catch(function () { return []; });
    var b = fetch(SUPA_URL + "/rest/v1/antworten?select=text,created_at&text=like." + encodeURIComponent("*Überweisungswunsch von Mutti:*") + "&order=id.desc&limit=60", H).then(j).then(function (l) {
      return l.map(function (row) { var m = /Mutti:\s*([\d.]+,\d{2})\s*€\s*an\s+(.+?)\s*$/.exec(row.text || ""); if (!m) return null;
        return { t: new Date(row.created_at).getTime(), an: m[2], e: +m[1].replace(/\./g, "").replace(",", ".") }; }); }).catch(function () { return []; });
    var alles = Promise.all([a, b]).then(function (r) { var lok = uLokal(), neu = r[0].concat(r[1]).filter(Boolean), imPostfach = r[0].filter(Boolean);
      // Überweisungen, die bisher nur auf diesem Gerät lagen, einmal ins Postfach legen – dann sehen alle Geräte sie
      lok.forEach(function (y) { if (!y.geteilt && !imPostfach.some(function (x) { return x.e === y.e && x.an === y.an && Math.abs(x.t - y.t) < 120000; })) { y.geteilt = 1; uTeilen(y); } else y.geteilt = 1; });
      // Gleiche Überweisung aus Postfach und Nachricht nur einmal (bis 2 Min. Abstand)
      neu.forEach(function (x) { if (!lok.some(function (y) { return y.e === x.e && y.an === x.an && Math.abs(y.t - x.t) < 120000; })) lok.push(x); }); uMerken(lok); });
    return Promise.race([alles, new Promise(function (r) { setTimeout(r, 3500); })]);
  }

  window.loadGeld = loadGeld = function () {
    var box = $("geldBox");
    uSync().then(function () { return raw("geld.json"); }).catch(function () { return fetch("geld.json?t=" + Date.now()).then(function (r) { if (!r.ok) throw new Error(r.status); return r; }); })
    .then(function (r) { return r.json(); }).then(function (g) {
      geldData = g; box.innerHTML = "";
      // eigene Überweisungen, die im gespiegelten Kontostand noch nicht drin sind: abziehen und als Umsatz zeigen
      var stand = new Date(g.stand).getTime() || 0, eigene = [];
      try { eigene = JSON.parse(localStorage.getItem("ueberweisungen") || "[]").filter(function (x) {
        // Ihre Überweisungen zählen immer – auch wenn Jo danach neu gespiegelt hat. Nur wenn Jo sie selbst als Umsatz eingetragen hat
        // (gleicher Betrag, Datum bis 7 Tage danach), ist sie schon im Kontostand drin.
        return !(g.umsaetze || []).some(function (u) { var d = new Date(u.datum + "T12:00:00").getTime(); return Math.abs(+u.betrag + x.e) < 0.01 && d >= x.t - 864e5 && d - x.t < 8 * 864e5; }); }); } catch (e) {}
      var neu = seitStand(g);
      if (eigene.length || neu.length) { g = JSON.parse(JSON.stringify(g)); g.kontostand = (Number(g.kontostand) || 0) - eigene.reduce(function (s, x) { return s + x.e; }, 0) + neu.reduce(function (s, x) { return s + x.b; }, 0); } geldData = g;
      var eigeneUms = eigene.map(function (x) { var d = new Date(x.t), weihn = d.getMonth() === 11 && (x.e === 500 || x.e === 1000);   // Dezember-Überweisungen über 500/1000 € = Weihnachtsgeld
        return { d: d, n: x.an, b: -x.e, art: weihn ? "Weihnachtsgeld · Überweisung" : "Überweisung (Ausgang)" }; });
      var w = el("div", "kb2"); box.appendChild(w);
      var bar = el("div", "kbar"); bar.innerHTML = '<span class="kic">' + HAUS + "</span>"; bar.appendChild(el("b", "", g.bank || "Mein Konto")); bar.appendChild(el("small", "", "Kontoübersicht")); w.appendChild(bar);
      // Kontokarte
      var k = el("div", "kkarte"), kk = el("div", "kkopf"); kk.appendChild(el("span", "kart", g.kontoart || "Girokonto")); if (g.inhaber) kk.appendChild(el("span", "kinh", g.inhaber)); k.appendChild(kk);
      if (g.iban_ende) k.appendChild(el("div", "kiban", "DE•• •••• •••• •••• •• " + String(g.iban_ende).replace(/\D/g, "").slice(-4)));
      var s = el("div", "ksal"); s.appendChild(el("span", "", "Kontostand")); var bb = el("b", Number(g.kontostand) < 0 ? "neg" : "", euro(g.kontostand)); s.appendChild(bb); k.appendChild(s);
      var d = new Date(), st = el("div", "kstand"); st.appendChild(el("i", "", "✓"));
      st.appendChild(el("span", "", "Stand: heute, " + d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) + ", " + d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr"));
      k.appendChild(st); w.appendChild(k);
      var ue = el("button", "kueb", "💶 Überweisung"); ue.setAttribute("data-act", "uebStart"); w.appendChild(ue);
      // Umsätze mit Saldo nach jeder Buchung (rückwärts vom heutigen Kontostand gerechnet)
      var l = umsaetze(g).concat(neu, eigeneUms).sort(function (a, b) { return b.d - a.d; });
      if (l.length) {
        var ub = el("div", "kblock"), h = el("div", "khead"); h.appendChild(el("span", "", "Letzte Umsätze")); ub.appendChild(h);
        var u = el("div", "kums umsatz"), monat = "", saldo = Number(g.kontostand) || 0;
        l.slice(0, 6).forEach(function (x) {   // nur die letzten Buchungen – nichts zum Scrollen
          var mt = x.d.toLocaleDateString("de-DE", { month: "long", year: "numeric" }); if (mt !== monat) { monat = mt; u.appendChild(el("div", "kmon", mt)); }
          var r = el("div", "kxz"); r.appendChild(el("span", "kxd", tt(x.d)));
          var n = el("span", "kxn", x.n); n.appendChild(el("span", "kxv", buchungsart(x) + (x.z ? " · " + x.z : ""))); r.appendChild(n);
          var b = el("span", "kxb" + (x.b >= 0 ? " in" : ""), (x.b < 0 ? "−" : "+") + " " + euro(Math.abs(x.b))); b.appendChild(el("span", "kxs", "Saldo " + euro(saldo))); r.appendChild(b);
          saldo -= x.b; u.appendChild(r);
        });
        ub.appendChild(u);
        if (!(g.umsaetze && g.umsaetze.length)) ub.appendChild(el("div", "kfuss", "Regelmäßige Buchungen der letzten Monate."));
        w.appendChild(ub);
      }
      // Jeden Monat: was reinkommt, was abgeht, was übrig bleibt – ganz einfach
      var ein = (g.eingaenge || []).filter(function (x) { return +x.betrag; }), aus = (g.ausgaben || []).filter(function (x) { return +x.betrag; });
      if (ein.length || aus.length) {
        var sum = function (a) { return a.reduce(function (t, x) { return t + (+x.betrag || 0); }, 0); }, se = sum(ein), sa = sum(aus), rest = se - sa;
        var mb = el("div", "kblock kmonat"), mh = el("div", "khead"); mh.appendChild(el("span", "", "Jeden Monat")); mb.appendChild(mh);
        var sp = el("div", "kmsp");
        [["kmin", "Kommt rein", ein, "+", se], ["kmout", "Geht ab", aus, "−", sa]].forEach(function (k2) {
          var c2 = el("div", "kmc " + k2[0]); c2.appendChild(el("div", "kmt", k2[1]));
          k2[2].forEach(function (x) { var r = el("div", "kmz"); r.appendChild(el("span", "", x.name)); r.appendChild(el("b", "", k2[3] + " " + euro(+x.betrag))); c2.appendChild(r); });
          var su = el("div", "kms"); su.appendChild(el("span", "", "Zusammen")); su.appendChild(el("b", "", k2[3] + " " + euro(k2[4]))); c2.appendChild(su); sp.appendChild(c2); });
        mb.appendChild(sp);
        var rb = el("div", "kmrest" + (rest < 0 ? " neg" : "")); rb.appendChild(el("span", "", rest >= 0 ? "Jeden Monat bleiben übrig" : "Jeden Monat fehlen")); rb.appendChild(el("b", "", (rest >= 0 ? "+ " : "− ") + euro(Math.abs(rest)))); mb.appendChild(rb);
        w.appendChild(mb);
      }
      // Reichweite (vorhandener Rechner)
      var c = el("div", "bank calc"); c.innerHTML = '<div class="bsec" style="margin-top:0">Wie lange reicht das Geld?</div><div class="cbox"><div class="clbl">Monatliche Zahlung</div>' +
        '<div class="crow"><div class="cbtn" data-act="calc" data-a="-25">−</div><div class="cval" id="cVal"></div><div class="cbtn" data-act="calc" data-a="25">+</div></div><div class="cres" id="cRes"></div></div>';
      w.appendChild(c);
      var ok = el("div", "bok", "✓ " + (g.hinweis || "Alles in Ordnung.")); w.appendChild(ok);
      var out = (g.ausgaben || []).reduce(function (s2, x) { return s2 + (Number(x.betrag) || 0); }, 0);
      calcAmt = out > 0 ? out : 105; calcShow();
    }).catch(function () {
      box.innerHTML = '<div class="bok">Der Kontostand wird gerade nicht geladen. Jo schaut danach.</div>';
    });
  };
})();
/* Uhrzeit beim Kontostand läuft mit, solange das Konto offen ist; um Mitternacht wird neu gerechnet (fällige Rente/Lastschriften) */
(function () { var tag = new Date().getDate(); setInterval(function () { var sp = document.querySelector("#geld .kstand span"); if (!sp) return; var d = new Date();
  if (d.getDate() !== tag) { tag = d.getDate(); if (window.loadGeld) loadGeld(); return; }
  sp.textContent = "Stand: heute, " + d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }) + ", " + d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr"; }, 30000); })();
