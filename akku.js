/* ---------- Akku-Wächter ----------
   Die iPad-App meldet Akkustand und Ladekabel (window.akkuStand). Ist das iPad leer und geht aus, startet es danach
   ohne Geführten Zugriff – darum wird früh und immer drängender ans Ladekabel erinnert:
     ab 15 %: Hinweis, alle 10 Minuten   ·   ab 10 %: rotes Fenster, alle 3 Minuten   ·   ab 5 %: alle 60 Sekunden
   Sobald das Kabel steckt, ist sofort Ruhe. Gesprochen wird mit der KI-Stimme, sonst mit der Vorlesestimme. */
(function () {
  var css = document.createElement("style");
  css.textContent = "#akkuWarn{position:fixed;inset:0;z-index:3000;display:none;align-items:center;justify-content:center;background:rgba(127,29,29,.92);padding:24px}" +
    "#akkuWarn.on{display:flex}#akkuWarn .ab{max-width:640px;width:100%;background:#fff;border-radius:28px;padding:28px 24px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.5);animation:akp 1.6s ease-in-out infinite}" +
    "@keyframes akp{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}#akkuWarn svg{width:150px;height:150px}#akkuWarn h2{font-size:clamp(30px,5vw,44px);margin:10px 0 6px;color:#7f1d1d;line-height:1.15}" +
    "#akkuWarn p{font-size:clamp(22px,3.4vw,28px);margin:0 0 18px;color:#17201d;line-height:1.3}#akkuWarn .ak{font-size:24px;font-weight:900;color:#b91c1c}" +
    "#akkuWarn .ok{display:inline-block;margin-top:14px;padding:16px 26px;border-radius:16px;background:#e5e7eb;font-size:21px;font-weight:800;color:#374151}" +
    "#akkuBand{position:fixed;left:0;right:0;top:0;z-index:2999;display:none;background:#b91c1c;color:#fff;font:800 22px/1.2 Figtree,system-ui,sans-serif;text-align:center;padding:10px 12px calc(10px) ;box-shadow:0 4px 12px rgba(0,0,0,.3)}#akkuBand.on{display:block}";
  document.head.appendChild(css);
  var STECKER = '<svg viewBox="0 0 100 100" fill="none" stroke="#b91c1c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="30" width="56" height="40" rx="7"/><path d="M70 42h8v16h-8"/><rect x="20" y="36" width="10" height="28" rx="2" fill="#b91c1c" stroke="none"/><path d="M50 14v12M40 14v12M38 26h24v8a12 12 0 0 1-24 0z" transform="translate(0,58) scale(1,-1) translate(0,-58)"/></svg>';
  var w = document.createElement("div"); w.id = "akkuWarn";
  w.innerHTML = '<div class="ab">' + STECKER + '<h2>Bitte das Ladekabel anstecken!</h2><p>Das iPad ist fast leer. Bitte das Kabel jetzt einstecken – oder jemanden vom Personal bitten.</p><div class="ak" id="akkuProz"></div><div class="ok" id="akkuOk">Später erinnern</div></div>';
  document.body.appendChild(w);
  var band = document.createElement("div"); band.id = "akkuBand"; document.body.appendChild(band);
  document.getElementById("akkuOk").addEventListener("click", function () { w.classList.remove("on"); pauseBis = Date.now() + 60000; });

  var stand = null, laedt = true, letzteAnsage = 0, pauseBis = 0;
  window.akkuInfo = function () { return stand == null ? null : { p: stand, l: laedt }; };
  function einst() { try { return JSON.parse(localStorage.getItem("ansicht") || "{}") || {}; } catch (e) { return {}; } }
  // Sparflamme: Akku ≤ 15 % und kein Kabel → alles Stromfressende aus (Musik, Fotos, Angebote, Flugzeuge, KI von selbst),
  // Bildschirm dunkler, seltener nachfragen. Im Cockpit abschaltbar (akkuSparen). Sobald das Kabel steckt: alles wieder normal.
  window.SPARFLAMME = false;
  function sparflamme(an) {
    if (an === window.SPARFLAMME) return; window.SPARFLAMME = an;
    if (an) { try { if (window.dauermusikStopp) dauermusikStopp(); } catch (e) {} try { if (window.kiBeenden && window.kiLaeuft && kiLaeuft()) kiBeenden(); } catch (e) {} }
    try { if (window.webkit && webkit.messageHandlers && webkit.messageHandlers.nahbei) webkit.messageHandlers.nahbei.postMessage(an ? "dunkel" : "hell"); } catch (e) {}
    document.documentElement.style.filter = an ? "brightness(.75)" : "";
    if (window.verlauf) verlauf("akku", an ? "Sparflamme an (Akku " + stand + " %)" : "Sparflamme aus");
    try { if (window.statusSenden) setTimeout(statusSenden, 500); } catch (e) {}
  }
  var _ruhe = null; setTimeout(function () { _ruhe = window.ruheJetzt; window.ruheJetzt = function () { return window.SPARFLAMME || (_ruhe ? _ruhe() : false); }; }, 0);
  function sagen(satz) {
    if (einst().akkuSprechen !== true) return;   // Standard: nur noch auf dem Bildschirm, keine Durchsage
    if (window.kiAnsage && !(window.kiLaeuft && kiLaeuft())) { kiAnsage(satz); return; }
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(satz); u.lang = "de-DE"; u.rate = .9; u.volume = 1; speechSynthesis.speak(u); } catch (e) {}
  }
  function pruefen() {
    if (stand == null) return;
    if (laedt || stand > 15) { w.classList.remove("on"); band.classList.remove("on"); sparflamme(false); return; }
    sparflamme(einst().akkuSparen !== false);
    var stufe = stand <= 5 ? 3 : stand <= 10 ? 2 : 1, abstand = stufe === 3 ? 60000 : stufe === 2 ? 180000 : 600000, jetzt = Date.now();
    band.textContent = "🔌 Akku nur noch " + stand + " % – bitte das Ladekabel anstecken"; band.classList.add("on");
    if (stufe >= 2 && jetzt > pauseBis) { document.getElementById("akkuProz").textContent = "Akku: noch " + stand + " %"; w.classList.add("on"); }
    if (jetzt - letzteAnsage < abstand) return;
    if (typeof cur !== "undefined" && (cur === "watch" || cur === "tvwatch") && stufe < 3) return;   // laufenden Film erst ab 5 % unterbrechen
    letzteAnsage = jetzt;
    sagen(stufe === 3 ? "Achtung, das iPad ist gleich leer! Bitte sofort das Ladekabel anstecken, sonst geht es aus." :
      stufe === 2 ? "Der Akku vom iPad ist fast leer, nur noch " + stand + " Prozent. Bitte jetzt das Ladekabel anstecken." :
      "Kleiner Hinweis: Der Akku vom iPad hat nur noch " + stand + " Prozent. Bitte bald das Ladekabel anstecken.");
  }
  window.akkuStand = function (p, l) {
    var vorher = laedt, alt = stand; stand = Math.max(0, Math.min(100, +p || 0)); laedt = !!l;
    var stufe = function (x) { return x == null ? -1 : x <= 5 ? 3 : x <= 10 ? 2 : x <= 15 ? 1 : x <= 30 ? 0 : -1; };
    if (laedt !== vorher || stufe(alt) !== stufe(stand)) { try { if (window.statusSenden) setTimeout(statusSenden, 500); } catch (e) {} }   // Cockpit gleich informieren
    if (laedt && !vorher) { letzteAnsage = 0; pauseBis = 0; }
    if (!laedt && stufe(stand) > stufe(alt) && stufe(stand) >= 1) { letzteAnsage = 0; pauseBis = 0; }   // neue, ernstere Stufe: sofort ansagen
    pruefen();
  };
  setInterval(pruefen, 15000);
  // Ohne iPad-App (nur Safari + Geführter Zugriff): Akku-Meldungen kommen aus einer Kurzbefehle-Automation über die Datenbank
  var nativ = false, _as = window.akkuStand; window.akkuStand = function (p, l, quelle) { if (!quelle) nativ = true; _as(p, l); };
  function ausDatenbank() {
    if (nativ || typeof SUPA_URL === "undefined" || document.hidden) return;
    fetch(SUPA_URL + "/rest/v1/antworten?select=text,created_at&an=eq._akku&order=id.desc&limit=1", { headers: { apikey: SUPA_KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { if (!l[0] || nativ) return;
        if (Date.now() - new Date(l[0].created_at).getTime() > 12 * 3600000) return;   // alte Meldung: nicht mehr gültig
        var m = {}; try { m = JSON.parse(l[0].text); } catch (e) { return; }
        if (m.l) { if (!laedt) window.akkuStand(stand == null ? 100 : stand, true, "db"); return; }
        if (laedt || stand == null || m.p < stand) window.akkuStand(m.p, false, "db"); }).catch(function () {});
  }
  setInterval(ausDatenbank, 20000); setTimeout(ausDatenbank, 4000);
  // im Browser (Android/Chrome) gibt es die Akku-Schnittstelle direkt – Safari hat sie nicht, dort meldet die iPad-App
  try { if (navigator.getBattery) navigator.getBattery().then(function (b) { var f = function () { akkuStand(Math.round(b.level * 100), b.charging); }; f(); b.addEventListener("levelchange", f); b.addEventListener("chargingchange", f); }); } catch (e) {}
})();

/* ---------- Mobile Daten (nur iPad-App): Zähler seit Neustart → Verbrauch pro Tag und Monat ---------- */
(function () {
  var K = "mobilDaten";
  function lesen() { try { return JSON.parse(localStorage.getItem(K) || "{}") || {}; } catch (e) { return {}; } }
  function tagKey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  window.datenStand = function (roh) {
    roh = +roh; if (!(roh >= 0)) return;
    var s = lesen(), d = new Date(), t = tagKey(d), m = t.slice(0, 7), dz = 0;
    if (s.roh != null) { dz = roh - s.roh; if (dz < 0) dz = s.roh > 3.5e9 && roh < 1e9 ? roh + 4294967296 - s.roh : roh; }   // Zähler übergelaufen bzw. iPad neu gestartet
    if (dz > 5e9) dz = 0;                                                                                                    // Unsinn verwerfen
    s.roh = roh; s.tag = s.tag || {}; s.monat = s.monat || {};
    s.tag[t] = (s.tag[t] || 0) + dz; s.monat[m] = (s.monat[m] || 0) + dz;
    Object.keys(s.tag).sort().slice(0, -40).forEach(function (k) { delete s.tag[k]; });
    Object.keys(s.monat).sort().slice(0, -13).forEach(function (k) { delete s.monat[k]; });
    try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {}
  };
  window.datenInfo = function () { var s = lesen(); if (s.roh == null) return null; var d = new Date(), t = tagKey(d);
    return { h: Math.round((s.tag && s.tag[t] || 0) / 1e5) / 10, m: Math.round((s.monat && s.monat[t.slice(0, 7)] || 0) / 1e5) / 10 }; };   // MB heute / im Monat
})();
