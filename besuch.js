/* ---------- Besuch angekündigt (aus dem Cockpit: „Ich komme vorbei“) ----------
   Klingelt deutlich (Türglocke, dreimal), weckt den Bildschirm, die KI sagt es an, das Laufband zeigt es bis zur Ankunft,
   und die KI weiß es für Gespräche. Kommt als unterschriebener Fernbefehl { c: "besuch", wer, ab, tag }. */
(function () {
  var WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], MO = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  function uhr(d) { return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2) + " Uhr"; }
  function tagText(d) { var h = new Date(); h.setHours(0, 0, 0, 0); var t = new Date(d); t.setHours(0, 0, 0, 0); var n = Math.round((t - h) / 86400000);
    return n === 0 ? "heute" : n === 1 ? "morgen, " + WT[d.getDay()] : n === 2 ? "übermorgen, " + WT[d.getDay()] : "am " + WT[d.getDay()] + ", " + d.getDate() + ". " + MO[d.getMonth()]; }
  function wannText(b) { var d = new Date(b.ab), min = Math.round((b.ab - Date.now()) / 60000);
    if (b.tag) return tagText(d);
    if (min <= 90 && min >= 0) return "in etwa " + (min < 2 ? "einer Minute" : min + " Minuten") + " (gegen " + uhr(d) + ")";
    return tagText(d) + " um " + uhr(d); }

  // Türglocke: Ding-Dong, dreimal, deutlich lauter und länger als der Hinweiston bei Flugzeugen
  function klingeln() { try { var A = window.AudioContext || window.webkitAudioContext; var c = window.__klingelCtx || (window.__klingelCtx = new A()); if (c.resume) c.resume(); var t0 = c.currentTime + 0.05;
    for (var r = 0; r < 3; r++) [[659, 0], [523, 0.55]].forEach(function (n) { var t = t0 + r * 1.6 + n[1];
      [1, 2.01, 3.02].forEach(function (ob, j) { var o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = n[0] * ob;
        var v = [0.7, 0.18, 0.08][j]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1.55); }); }); } catch (e) {} }

  function liste() { try { return (JSON.parse(localStorage.getItem("besuche") || "[]") || []).filter(function (b) { return b.ab > Date.now() - 3 * 3600000; }); } catch (e) { return []; } }
  window.besuchWissen = function () { var l = liste(); if (!l.length) return "";
    return "ANGEKÜNDIGTER BESUCH: " + l.map(function (b) { return b.wer + " kommt " + wannText(b); }).join("; ") + ". Freu dich mit ihr darauf, wenn es passt. ";
  };

  window.besuchAnsagen = function (b) {
    if (!b || !b.wer || !b.ab) return;
    var l = liste().filter(function (x) { return x.wer !== b.wer; }); l.push({ wer: String(b.wer).slice(0, 40), ab: +b.ab, tag: !!b.tag }); try { localStorage.setItem("besuche", JSON.stringify(l)); } catch (e) {}
    var nr = document.getElementById("nachtruhe"); if (nr) nr.classList.remove("on");
    try { if (typeof player !== "undefined" && player && player.pauseVideo && (cur === "watch" || cur === "tvwatch")) player.pauseVideo(); } catch (e) {}
    var w = wannText(b), satz = b.wer + " kommt " + w + " zu Besuch!";
    klingeln();
    var stunden = Math.max(1, Math.min(72, (b.ab - Date.now()) / 3600000 + (b.tag ? 24 : 1)));
    var fest = b.tag ? tagText(new Date(b.ab)) : (tagText(new Date(b.ab)) === "heute" ? "heute gegen " : tagText(new Date(b.ab)) + " gegen ") + (b.tag ? "" : uhr(new Date(b.ab)));
    try { band.push({ t: "🔔 " + b.wer + " kommt " + fest + "!", bis: Date.now() + stunden * 3600000 }); bandSave(); lastTick = ""; tickClock(); } catch (e) {}   // ins Laufband, ohne zweiten Ton
    setTimeout(function () {
      var ok = false; try { ok = window.kiErzaehle && kiErzaehle("(Wichtige Nachricht, sag sie ihr jetzt sofort von dir aus, fröhlich und deutlich in ein bis zwei Sätzen: " + b.wer + " hat gerade Bescheid gegeben und kommt " + w + " zu Besuch. " +
        "Nenn die Zeit so, dass sie sie sich gut merken kann. Danach kurz abwarten, ob sie etwas sagen möchte.)"); } catch (e) {}
      if (!ok && window.kiAnsage) kiAnsage(satz, true);
    }, 5200);
  };
})();
