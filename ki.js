/* ---------- Unterhalten: Sprach-KI (Gemini Live) ----------
   Der Schlüssel steht nur auf Muttis Gerät (Einrichtung: 5x auf "Version" tippen), nie im Code.
   Ablauf: Mikrofon -> 16 kHz PCM -> WebSocket -> Gemini antwortet mit Stimme (24 kHz PCM)
   und ruft bei Bedarf Funktionen der App auf (Musik, Gedicht, Lexikon, Nachricht, Anrufen). */
(function () {
  var MAX_MIN_TAG = 45, MAX_MIN_GESPRAECH = 10, STILLE_ENDE = 70;   // Kostenbremse
  var WS_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=";
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var VORSCHAU_AN = typeof VORSCHAU !== "undefined" && VORSCHAU;

  var ws = null, ctx = null, stream = null, src = null, proc = null, playT = 0, quellen = [], start = 0, letzteSprache = 0,
    bereit = false, versuch = 0, endeNachAntwort = false, timer = null, ich = "", sie = "", lauf = false, nachher = null, notT = null, bleib = false;
  // App-Aktion erst ausführen, wenn die KI ausgesprochen hat (sonst redet sie über die Musik)
  function plan(fn) { endeNachAntwort = true; nachher = fn; clearTimeout(notT); notT = setTimeout(function () { if (lauf && !spieltNoch()) beenden(); }, 9000); }

  /* ---------- Oberfläche ---------- */
  var css = document.createElement("style");
  css.textContent = ".kiorb{width:220px;height:220px;border-radius:50%;margin:18px auto;display:flex;align-items:center;justify-content:center;background:#7c3aed;border:6px solid #17201d;box-shadow:0 10px 30px rgba(124,58,237,.35);transition:transform .2s}" +
    ".kiorb svg{width:96px;height:96px}.kiorb.hoert{animation:kih 1.6s ease-in-out infinite}.kiorb.spricht{background:#16a34a;animation:kis .5s ease-in-out infinite alternate}.kiorb.denkt{background:#a16207}.kiorb.aus{background:#9aa5a0;animation:none}.kiorb.start{animation:kih 2.4s ease-in-out infinite}" +
    "@keyframes kih{0%,100%{box-shadow:0 0 0 0 rgba(124,58,237,.55)}50%{box-shadow:0 0 0 26px rgba(124,58,237,0)}}@keyframes kis{to{transform:scale(1.06)}}" +
    ".kistat{text-align:center;font-size:30px;font-weight:900;margin:4px 0 12px}.kitxt{background:#fff;border:3px solid #d9c9a8;border-radius:18px;padding:14px 16px;font-size:24px;line-height:1.45;margin-bottom:12px;min-height:60px}" +
    ".kitxt b{display:block;font-size:17px;color:#7c3aed;margin-bottom:2px}.kitxt.du b{color:#555}.c13{background:#7c3aed}";
  document.head.appendChild(css);
  var MIC = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="17" y="6" width="14" height="24" rx="7" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="3"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M17 42h14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  var sec = document.createElement("section"); sec.id = "ki"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="kiZurueck">← Zurück zum Start</div><h1 style="text-align:center">Unterhalten</h1>' +
    '<div id="kiOrb" data-act="kiStart" class="kiorb start">' + MIC + '</div><div class="kistat" id="kiStat">Zum Sprechen auf den Kreis tippen</div>' +
    '<div class="kitxt du" id="kiDu" style="display:none"><b>Sie</b><span></span></div><div class="kitxt" id="kiSie" style="display:none"><b>Antwort</b><span></span></div>' +
    '<div class="big" data-act="kiStop" id="kiStopBtn" style="background:#b22222;display:none">Gespräch beenden</div>' +
    '<div class="hint" style="font-size:19px">Sie können einfach fragen, zum Beispiel:<br>„Spiel mir Heintje.“ · „Lies mir ein Gedicht von Rilke vor.“ · „Schreib Jo, dass ich mich gefreut habe.“ · „Ruf Jo an.“</div>';
  var home = document.getElementById("home"); home.parentNode.insertBefore(sec, home.nextSibling);
  // Kachel oben, über die ganze Breite
  var grid = home.querySelector(".hgrid"), tile = document.createElement("div");
  tile.className = "ht wide c13"; tile.setAttribute("data-act", "go"); tile.setAttribute("data-a", "ki");
  tile.innerHTML = '<span class="ic">' + MIC + "</span>Unterhalten";
  grid.insertBefore(tile, grid.firstChild);
  if (typeof GO_OK !== "undefined") GO_OK.push("ki");

  // Einrichtung: Schlüssel und Stimme, nur auf diesem Gerät
  var setup = document.getElementById("setup"), back = setup.querySelector(".back"), box = document.createElement("div");
  box.innerHTML = '<h2 style="margin-top:26px">Unterhalten (Gemini)</h2><div class="hint">Gemini-API-Schlüssel aus Google AI Studio. Bleibt nur auf diesem Gerät.</div>' +
    '<input id="kiKey" type="text" placeholder="AIza… hier einfügen" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:100%;font-size:18px;padding:14px;border:3px solid #999;border-radius:12px">' +
    '<div class="hint" style="margin-top:10px">Stimme</div><select id="kiVoice" style="width:100%;font-size:20px;padding:12px;border:3px solid #999;border-radius:12px">' +
    ["Aoede", "Kore", "Leda", "Zephyr", "Charon", "Orus", "Puck", "Fenrir"].map(function (v) { return "<option>" + v + "</option>"; }).join("") + "</select>" +
    '<div class="hint" style="margin-top:10px">Anrede (leer = „Sie“, sonst z. B. „Mutti“)</div><input id="kiAnrede" type="text" style="width:100%;font-size:18px;padding:14px;border:3px solid #999;border-radius:12px">' +
    '<div class="hint" style="margin-top:10px">Modell (nur ändern, wenn Google es umbenennt)</div><input id="kiModel" type="text" style="width:100%;font-size:18px;padding:14px;border:3px solid #999;border-radius:12px">' +
    '<div class="big green" data-act="kiSave" style="margin-top:12px">Prüfen und speichern</div><div class="msg" id="kiMsg" style="font-size:20px"></div>';
  setup.insertBefore(box, back);
  function setupFuellen() { $("kiVoice").value = ls("kiVoice", "Aoede"); $("kiAnrede").value = ls("kiAnrede", ""); $("kiModel").value = ls("kiModel", "gemini-3.8-live");
    $("kiMsg").textContent = ls("kiKey", "") ? "Schlüssel ist eingerichtet ✓" : ""; }
  setupFuellen();
  // Schlüssel prüfen: fragt bei Google, welche Sprachmodelle dieser Schlüssel nutzen darf, und stellt das passende ein
  function kiPruefen(k) {
    $("kiMsg").textContent = "Prüfe den Schlüssel bei Google …";
    return fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&key=" + encodeURIComponent(k))
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (!x.ok) { var m = (x.d && x.d.error && (x.d.error.message || x.d.error.status)) || "unbekannter Fehler";
          throw new Error(/API key not valid|API_KEY_INVALID/i.test(m) ? "Google kennt diesen Schlüssel nicht. Bitte noch einmal ganz kopieren (beginnt mit AIza, ca. 39 Zeichen, ohne Leerzeichen)." :
            /location|region|country/i.test(m) ? "Google erlaubt die Schnittstelle für dieses Konto oder Land nicht: " + m :
            /disabled|not been used|SERVICE_DISABLED/i.test(m) ? "Die Gemini-Schnittstelle ist im Projekt noch nicht eingeschaltet: " + m : m); }
        var live = (x.d.models || []).filter(function (mo) { return (mo.supportedGenerationMethods || []).indexOf("bidiGenerateContent") > -1; })
          .map(function (mo) { return mo.name.replace(/^models\//, ""); });
        if (!live.length) throw new Error("Der Schlüssel geht, aber dieses Konto darf kein Sprachmodell (Live) nutzen. Vielleicht muss in AI Studio erst die Abrechnung eingerichtet werden.");
        var tts = (x.d.models || []).filter(function (mo) { return /tts/i.test(mo.name) && (mo.supportedGenerationMethods || []).indexOf("generateContent") > -1; }).map(function (mo) { return mo.name.replace(/^models\//, ""); });
        tts.sort(function (a, b) { return (/pro/i.test(a) ? 1 : 0) - (/pro/i.test(b) ? 1 : 0); }); if (tts[0]) lsSet("kiTts", tts[0]);
        var jetzt = ls("kiModel", "gemini-3.8-live");
        if (live.indexOf(jetzt) < 0) {
          live.sort(function (a, b) { var s = function (n) { return (/preview|exp/i.test(n) ? 10 : 0) + (/native-audio|live/i.test(n) ? 0 : 5) + (/translate/i.test(n) ? 50 : 0); }; return s(a) - s(b); });
          jetzt = live[0]; lsSet("kiModel", jetzt); $("kiModel").value = jetzt;
        }
        $("kiMsg").textContent = "✓ Schlüssel funktioniert. Sprachmodell: " + jetzt + ". Jetzt auf dem Startbildschirm „Unterhalten“ ausprobieren.";
        return true;
      }).catch(function (e) { $("kiMsg").textContent = "✗ " + (e && e.message || "Keine Verbindung zu Google."); return false; });
  }
  ACT.kiSave = function () {
    var k = $("kiKey").value.replace(/\s+/g, "").replace(/^["'„“]|["'„“]$/g, "");
    lsSet("kiVoice", $("kiVoice").value); lsSet("kiAnrede", $("kiAnrede").value.trim()); if ($("kiModel").value.trim()) lsSet("kiModel", $("kiModel").value.trim());
    if (!k) k = ls("kiKey", "");
    if (!k) { $("kiMsg").textContent = "Bitte zuerst den Schlüssel einfügen."; return; }
    kiPruefen(k).then(function (ok) { if (ok) { lsSet("kiKey", k); $("kiKey").value = ""; } });
  };

  var pill = document.createElement("div"); pill.id = "kiPill"; pill.setAttribute("data-act", "kiStop");
  pill.style.cssText = "position:fixed;top:calc(env(safe-area-inset-top) + 8px);right:10px;z-index:30;background:#7c3aed;color:#fff;font-size:20px;font-weight:900;border-radius:99px;padding:10px 16px;box-shadow:0 6px 16px rgba(0,0,0,.3);display:none";
  pill.textContent = "● Gespräch beenden"; document.body.appendChild(pill);
  setInterval(function () { pill.style.display = lauf && cur !== "ki" ? "" : "none"; }, 500);
  function status(t, art) { $("kiStat").textContent = t; $("kiOrb").className = "kiorb " + (art || ""); $("kiStopBtn").style.display = lauf ? "" : "none"; }
  function zeig(id, t) { var el = $(id); if (!t) { el.style.display = "none"; return; } el.style.display = ""; el.querySelector("span").textContent = t; }

  /* ---------- Was die KI in der App tun darf ---------- */
  var S = "STRING";
  var FUNKTIONEN = [
    { name: "musik_abspielen", description: "Spielt Musik oder ein Lied auf YouTube ab. Für Wünsche wie 'Spiel mir ...'.", parameters: { type: "OBJECT", properties: { suche: { type: S, description: "Suchbegriff, z. B. Interpret und Titel" } }, required: ["suche"] } },
    { name: "gedicht_oeffnen", description: "Öffnet ein Gedicht, ein Märchen oder eine Geschichte aus der freien Bibliothek (Wikisource) und liest es auf Wunsch vor.", parameters: { type: "OBJECT", properties: { titel: { type: S, description: "Titel, falls bekannt" }, autor: { type: S, description: "Dichter, falls genannt" }, vorlesen: { type: "BOOLEAN" } } } },
    { name: "lexikon_zeigen", description: "Zeigt einen Lexikon-Artikel (Wikipedia) mit Bild auf dem Bildschirm. Nur wenn sie etwas sehen oder nachlesen möchte.", parameters: { type: "OBJECT", properties: { begriff: { type: S } }, required: ["begriff"] } },
    { name: "nachricht_vorbereiten", description: "Bereitet eine Nachricht an ein Familienmitglied vor. Sie wird NICHT sofort gesendet: Auf dem Bildschirm erscheint sie zum Prüfen, sie tippt selbst auf Senden.", parameters: { type: "OBJECT", properties: { person: { type: S, description: "Name aus der Familienliste" }, text: { type: S, description: "Nachricht in ihren Worten, kurz" } }, required: ["person", "text"] } },
    { name: "anrufen", description: "Startet einen Anruf bei einem Familienmitglied. Das Gerät fragt danach noch einmal nach.", parameters: { type: "OBJECT", properties: { person: { type: S } }, required: ["person"] } },
    { name: "bitte_melden", description: "Schickt der Familie die Bitte, sich zu melden. Nutzen, wenn sie sagt, dass es ihr nicht gut geht, sie gestürzt ist, Hilfe braucht oder jemanden sprechen möchte.", parameters: { type: "OBJECT", properties: { grund: { type: S } } } },
    { name: "app_oeffnen", description: "Öffnet einen Bereich der App.", parameters: { type: "OBJECT", properties: { bereich: { type: S, enum: ["start", "post", "musik", "fernsehen", "gedichte", "spiele", "lexikon", "anrufen", "adventskalender"] } }, required: ["bereich"] } }
  ];
  function finde(name) {
    var n = (name || "").toLowerCase().replace(/[^a-zäöüß ]/g, "").trim(), ids = family(), best = null;
    ids.forEach(function (id) { var c = cname(id).toLowerCase(); if (!best && (c === n || id === n || c.split(" ")[0] === n.split(" ")[0] || c.indexOf(n) > -1 || n.indexOf(c) > -1)) best = id; });
    return best;
  }
  function familieText() { return family().map(function (id) { return cname(id); }).join(", ") || "(noch niemand eingetragen)"; }
  var BEREICH = { start: "home", post: "post", musik: "musik", fernsehen: "tv", gedichte: "hoeren", spiele: "spiele", lexikon: "lex", anrufen: "anrufen", adventskalender: "advent" };
  function ausfuehren(f) {
    var a = f.args || {};
    try {
      if (f.name === "musik_abspielen") { plan(function () { search(a.suche, a.suche, 90, true); }); return { ok: true, hinweis: "Musik wird gesucht und startet gleich." }; }
      if (f.name === "gedicht_oeffnen") {
        var q = 'incategory:"Gedicht" ' + [a.titel, a.autor].filter(Boolean).join(" ");
        if (!a.titel && !a.autor) q = 'incategory:"Gedicht"';
        return wsGet("action=query&list=search&srnamespace=0&srlimit=1" + (a.titel ? "" : "&srsort=random") + "&srsearch=" + encodeURIComponent(q))
          .then(function (d) { var l = d.query && d.query.search; if (!l || !l.length) throw 0; return l[0].title; })
          .then(function (t) {
            bleib = true; wsCtx = { title: t }; wsOpenText(t);   // Gedicht auf den Bildschirm, Gespräch läuft weiter
            return new Promise(function (ok) { var n = 0, iv = setInterval(function () { n++; var tx = $("gText").textContent;
              if ((tx && tx !== "Einen Moment…") || n > 24) { clearInterval(iv); ok(tx); } }, 400); })
              .then(function (tx) { return { ok: true, titel: $("gTitle").textContent, autor: $("gAuthor").textContent, text: (tx || "").slice(0, 5000),
                hinweis: a.vorlesen === false ? "Das Gedicht steht jetzt auf dem Bildschirm." : "Das Gedicht steht auf dem Bildschirm. Lies jetzt Titel, Dichter und das ganze Gedicht vollständig, langsam und mit Gefühl vor. Nichts kürzen, nichts erklären. Danach kurz fragen, ob es ihr gefallen hat." }; });
          }, function () { return { ok: false, fehler: "In der Bibliothek nichts gefunden." }; });
      }
      if (f.name === "lexikon_zeigen") {
        return wiki("action=query&list=search&srnamespace=0&srlimit=1&srsearch=" + encodeURIComponent(a.begriff)).then(function (d) {
          var l = d.query && d.query.search; if (!l || !l.length) return { ok: false, fehler: "Nichts gefunden." };
          plan(function () { lexFrom = "lex"; lexOpen(l[0].title, false); }); return { ok: true, artikel: l[0].title }; });
      }
      if (f.name === "nachricht_vorbereiten") {
        var id = finde(a.person); if (!id) return { ok: false, fehler: "Diese Person ist nicht in der Familienliste. Familie: " + familieText() };
        plan(function () { out.to = id; out.re = ""; out.type = "text"; askSend(a.text); });
        return { ok: true, an: cname(id), hinweis: "Die Nachricht steht jetzt auf dem Bildschirm. Sie muss selbst auf Senden tippen." };
      }
      if (f.name === "anrufen") {
        var id2 = finde(a.person); if (!id2) return { ok: false, fehler: "Diese Person ist nicht in der Familienliste. Familie: " + familieText() };
        if (!(contacts[id2] && contacts[id2].tel)) return { ok: false, fehler: "Für " + cname(id2) + " ist keine Telefonnummer eingetragen." };
        plan(function () { show("anrufen"); callId = id2; ACT.callGo(); });
        return { ok: true, hinweis: "Anruf bei " + cname(id2) + " wird gestartet. Gleich erscheint 'Anrufen?', dann auf Anrufen tippen." };
      }
      if (f.name === "bitte_melden") {
        var ids = family(), txt = "🙋 Bitte melde dich bei mir." + (a.grund ? " (" + a.grund + ")" : "");
        return Promise.all(ids.map(function (i) { return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: i, text: txt }) }); }))
          .then(function () { return { ok: true, hinweis: "Die Familie hat Bescheid bekommen." }; }, function () { return { ok: false, fehler: "Senden ging nicht." }; });
      }
      if (f.name === "app_oeffnen") { var z = BEREICH[a.bereich]; if (!z) return { ok: false }; plan(function () { show(z); }); return { ok: true }; }
    } catch (e) { return { ok: false, fehler: String(e) }; }
    return { ok: false, fehler: "unbekannt" };
  }

  function anweisung() {
    var n = new Date(), anrede = ls("kiAnrede", "");
    return "Du bist eine freundliche, geduldige Gesprächspartnerin in der App einer 95-jährigen Frau in Hamburg. Sprich Deutsch, langsam, deutlich, in kurzen Sätzen (meist 1 bis 3). " +
      (anrede ? "Sprich sie mit „" + anrede + "“ an und duze sie. " : "Sieze sie. ") +
      "Heute ist " + n.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", " + n.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr. " +
      "Ihre Familie in der App: " + familieText() + ". " +
      "Wiederhole gern etwas, wenn sie nachfragt, und werde nie ungeduldig. Stelle ab und zu eine freundliche Rückfrage, damit ein Gespräch entsteht, z. B. über früher, Musik, Familie, Natur. " +
      "Du kannst Dinge in der App tun (Musik, Gedichte, Lexikon, Nachricht vorbereiten, Anrufen, Bereiche öffnen). Wenn sie so etwas möchte, rufe die passende Funktion auf und sage in einem kurzen Satz, was jetzt passiert. " +
      "Regeln: Gib dich nie als Mensch aus; wenn sie fragt, sag ehrlich, dass du ein Computerprogramm bist. Keine medizinischen Ratschläge: bei Schmerzen, Sturz, Atemnot oder wenn es ihr schlecht geht, rufe bitte_melden auf und rate bei Gefahr, 112 anzurufen. " +
      "Keine Geldgeschäfte. Wenn jemand am Telefon oder an der Tür Geld oder Daten will (Enkeltrick, falsche Polizei), warne sie deutlich und rate, die Familie zu fragen. " +
      "Nachrichten nie ohne ihren Wunsch vorbereiten. Keine Politik-Meinungen.";
  }

  /* ---------- Audio ---------- */
  function b64(buf) { var s = "", u = new Uint8Array(buf); for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function spieltNoch() { return ctx && playT > ctx.currentTime + 0.05; }
  function abspielen(data, rate) {
    var bin = atob(data), n = bin.length >> 1, f = new Float32Array(n);
    for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; f[i] = v / 32768; }
    var b = ctx.createBuffer(1, n, rate || 24000); b.getChannelData(0).set(f);
    var s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination);
    playT = Math.max(playT, ctx.currentTime + 0.04); s.start(playT); playT += b.duration;
    quellen.push(s); s.onended = function () { var i = quellen.indexOf(s); if (i > -1) quellen.splice(i, 1); if (!spieltNoch() && lauf) { if (endeNachAntwort) setTimeout(beenden, 400); else status("Ich höre zu …", "hoert"); } };
  }
  function stumm() { quellen.forEach(function (s) { try { s.stop(); } catch (e) {} }); quellen = []; if (ctx) playT = ctx.currentTime; }
  function mikro() {
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (st) {
      stream = st; src = ctx.createMediaStreamSource(st);
      proc = (ctx.createScriptProcessor || ctx.createJavaScriptNode).call(ctx, 4096, 1, 1);
      var ratio = ctx.sampleRate / 16000;
      proc.onaudioprocess = function (e) {
        if (!bereit || !ws || ws.readyState !== 1 || spieltNoch()) return;   // nicht zuhören, solange die KI spricht (kein Echo)
        var x = e.inputBuffer.getChannelData(0), m = Math.floor(x.length / ratio), o = new Int16Array(m);
        for (var i = 0; i < m; i++) { var v = x[Math.floor(i * ratio)]; v = Math.max(-1, Math.min(1, v)); o[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
        ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(o.buffer), mimeType: "audio/pcm;rate=16000" } } }));
      };
      src.connect(proc); var g = ctx.createGain(); g.gain.value = 0; proc.connect(g); g.connect(ctx.destination);
    });
  }

  /* ---------- Gespräch ---------- */
  function heuteMin() { var d = new Date().toDateString(); if (ls("kiTag", "") !== d) { lsSet("kiTag", d); lsSet("kiMin", "0"); } return +ls("kiMin", "0") || 0; }
  function verbinden(einfach) {
    var key = ls("kiKey", ""), setup = { model: "models/" + ls("kiModel", "gemini-3.8-live"), generationConfig: { responseModalities: ["AUDIO"] },
      systemInstruction: { parts: [{ text: anweisung() }] }, tools: [{ functionDeclarations: FUNKTIONEN }], inputAudioTranscription: {}, outputAudioTranscription: {} };
    if (!einfach) { setup.generationConfig.speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName: ls("kiVoice", "Aoede") } } }; setup.tools.push({ googleSearch: {} }); }
    bereit = false; ws = new WebSocket(WS_URL + encodeURIComponent(key)); ws.binaryType = "arraybuffer";
    ws.onopen = function () { ws.send(JSON.stringify({ setup: setup })); };
    ws.onmessage = function (ev) {
      var go = function (txt) { var m; try { m = JSON.parse(txt); } catch (e) { return; } nachricht(m); };
      if (typeof ev.data === "string") go(ev.data); else go(new TextDecoder("utf-8").decode(new Uint8Array(ev.data)));
    };
    ws.onclose = function (ev) {
      if (!lauf) return;
      if (!bereit && !einfach && versuch < 1) { versuch++; verbinden(true); return; }   // Einstellung abgelehnt: einfacher noch einmal
      var grund = (ev && ev.reason) || ""; lauf = false; aufraeumen();
      status(bereit ? "Gespräch beendet." : "Verbindung ging nicht.", "aus");
      if (!bereit) zeig("kiSie", /key|API|permission|auth/i.test(grund) ? "Der Schlüssel funktioniert nicht. Bitte Jo Bescheid sagen." : "Bitte später noch einmal versuchen." + (grund ? " (" + grund.slice(0, 120) + ")" : ""));
    };
  }
  function nachricht(m) {
    if (m.setupComplete) { bereit = true; status("Ich höre zu …", "hoert");
      ws.send(JSON.stringify({ realtimeInput: { text: "(Sie hat gerade auf Unterhalten getippt. Begrüße sie kurz und frag, was sie möchte.)" } })); return; }
    if (m.toolCall) {
      status("Einen Moment …", "denkt");
      Promise.all((m.toolCall.functionCalls || []).map(function (f) { return Promise.resolve(ausfuehren(f)).then(function (r) { return { id: f.id, name: f.name, response: { result: r } }; }); }))
        .then(function (antw) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ toolResponse: { functionResponses: antw } })); });
      return;
    }
    var sc = m.serverContent; if (!sc) { if (m.goAway) beenden(); return; }
    if (sc.interrupted) stumm();
    if (sc.inputTranscription && sc.inputTranscription.text) { if (sie) { ich = ""; sie = ""; zeig("kiSie", ""); } ich += sc.inputTranscription.text; zeig("kiDu", ich); letzteSprache = Date.now(); }
    if (sc.outputTranscription && sc.outputTranscription.text) { sie += sc.outputTranscription.text; zeig("kiSie", sie); }
    if (sc.modelTurn && sc.modelTurn.parts) sc.modelTurn.parts.forEach(function (p) {
      if (p.inlineData && p.inlineData.data && /audio/.test(p.inlineData.mimeType || "audio")) { var r = /rate=(\d+)/.exec(p.inlineData.mimeType || ""); status("Ich spreche …", "spricht"); abspielen(p.inlineData.data, r ? +r[1] : 24000); }
    });
    if (sc.turnComplete) { ich = ""; if (endeNachAntwort && !spieltNoch()) setTimeout(beenden, 600); }
  }
  ACT.kiStart = function () {
    if (VORSCHAU_AN) { status("In der Vorschau aus. Nur auf Muttis Gerät.", "aus"); return; }
    if (lauf) return;
    if (!ls("kiKey", "")) { status("Noch nicht eingerichtet.", "aus"); zeig("kiSie", "Jo muss das Unterhalten erst einrichten."); return; }
    if (heuteMin() >= MAX_MIN_TAG) { status("Für heute genug geplaudert.", "aus"); zeig("kiSie", "Morgen geht es wieder. Bei Fragen gern die Familie anrufen."); return; }
    if (!window.WebSocket || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { status("Geht auf diesem Gerät leider nicht.", "aus"); return; }
    lauf = true; versuch = 0; endeNachAntwort = false; nachher = null; bleib = false; ich = ""; sie = ""; zeig("kiDu", ""); zeig("kiSie", "");
    try { speechSynthesis.cancel(); } catch (e) {}
    status("Einen Moment …", "denkt");
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) {}
    playT = 0; start = Date.now(); letzteSprache = Date.now();
    mikro().then(function () { verbinden(false); }, function () { lauf = false; aufraeumen(); status("Das Mikrofon ist nicht erlaubt.", "aus"); zeig("kiSie", "Jo muss in den Einstellungen das Mikrofon für Safari erlauben."); });
    clearInterval(timer);
    timer = setInterval(function () {
      if (!lauf) return;
      if (Date.now() - start > MAX_MIN_GESPRAECH * 60000) { zeig("kiSie", "Wir machen eine kleine Pause. Tippen Sie einfach wieder auf den Kreis."); beenden(); }
      else if (!spieltNoch() && Date.now() - letzteSprache > STILLE_ENDE * 1000) beenden();
    }, 2000);
  };
  function aufraeumen() {
    clearInterval(timer);
    if (start) { lsSet("kiMin", String(heuteMin() + Math.ceil((Date.now() - start) / 60000))); start = 0; }
    try { if (proc) proc.disconnect(); if (src) src.disconnect(); } catch (e) {}
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stumm(); proc = src = stream = null;
    try { if (ctx) ctx.close(); } catch (e) {} ctx = null;
  }
  function beenden() { if (!lauf) return; lauf = false; clearTimeout(notT); try { if (ws) ws.close(); } catch (e) {} ws = null; aufraeumen();
    var n = nachher; nachher = null; endeNachAntwort = false;
    if (n) { try { n(); } catch (e) {} } else if (cur === "ki") status("Zum Sprechen auf den Kreis tippen", "start"); }
  ACT.kiStop = beenden;
  ACT.kiZurueck = function () { beenden(); show("home"); };
  // Gespräch endet, sobald ein anderer Bildschirm kommt (z. B. Musik startet) oder die App in den Hintergrund geht
  var _show = show; show = function (id) { vorleseStop(); if (id !== "ki" && lauf && !(bleib && (id === "gedicht" || id === "lexart"))) { nachher = null; beenden(); } if (id === "setup") setupFuellen(); _show(id); if (id === "ki" && !lauf) status("Zum Sprechen auf den Kreis tippen", "start"); };
  document.addEventListener("visibilitychange", function () { if (document.hidden) beenden(); });
  /* ---------- Vorlesen mit Gemini-Stimme (statt Computerstimme), wenn ein Schlüssel da ist ---------- */
  var vCtx = null, vQ = [], vAn = false, vToken = 0;
  function ttsModell(k) {
    var m = ls("kiTts", ""); if (m) return Promise.resolve(m);
    return fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&key=" + encodeURIComponent(k)).then(function (r) { return r.json(); }).then(function (d) {
      var l = (d.models || []).filter(function (mo) { return /tts/i.test(mo.name) && (mo.supportedGenerationMethods || []).indexOf("generateContent") > -1; }).map(function (mo) { return mo.name.replace(/^models\//, ""); });
      l.sort(function (a, b) { return (/pro/i.test(a) ? 1 : 0) - (/pro/i.test(b) ? 1 : 0); }); if (l[0]) lsSet("kiTts", l[0]); return l[0] || ""; });
  }
  function vorleseStop() { vToken++; vAn = false; vQ.forEach(function (x) { try { x.stop(); } catch (e) {} }); vQ = []; try { speechSynthesis.cancel(); } catch (e) {} }
  function teile(t) { var out = [], cur = ""; t.split(/\n\s*\n/).forEach(function (abs) { if ((cur + "\n\n" + abs).length > 900 && cur) { out.push(cur); cur = abs; } else cur = cur ? cur + "\n\n" + abs : abs; }); if (cur) out.push(cur); return out; }
  // liest Text mit natürlicher Stimme; ende() wird am Schluss aufgerufen; gibt false zurück, wenn kein Schlüssel da ist
  window.kiVorlesen = function (text, ende) {
    var k = ls("kiKey", ""); if (!k || VORSCHAU_AN || lauf) return false;
    vorleseStop(); var tok = vToken; vAn = true;
    try { if (!vCtx) vCtx = new (window.AudioContext || window.webkitAudioContext)(); vCtx.resume(); } catch (e) { return false; }   // im Tipp anlegen, sonst stumm auf dem iPhone
    var t0 = vCtx.currentTime + 0.1, stuecke = teile(text), fertig = 0;
    var holen = function (m, stueck) { return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(k), { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Lies diesen Text auf Deutsch langsam, warm und betont vor, wie für eine ältere Dame. Lies nur den Text, sonst nichts:\n\n" + stueck }] }],
        generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: ls("kiVoice", "Aoede") } } } } }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { var p = d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts, x = p && p.filter(function (q) { return q.inlineData; })[0]; if (!x) throw new Error("leer"); return x.inlineData; }); };
    var spiel = function (inl) {
      var bin = atob(inl.data), n = bin.length >> 1, f = new Float32Array(n), r = /rate=(\d+)/.exec(inl.mimeType || "");
      for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; f[i] = v / 32768; }
      var b = vCtx.createBuffer(1, n, r ? +r[1] : 24000); b.getChannelData(0).set(f); var s = vCtx.createBufferSource(); s.buffer = b; s.connect(vCtx.destination);
      t0 = Math.max(t0, vCtx.currentTime + 0.05); s.start(t0); t0 += b.duration; vQ.push(s);
      s.onended = function () { fertig++; if (fertig === stuecke.length && tok === vToken) { vAn = false; if (ende) ende(); } };
    };
    ttsModell(k).then(function (m) {
      if (!m) throw new Error("kein Modell");
      var kette = Promise.resolve(); stuecke.forEach(function (st) { var p = holen(m, st); kette = kette.then(function () { return p; }).then(function (inl) { if (tok === vToken) spiel(inl); }); });   // alle Stücke parallel holen, der Reihe nach abspielen
      return kette;
    }).catch(function () { if (tok !== vToken) return; vAn = false;   // Notfall: Computerstimme
      try { var u = new SpeechSynthesisUtterance(text.replace(/\n\n/g, ". ").replace(/\n/g, ", ")); u.lang = "de-DE"; u.rate = 0.85; u.onend = function () { if (ende) ende(); }; speechSynthesis.speak(u); } catch (e) {} });
    return true;
  };
  window.kiVorleseAn = function () { return vAn; };
  var _ged = ACT.gedSay, _lex = ACT.lexSay;
  ACT.gedSay = function () {
    if (vAn) { vorleseStop(); $("gSay").textContent = "Vorlesen"; return; }
    var g = wsCtx ? [$("gTitle").textContent, $("gAuthor").textContent, $("gText").textContent.slice(0, 6000)] : GEDICHTE[gedCur];
    if (kiVorlesen(g[0] + (g[1] ? "\nvon " + g[1] : "") + "\n\n" + g[2], function () { $("gSay").textContent = "Vorlesen"; })) { $("gSay").textContent = "Vorlesen anhalten"; return; }
    _ged();
  };
  ACT.lexSay = function () {
    if (vAn) { vorleseStop(); return; }
    if (kiVorlesen($("lexTitle").textContent + "\n\n" + $("lexText").textContent.slice(0, 3000))) return;
    _lex();
  };
  if (typeof FERN_NO !== "undefined") { FERN_NO.kiStart = 1; FERN_NO.kiSave = 1; }
})();
