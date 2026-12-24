/* TEST: lebendige Kacheln auf der Startseite (zum Ausprobieren – zum Zurückbauen einfach diese Datei aus index.html nehmen)
   • „Fernsehen & Filme“ zeigt ein kleines Standbild aus dem laufenden NDR-Programm. Nur alle 3 Stunden ein neues Bild
     (ein paar Sekunden Video in kleinster Qualität, dann sofort Schluss) – sonst wäre es zu viel Datenvolumen.
   • „Familie“ zeigt eines der hochgeladenen Familienfotos, alle 20 Minuten ein anderes.
   Nicht in der Cockpit-Vorschau, nicht bei Sparflamme, nicht nachts. */
(function () {
  if (window.VORSCHAU) return;
  var css = document.createElement("style");
  css.textContent =
    ".ht.kbild{position:relative}.ht.kbild>.kbg,.ht.kbild>.kschl{border-radius:inherit}" +
    ".ht.kbild>.kbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;opacity:0;transition:opacity 1.2s;pointer-events:none}" +
    ".ht.kbild>.kbg.da{opacity:1}" +
    ".ht.kbild>.kschl{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.05) 30%,rgba(0,0,0,.72));opacity:0;transition:opacity 1.2s}" +
    ".ht.kbild.hat>.kschl{opacity:1}" +
    ".ht.kbild>.ic,.ht.kbild>.klab{position:relative;z-index:2}.ht.kbild>.badge{z-index:3}" +
    ".ht.kbild.hat .ic{opacity:0;height:0;margin:0;overflow:hidden}" +
    ".ht .klab{font:inherit;font-style:normal;display:block}.ht.kbild.hat{justify-content:flex-end}.ht.kbild.hat .klab{text-shadow:0 1px 4px rgba(0,0,0,.8);color:#fff}" +
    ".ht.kbild .klive{position:absolute;top:10px;left:10px;z-index:2;background:#dc2626;color:#fff;font:800 13px/1 system-ui;padding:5px 8px;border-radius:6px;letter-spacing:.04em;display:none}" +
    ".ht.kbild.hat .klive{display:block}";
  document.head.appendChild(css);
  function ruhig() { var h = new Date().getHours(); return window.SPARFLAMME || h >= 22 || h < 7 || document.hidden; }
  function kachel(a) { return document.querySelector('#home .ht[data-a="' + a + '"]'); }
  function vorbereiten(k) { if (k.classList.contains("kbild")) return; k.classList.add("kbild");
    [].slice.call(k.childNodes).forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) { var sp = document.createElement("em"); sp.className = "klab"; sp.textContent = n.textContent; k.replaceChild(sp, n); } }); }

  /* ---- Fernsehen: Standbild ---- */
  var tvV = null, tvZuletzt = 0, TV_ALLE = 3 * 3600e3;
  function tvBild() {
    return;   // abgeschaltet: kein Live-Bild mehr auf der Fernsehen-Kachel
    var k = kachel("tv"); if (!k || ruhig() || typeof streamAn !== "function" || typeof TV === "undefined") return;
    if (typeof cur !== "undefined" && cur !== "home") return;
    if (window.laeuftEtwas && laeuftEtwas()) return;   // läuft schon Musik/Film: nichts dazwischenfunken
    tvZuletzt = Date.now();
    if (!tvV) { vorbereiten(k); tvV = document.createElement("video"); tvV.className = "kbg"; tvV.muted = true; tvV.setAttribute("muted", ""); tvV.setAttribute("playsinline", ""); tvV.setAttribute("aria-hidden", "true");
      var sch = document.createElement("i"); sch.className = "kschl"; var lv = document.createElement("b"); lv.className = "klive"; lv.textContent = "● NDR";
      k.insertBefore(sch, k.firstChild); k.insertBefore(tvV, k.firstChild); k.appendChild(lv); }
    var fertig = false, uhr = setTimeout(stopp, 15000);
    function stopp() { if (fertig) return; fertig = true; clearTimeout(uhr);
      try { tvV.pause(); if (tvV._hls) { tvV._hls.stopLoad(); } else { /* iPad: Bild bleiben lassen, Laden endet mit Pause */ } } catch (e) {} }
    tvV.onplaying = function () { setTimeout(function () { if (tvV.videoWidth) { tvV.classList.add("da"); k.classList.add("hat"); } stopp(); }, 2500); };
    var url = TV[0][2]; for (var i = 0; i < TV.length; i++) if (/NDR/.test(TV[i][1])) { url = TV[i][2]; break; }
    streamAn(tvV, url, true).catch(stopp);
  }
  /* geht Mutti in den Fernseher, darf das Kachel-Video nicht weiterladen */
  var _show = window.show; if (typeof _show === "function") window.show = function (id) { if (id !== "home" && tvV) { try { tvV.pause(); if (tvV._hls) tvV._hls.stopLoad(); } catch (e) {} } return _show.apply(this, arguments); };

  /* ---- Familie: hochgeladenes Foto ---- */
  var fotoZuletzt = 0, fotoNr = -1, FOTO_ALLE = 20 * 60000;
  function fotoBild() {
    return;   // abgeschaltet: Familie-Kachel wieder ohne Foto
    var k = kachel("familie"); if (!k || ruhig() || !window.fotosHolenKachel || typeof imgUrl !== "function") return;
    fotoZuletzt = Date.now();
    fotosHolenKachel().then(function (l) { if (!l || !l.length) return;
      fotoNr = (fotoNr + 1 + Math.floor(Math.random() * Math.max(1, l.length - 1))) % l.length;
      return imgUrl(l[fotoNr].foto).then(function (u) {
        vorbereiten(k);
        var alt = k.querySelector("img.kbg"), im = document.createElement("img"); im.className = "kbg"; im.alt = "";
        if (!k.querySelector(".kschl")) { var sch = document.createElement("i"); sch.className = "kschl"; k.insertBefore(sch, k.firstChild); }
        im.onload = function () { k.insertBefore(im, k.firstChild); requestAnimationFrame(function () { im.classList.add("da"); k.classList.add("hat"); }); if (alt) setTimeout(function () { alt.remove(); }, 1400); };
        im.src = u; }); }).catch(function () {});
  }

  setTimeout(function () { fotoBild(); tvBild(); }, 8000);
  setInterval(function () {
    if (typeof cur !== "undefined" && cur !== "home") return;
    if (Date.now() - fotoZuletzt > FOTO_ALLE) fotoBild();
    if (Date.now() - tvZuletzt > TV_ALLE) tvBild();
  }, 60000);
})();
