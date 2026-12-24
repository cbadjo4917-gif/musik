/* ---------- Aus dem Cockpit: sofort etwas zeigen, ansagen lassen, wiederkehrende Erinnerungen ----------
   Fernbefehle (unterschrieben): { c: "zeigen", art: "foto"|"text"|"video", pfad, text, video, wer }
                                 { c: "ansage", t, wer }
                                 { c: "erinnerungen" }  → Liste sofort neu holen
   Erinnerungen liegen unterschrieben im Postfach _erinnerungen: { liste: [{ id, text, zeit: "HH:MM", tage: [0..6], datum: "YYYY-MM-DD", ansage }] } */
(function () {
  var css = document.createElement("style");
  css.textContent = "#liveZeig{position:fixed;inset:0;z-index:95;background:#111;display:none;flex-direction:column;align-items:center;justify-content:center;padding:18px;gap:14px}" +
    "#liveZeig.on{display:flex}#liveZeig .lzi{width:100%;display:flex;justify-content:center}#liveZeig .lzv{color:#ffd400;font:800 clamp(22px,3.4vw,32px)/1.2 Figtree,system-ui,sans-serif;text-align:center}" +
    "#liveZeig img{max-width:100%;max-height:calc(100vh - 230px);border-radius:16px;object-fit:contain;box-shadow:0 8px 30px rgba(0,0,0,.6)}" +
    "#liveZeig .lzt{color:#fff;font:700 clamp(28px,5vw,54px)/1.3 Figtree,system-ui,sans-serif;text-align:center;max-width:92%;white-space:pre-wrap}" +
    "#liveZeig .lzk{color:#e5e5e5;font:600 clamp(20px,2.8vw,26px)/1.3 Figtree,system-ui,sans-serif;text-align:center;max-width:92%}" +
    "#liveZeig .lzx{flex:none;background:#ffd400;color:#111;font:900 clamp(24px,3.4vw,32px)/1 Figtree,system-ui,sans-serif;padding:20px 44px;border-radius:18px;border:0}";
  document.head.appendChild(css);
  var box = document.createElement("div"); box.id = "liveZeig"; box.innerHTML = '<div class="lzv"></div><div class="lzi"></div><div class="lzk"></div><div class="lzx" data-act="liveZu">Schließen</div>';
  document.body.appendChild(box);
  var zuT = 0;
  ACT.liveZu = function () { box.classList.remove("on"); clearTimeout(zuT); box.querySelector(".lzi").innerHTML = ""; };
  function wecken() { var nr = document.getElementById("nachtruhe"); if (nr) nr.classList.remove("on"); }
  function sprich(auftrag, satz) { var ok = false; try { ok = window.kiErzaehle && kiErzaehle(auftrag); } catch (e) {} if (!ok && window.kiAnsage) kiAnsage(satz, true); }

  window.liveZeigen = function (c) {
    var wer = String(c.wer || "Die Familie").slice(0, 40); wecken();
    if (c.art === "video" && c.video) {
      try { items = [{ id: String(c.video), title: c.text || "Video" }]; watchBack = "home"; play(0); } catch (e) {}
      sprich("(" + wer + " hat dir gerade ein Video auf den Bildschirm geschickt" + (c.text ? ": „" + c.text + "“" : "") + ". Sag es ihr kurz und fröhlich in einem Satz.)", wer + " schickt Ihnen ein Video.");
      return;
    }
    try { if (typeof player !== "undefined" && player && player.pauseVideo && (cur === "watch" || cur === "tvwatch")) player.pauseVideo(); } catch (e) {}
    var i = box.querySelector(".lzi"), k = box.querySelector(".lzk"); i.innerHTML = ""; k.textContent = "";
    box.querySelector(".lzv").textContent = wer + " zeigt " + (window.anr ? anr("Ihnen", "dir") : "Ihnen") + (c.art === "foto" ? " ein Foto" : " etwas");
    if (c.art === "ton" && c.pfad) {   // Sprachnachricht: groß anzeigen, Ton, dann die Stimme abspielen
      box.querySelector(".lzv").textContent = "🎙 Sprachnachricht von " + wer;
      var t2 = document.createElement("div"); t2.className = "lzx"; t2.style.background = "#fff"; t2.textContent = "▶ Nochmal anhören"; t2.setAttribute("data-act", "tonSpielen"); t2.setAttribute("data-a", c.pfad); i.appendChild(t2);
      box.classList.add("on"); clearTimeout(zuT); zuT = setTimeout(ACT.liveZu, 15 * 60000);
      try { gong(); } catch (e) {}
      window.__tonAntwortAn = c.von || "";
      setTimeout(function () { tonSpielen(c.pfad, function () {   // danach: möchte sie antworten? Er hört dann ihre Stimme
        setTimeout(function () {
          if (window.kiMessung) kiMessung("ton_antwort");
          var ok = false; try { ok = window.kiErzaehle && kiErzaehle("(Die Sprachnachricht von " + wer + " ist gerade zu Ende. Frag sie freundlich, ob sie " + wer + " auch etwas sagen möchte – und sag ihr dazu, dass " + wer + " dann ihre eigene Stimme hört, so wie sie gerade seine gehört hat. Sagt sie ja, ruf sprachnachricht_aufnehmen für " + wer + " auf. Sagt sie nein, ist das in Ordnung.)"); } catch (e) {}
          if (!ok && window.kiMessung) kiMessung(null);
        }, 1200); }); }, 1600);
      return;
    }
    var viele = c.art === "foto" && Array.isArray(c.pfade) && c.pfade.length > 1 ? c.pfade.slice(0, 30) : null;
    if (viele) {   // mehrere Fotos: große Pfeile, „2 von 5“, blättert auch von selbst weiter
      box.querySelector(".lzv").textContent = wer + " zeigt " + (window.anr ? anr("Ihnen", "dir") : "Ihnen") + " " + viele.length + " Fotos";
      var im2 = document.createElement("img"); im2.alt = ""; var nr = 0, auto = 0;
      var zl = document.createElement("div"); zl.style.cssText = "display:flex;align-items:center;justify-content:center;gap:18px;width:100%";
      function pfeil(t, d) { var b = document.createElement("button"); b.textContent = t; b.style.cssText = "flex:none;width:90px;height:90px;border-radius:50%;border:0;background:#ffd400;color:#111;font:900 46px/1 system-ui;cursor:pointer"; b.onclick = function (e) { e.stopPropagation(); zeig(nr + d, true); }; return b; }
      function zeig(n, hand) { nr = (n + viele.length) % viele.length; (window.imgUrl ? imgUrl(viele[nr]) : Promise.resolve(viele[nr])).then(function (u) { im2.src = u; }).catch(function () {});
        k.textContent = (c.text ? c.text + " · " : "") + "Foto " + (nr + 1) + " von " + viele.length;
        clearInterval(auto); auto = setInterval(function () { if (!box.classList.contains("on")) { clearInterval(auto); return; } zeig(nr + 1); }, hand ? 25000 : 12000); }
      zl.appendChild(pfeil("‹", -1)); zl.appendChild(im2); zl.appendChild(pfeil("›", 1)); i.appendChild(zl);
      im2.style.maxWidth = "calc(100% - 230px)"; zeig(0);
    } else if (c.art === "foto" && c.pfad) { var im = document.createElement("img"); im.alt = ""; i.appendChild(im);
      (window.imgUrl ? imgUrl(c.pfad) : Promise.resolve(c.pfad)).then(function (u) { im.src = u; }).catch(function () {}); if (c.text) k.textContent = c.text; }
    else { var t = document.createElement("div"); t.className = "lzt"; t.textContent = c.text || ""; i.appendChild(t); }
    box.classList.add("on"); clearTimeout(zuT); zuT = setTimeout(ACT.liveZu, 15 * 60000);
    try { gong(); } catch (e) {}
    setTimeout(function () { sprich("(" + wer + " zeigt dir gerade " + (viele ? viele.length + " Fotos (sie kann mit den gelben Pfeilen blättern)" : c.art === "foto" ? "ein Foto" : "etwas") + " auf dem Bildschirm" + (c.text ? ", dazu steht: „" + c.text + "“" : "") +
      ". Du siehst es selbst nicht. Sag ihr kurz und herzlich in ein, zwei Sätzen, dass " + wer + " ihr das gerade zeigt" + (c.art !== "foto" && c.text ? ", und lies den Text vor" : "") + ".)",
      wer + " zeigt Ihnen " + (viele ? viele.length + " Fotos." : c.art === "foto" ? "ein Foto." : "etwas: " + (c.text || ""))); }, 1500);
  };
  /* Sprachnachricht abspielen (aus der Post oder sofort aus dem Cockpit) */
  var tonEl = null;
  window.tonSpielen = function (pfad, fertig) {
    try { if (tonEl) { tonEl.pause(); } } catch (e) {}
    try { if (window.kiLaeuft && kiLaeuft() && window.kiBeenden) kiBeenden(); } catch (e) {}
    try { if (typeof player !== "undefined" && player && player.pauseVideo) player.pauseVideo(); } catch (e) {}
    var typ = /\.webm$/.test(pfad) ? "audio/webm" : "audio/mp4";
    return (/^https?:/.test(pfad) ? fetch(pfad) : raw(pfad)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) { return URL.createObjectURL(new Blob([b], { type: typ })); }).then(function (u) { tonEl = new Audio(u); tonEl.volume = 1; if (fertig) tonEl.onended = fertig; return tonEl.play(); }).catch(function () {});
  };
  ACT.tonSpielen = function (pfad) { tonSpielen(pfad); };
  /* Ihre Stimme aufnehmen und an ein Familienmitglied schicken (nach Frage der KI) */
  var aufn = null;
  function tonTyp() { var l = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"]; for (var i = 0; i < l.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(l[i])) return l[i]; return ""; }
  window.stimmeAufnehmen = function (anId, anName, nachher) {   // nachher(url, dauer): statt Post z. B. ins Buch legen
    if (!window.MediaRecorder || aufn) return;
    var i = box.querySelector(".lzi"), k = box.querySelector(".lzk"); i.innerHTML = ""; k.textContent = "";
    box.querySelector(".lzv").textContent = "🎙 Ich nehme auf – sprechen Sie jetzt zu " + anName;
    var pk = document.createElement("div"); pk.style.cssText = "width:90px;height:90px;border-radius:50%;background:#dc2626;animation:kilpp 1s ease-in-out infinite;margin:10px auto"; i.appendChild(pk);
    k.textContent = "Wenn Sie fertig sind, einfach still sein. Den Rest mache ich von selbst.";
    var x = box.querySelector(".lzx"); x.textContent = "Fertig"; x.setAttribute("data-act", "aufnFertig");
    box.classList.add("on"); clearTimeout(zuT);
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (stream) {
      var typ = tonTyp(), st = [], r = typ ? new MediaRecorder(stream, { mimeType: typ }) : new MediaRecorder(stream), start = Date.now(), laut = 0, still = Date.now();
      aufn = { r: r, stream: stream, abbruch: false };
      // der beim Tippen freigegebene Ton-Kanal: ein neuer bliebe auf dem iPad ohne Tipp stumm, dann würde die Stille nie erkannt
      var geteilt = window.kiAudio ? kiAudio() : null, ctx = geteilt || new (window.AudioContext || window.webkitAudioContext)(), leise = 0, folge = 0, an = ctx.createAnalyser(), q = ctx.createMediaStreamSource(stream), lebt = false; try { ctx.resume(); } catch (e) {}
      an.fftSize = 512; q.connect(an); var buf = new Uint8Array(an.fftSize);
      // Stille erkennen: Pegelmessung. Liefert sie gar nichts (Audio gesperrt), nur nach Zeit bzw. Fertig-Knopf beenden.
      var uhr = setInterval(function () { an.getByteTimeDomainData(buf); var mx = 0; for (var j = 0; j < buf.length; j++) { var d = Math.abs(buf[j] - 128); if (d) lebt = true; mx = Math.max(mx, d); }
        // Grundrauschen mitlernen (Fernseher nebenan, Lüfter): nur was deutlich darüber liegt, ist ihre Stimme
        leise = leise ? (mx < leise ? leise * 0.7 + mx * 0.3 : leise * 0.99 + mx * 0.01) : Math.min(mx, 10);
        if (mx > Math.max(12, leise * 2.2)) { folge++; if (folge > 1) { laut = 1; still = Date.now(); } } else folge = 0;
        var t = Date.now() - start, ruhig = Date.now() - still;
        k.textContent = lebt && laut && ruhig > 2500 ? (nachher ? "Wird gleich gespeichert … oder einfach weitersprechen." : "Wird gleich verschickt … oder einfach weitersprechen.") : "Wenn Sie fertig sind, einfach still sein. Den Rest mache ich von selbst.";
        if (t > (lebt ? 180000 : 60000) || (lebt && laut && ruhig > 5000) || (lebt && !laut && t > 15000)) ACT.aufnFertig(); }, 200);
      r.ondataavailable = function (e) { if (e.data && e.data.size) st.push(e.data); };
      r.onstop = function () { clearInterval(uhr); try { q.disconnect(); if (!geteilt) ctx.close(); } catch (e) {} stream.getTracks().forEach(function (t) { t.stop(); });
        var a2 = aufn; aufn = null; x.setAttribute("data-act", "liveZu"); x.textContent = "Schließen";
        if ((lebt && !laut) || Date.now() - start < 1500) { box.querySelector(".lzv").textContent = nachher ? "Es war nichts zu hören – nichts gespeichert." : "Es war nichts zu hören – nichts verschickt."; zuT = setTimeout(ACT.liveZu, 6000); return; }
        box.querySelector(".lzv").textContent = nachher ? "Wird gespeichert …" : "Wird verschickt …"; i.innerHTML = ""; k.textContent = "";
        var mime = r.mimeType || typ || "audio/mp4", ext = /webm/.test(mime) ? "webm" : "m4a", name = "ton-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "." + ext, dauer = Math.round((Date.now() - start) / 1000);
        var hoch = function (n) { return fetch(SUPA_URL + "/storage/v1/object/mutti-fotos/" + name, { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": mime.split(";")[0] }, body: new Blob(st, { type: mime.split(";")[0] }) })
          .then(function (rr) { if (!rr.ok && rr.status !== 409) throw new Error(rr.status); return { ok: true }; }).catch(function (e) { if (n >= 3) throw e; return new Promise(function (ok) { setTimeout(ok, 2000 * n); }).then(function () { return hoch(n + 1); }); }); };   // Funkloch: von selbst nochmal
        hoch(1)
          .then(function (rr) { if (nachher) return Promise.resolve(nachher(SUPA_URL + "/storage/v1/object/public/mutti-fotos/" + name, dauer)).then(function () { return { ok: true, buch: true }; });
            return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
            body: JSON.stringify({ an: anId, text: "🎙 Sprachnachricht (" + dauer + " Sek.)", foto: SUPA_URL + "/storage/v1/object/public/mutti-fotos/" + name }) }); })
          .then(function (rr) { if (!rr.ok) throw new Error(rr.status); box.querySelector(".lzv").textContent = rr.buch ? "✓ Ihre Stimme ist jetzt in Ihrem Buch – für Kinder und Enkel, auch noch in vielen Jahren." : "✓ Verschickt! " + anName + " hört gleich Ihre Stimme."; try { postCache = null; } catch (e) {} zuT = setTimeout(ACT.liveZu, 6000); })
          .catch(function () { box.querySelector(".lzv").textContent = "Das hat leider nicht geklappt."; zuT = setTimeout(ACT.liveZu, 8000); }); };
      r.start(1000);
    }).catch(function () { box.querySelector(".lzv").textContent = "Das Mikrofon geht gerade nicht."; x.setAttribute("data-act", "liveZu"); x.textContent = "Schließen"; });
  };
  ACT.aufnFertig = function () { if (aufn && aufn.r.state === "recording") aufn.r.stop(); };
  // Bildschirm aus oder App verlassen: die Aufnahme gilt als fertig und geht raus
  document.addEventListener("visibilitychange", function () { if (document.hidden) ACT.aufnFertig(); });
  window.liveAnsage = function (c) {
    if (!c.t) return; wecken(); try { gong(); } catch (e) {}
    var wer = String(c.wer || "die Familie").slice(0, 40);
    // danach ganz Ohr: sie kann gleich antworten, die Antwort geht direkt an den Absender
    setTimeout(function () { if (window.kiGanzOhr) kiGanzOhr(60);
      sprich("(Nachricht von " + wer + ", sag sie ihr jetzt von dir aus, freundlich und in deinen Worten: „" + String(c.t).slice(0, 500) + "“ Frag sie dann, ob sie " + wer + " gleich etwas dazu sagen möchte – du schickst es " + wer + " sofort. " +
        "Biete ihr außerdem augenzwinkernd an, " + wer + " etwas Schnippisches zurückzuschreiben, und mach ihr dazu zwei kurze, liebevoll freche Vorschläge, die genau zur Nachricht passen (z. B. „Soll ich ihm schreiben: ‚Schmück du mal lieber deinen eigenen Baum!‘ – oder: ‚Nur wenn du die Kugeln aufhängst!‘?“). Wählt sie einen aus oder sagt „ja, das“, schick genau den. " +
        "Hör geduldig zu. Antwortet sie, schick ihre Antwort möglichst in ihren eigenen Worten SOFORT mit nachricht_senden an " + wer + " – in diesem Fall ohne vorher noch einmal vorzulesen oder nachzufragen – und sag kurz, dass es unterwegs ist. Will sie nichts sagen, ist das völlig in Ordnung.)", String(c.t));
      setTimeout(function () { if (window.kiGanzOhr && !(window.kiLaeuft && kiLaeuft())) kiGanzOhr(0); }, 120000); }, 1400);
  };

  /* ---------- Erinnerungen ---------- */
  function lesen() { try { return JSON.parse(localStorage.getItem("erinnerungen") || "[]") || []; } catch (e) { return []; } }
  function holen() {
    if (typeof SUPA_URL === "undefined" || (typeof VORSCHAU !== "undefined" && VORSCHAU)) return;
    fetch(SUPA_URL + "/rest/v1/antworten?select=id,text&an=eq._erinnerungen&order=id.desc&limit=5", { headers: { apikey: SUPA_KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
        return Promise.all(l.map(function (x) { return window.siegelPruefen ? siegelPruefen(postToken, "_erinnerungen", x.text) : null; })).then(function (vs) {
          var v = vs.filter(function (x) { return x && x.m && Array.isArray(x.m.liste); })[0]; if (!v) return;
          if (v.echt) { var alt = +localStorage.getItem("erinnerungenTs") || 0; if (v.ts < alt) return; localStorage.setItem("erinnerungenTs", v.ts); }
          localStorage.setItem("erinnerungen", JSON.stringify(v.m.liste.slice(0, 60)));
          localStorage.setItem("erinnerungenWeg", JSON.stringify(Array.isArray(v.m.weg) ? v.m.weg : []));
        }); }).catch(function () {});
  }
  window.erinnerungenHolen = holen;
  setTimeout(holen, 4000); setInterval(holen, 10 * 60000);
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function pruefen() {
    var n = new Date(), hm = ("0" + n.getHours()).slice(-2) + ":" + ("0" + n.getMinutes()).slice(-2), heute = iso(n), schon = {};
    try { schon = JSON.parse(localStorage.getItem("erinnertAm") || "{}") || {}; } catch (e) {}
    lesen().forEach(function (r) {
      if (!r || !r.text || r.zeit !== hm) return;
      if (r.datum ? r.datum !== heute : (r.tage && r.tage.length && r.tage.indexOf(n.getDay()) < 0)) return;
      var k = heute + " " + r.id; if (schon[k]) return; schon[k] = 1;
      wecken(); try { gong(); } catch (e) {}
      try { band.push({ t: "⏰ " + r.text, bis: Date.now() + 3600000 }); bandSave(); lastTick = ""; tickClock(); } catch (e) {}
      if (r.ansage !== false) setTimeout(function () { if (window.kiMessung) kiMessung("erinnerung"); sprich("(Erinnerung, die die Familie für sie eingestellt hat – sag sie ihr jetzt freundlich und deutlich in deinen Worten: „" + r.text + "“)", r.text); }, 1400);
    });
    Object.keys(schon).forEach(function (k) { if (k.slice(0, 10) < heute) delete schon[k]; });
    try { localStorage.setItem("erinnertAm", JSON.stringify(schon)); } catch (e) {}
  }
  setInterval(pruefen, 20000);
  window.erinnerungWissen = function () { var l = lesen(); if (!l.length) return "";
    var WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
    l = l.filter(function (r) { return r.typ !== "zwischendurch"; }); if (!l.length) return "";
    return "Feste Erinnerungen, die die Familie eingestellt hat: " + l.slice(0, 15).map(function (r) { return r.text + " (" + (r.datum ? r.datum : r.tage && r.tage.length ? r.tage.map(function (t) { return WT[t]; }).join(", ") : "täglich") + " " + r.zeit + " Uhr)"; }).join("; ") + ". ";
  };
})();
