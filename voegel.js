/* ---------- Vögel zählen: echte Mitarbeit für den Naturschutz ----------
   Zur „Stunde der Wintervögel“ des NABU (8.–10. Januar 2027) zählt sie eine Stunde lang die Vögel vor ihrem Fenster.
   Große Bildkacheln: antippen = ein Vogel mehr (oder der KI sagen: „Zwei Amseln“). Das Ergebnis geht an Johannes, der es beim NABU meldet.
   Außerhalb der Aktion: ihr Vogel-Tagebuch (gleiches Zählen, für sie und die Familie). */
(function () {
  var VOEGEL = [["Spatz", "Haussperling"], ["Kohlmeise", "Kohlmeise"], ["Blaumeise", "Blaumeise"], ["Amsel", "Amsel"], ["Rotkehlchen", "Rotkehlchen"], ["Elster", "Elster"],
    ["Ringeltaube", "Ringeltaube"], ["Buchfink", "Buchfink"], ["Grünfink", "Grünfink"], ["Krähe", "Aaskrähe"], ["Eichelhäher", "Eichelhäher"], ["Feldsperling", "Feldsperling"]];
  function aktionJetzt() { var d = new Date(); return d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() >= 8 && d.getDate() <= 10; }
  var css = document.createElement("style");
  css.textContent = "#voegel{position:fixed;inset:0;z-index:9300;background:#f4f1ec;display:none;flex-direction:column;padding:calc(env(safe-area-inset-top) + 12px) 14px 14px}#voegel.on{display:flex}" +
    "#voegel h2{font:900 30px Fraunces,Georgia,serif;margin:0;color:#3b2314}#voegel .vgu{font:700 19px Figtree,sans-serif;color:#6b5b4b;margin:2px 0 10px}" +
    "#voegel .vgg{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;gap:10px;min-height:0}" +
    "#voegel .vgk{position:relative;border-radius:18px;overflow:hidden;background:#ddd center/cover no-repeat;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.15)}" +
    "#voegel .vgk b{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(transparent,rgba(0,0,0,.7));color:#fff;font:800 22px Figtree,sans-serif;padding:20px 10px 8px}" +
    "#voegel .vgk i{position:absolute;top:8px;right:8px;min-width:54px;height:54px;border-radius:27px;background:#15803d;color:#fff;font:900 30px/54px Figtree,sans-serif;font-style:normal;text-align:center;padding:0 8px;display:none}#voegel .vgk.hat i{display:block}" +
    "#voegel .vgk.plopp{animation:vgp .35s}@keyframes vgp{50%{transform:scale(.94)}}#voegel .vgf{display:grid;grid-template-columns:1fr 2fr;gap:10px;margin-top:10px}" +
    "#voegel .vgf div{padding:18px;border-radius:18px;text-align:center;font:900 26px Figtree,sans-serif}#voegel .vgzur{background:#e7e0d6;color:#3b2314}#voegel .vgok{background:#15803d;color:#fff}";
  document.head.appendChild(css);
  var box = document.createElement("div"); box.id = "voegel";
  box.innerHTML = '<h2 id="vgTitel"></h2><div class="vgu" id="vgUnter"></div><div class="vgg">' + VOEGEL.map(function (v, i) { return '<div class="vgk" data-act="vgPlus" data-a="' + i + '"><i></i><b>' + v[0] + "</b></div>"; }).join("") +
    '</div><div class="vgf"><div class="vgzur" data-act="vgMinus">Einen zurück</div><div class="vgok" data-act="vgFertig">Fertig</div></div>';
  document.body.appendChild(box);
  var zahl = {}, letzter = -1, start = 0, uhr = null;
  // Fotos der Vögel aus Wikipedia (einmal, dann zwischengespeichert)
  function fotos() { VOEGEL.forEach(function (v, i) { var k = box.querySelectorAll(".vgk")[i]; if (k.style.backgroundImage) return;
    if (typeof lexExtract === "function") lexExtract(v[1]).then(function (a) { if (a && a.bild) k.style.backgroundImage = "url('" + a.bild + "')"; }).catch(function () {}); }); }
  function zeichnen() { box.querySelectorAll(".vgk").forEach(function (k, i) { var n = zahl[VOEGEL[i][0]] || 0; k.classList.toggle("hat", n > 0); k.querySelector("i").textContent = n; }); }
  function untertitel() { var rest = Math.max(0, 60 - Math.round((Date.now() - start) / 60000));
    document.getElementById("vgUnter").textContent = aktionJetzt() ? "Für den Naturschutzbund · antippen, wenn Sie einen sehen · noch " + rest + " Min." : "Ihr Vogel-Tagebuch · antippen, wenn Sie einen sehen"; }
  window.voegelStart = function () {
    zahl = {}; letzter = -1; start = Date.now(); document.getElementById("vgTitel").textContent = aktionJetzt() ? "Stunde der Wintervögel" : "Vögel vor dem Fenster";
    untertitel(); zeichnen(); fotos(); box.classList.add("on"); clearInterval(uhr);
    uhr = setInterval(function () { untertitel(); if (aktionJetzt() && Date.now() - start > 60 * 60000) ACT.vgFertig(); }, 30000);
    if (window.verlauf) verlauf("voegel", aktionJetzt() ? "Stunde der Wintervögel begonnen" : "Vögel zählen begonnen");
  };
  window.voegelPlus = function (name, n) { var i = -1, s = String(name || "").toLowerCase(); VOEGEL.forEach(function (v, j) { if (i < 0 && (v[0].toLowerCase() === s || v[1].toLowerCase() === s || s.indexOf(v[0].toLowerCase()) > -1)) i = j; });
    var key = i > -1 ? VOEGEL[i][0] : String(name).slice(0, 30); zahl[key] = Math.max(0, (zahl[key] || 0) + (n || 1)); if (i > -1) letzter = i; zeichnen(); return key; };
  ACT.vgPlus = function (i) { i = +i; zahl[VOEGEL[i][0]] = (zahl[VOEGEL[i][0]] || 0) + 1; letzter = i; zeichnen(); var k = box.querySelectorAll(".vgk")[i]; k.classList.remove("plopp"); void k.offsetWidth; k.classList.add("plopp"); };
  ACT.vgMinus = function () { if (letzter < 0) return; var n = VOEGEL[letzter][0]; zahl[n] = Math.max(0, (zahl[n] || 0) - 1); zeichnen(); };
  window.voegelErgebnis = function () { return Object.keys(zahl).filter(function (k) { return zahl[k] > 0; }).map(function (k) { return zahl[k] + "× " + k; }).join(", "); };
  ACT.vgFertig = function () {
    clearInterval(uhr); box.classList.remove("on"); var erg = voegelErgebnis(), min = Math.round((Date.now() - start) / 60000);
    if (!erg) return; var text = (aktionJetzt() ? "🐦 Stunde der Wintervögel – Muttis Zählung (" + min + " Min., Kursana Villa Reinbek): " : "🐦 Muttis Vogel-Tagebuch (" + min + " Min.): ") + erg + (aktionJetzt() ? ". Bitte beim NABU melden (Meldeformular auf nabu.de)." : "");
    if (window.verlauf) verlauf("voegel", text);
    try { var jo = Object.keys(typeof contacts !== "undefined" ? contacts : {}).filter(function (id) { return /^jo(hannes)?\b/i.test(contacts[id].name || "") || id === "jo"; })[0];
      if (jo && window.ECHT_GERAET) fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: jo, text: text }) }).catch(function () {}); } catch (e) {}
    var lob = "Wunderbar, vielen Dank! Ihre Zählung: " + erg + "." + (aktionJetzt() ? " Johannes meldet sie jetzt beim Naturschutzbund – damit haben Sie bei Deutschlands größter Vogelzählung mitgemacht." : "");
    try { if (!(window.kiErzaehle && kiErzaehle("(Sie hat gerade Vögel gezählt: " + erg + ". Bedank dich herzlich und kurz" + (aktionJetzt() ? " und sag ihr, dass Johannes es beim Naturschutzbund meldet und sie damit bei der großen Vogelzählung für die Wissenschaft mitgemacht hat" : "") + ". Erzähl einen kleinen, schönen Fakt über einen der Vögel.)"))) { if (window.sag) sag(lob); } } catch (e) {}
  };
  // zur Aktion: an jedem der drei Tage einmal (vormittags/mittags) anbieten
  setInterval(function () {
    if (!aktionJetzt() || box.classList.contains("on")) return; var d = new Date(), h = d.getHours() + d.getMinutes() / 60, tag = d.toDateString(), sch = "";
    try { sch = localStorage.getItem("voegelAngebot") || ""; } catch (e) {} if (sch === tag || h < 9.5 || h > 15) return;
    if ((window.kiLaeuft && kiLaeuft()) || (window.ruheJetzt && ruheJetzt()) || (window.laeuftEtwas && laeuftEtwas())) return;
    try { localStorage.setItem("voegelAngebot", tag); } catch (e) {}
    if (window.kiGanzOhr) kiGanzOhr(45);
    try { if (window.kiErzaehle) kiErzaehle("(Von dir aus, herzlich: Heute ist die „Stunde der Wintervögel“ – Deutschlands größte Vogelzählung vom Naturschutzbund, für die Wissenschaft. Frag sie, ob sie mitmacht und eine Stunde lang die Vögel vor ihrem Fenster zählt – ganz einfach mit Antippen der Bilder, Johannes meldet das Ergebnis. Sagt sie ja, ruf voegel_zaehlen_starten auf.)"); } catch (e) {}
  }, 5 * 60000);
  if (typeof FERN_NO !== "undefined") { FERN_NO.vgPlus = 1; FERN_NO.vgMinus = 1; }
})();
