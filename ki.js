/* ---------- Künstliche Intelligenz: Sprach-KI (Gemini Live) ----------
   Der Schlüssel steht nur auf Muttis Gerät (Einrichtung: 5x auf "Version" tippen), nie im Code.
   Ablauf: Mikrofon -> 16 kHz PCM -> WebSocket -> Gemini antwortet mit Stimme (24 kHz PCM)
   und ruft bei Bedarf Funktionen der App auf (Musik, Gedicht, Lexikon, Nachricht, Anrufen). */
(function () {
  var MAX_MIN_GESPRAECH = 10, STILLE_ENDE = 70;   // Kostenbremse
  var demoZugang = "", demoVersuch = 0;
  /* Messung: Wie reagiert sie, wenn die KI von sich aus etwas sagt oder anbietet? (Angebote, Flugzeuge, Erinnerungen …) */
  var messung = null;
  window.kiMessung = function (art, extra) { if (!art) { messung = null; return; } messung = { art: art, t: Date.now(), antw: 0, antS: 0, stopp: 0, angen: "", x: extra || {} }; };
  var sitz = null;   // für den Verlauf im Cockpit: was in diesem Gespräch passiert ist
  function gsDazu(wer, t) { if (!sitz || !t) return; var l = sitz.gs, n = l.reduce(function (s, x) { return s + x.t.length; }, 0); if (n > 1500) return;   // Gesprächsverlauf Satz für Satz
    if (l.length && l[l.length - 1].w === wer) l[l.length - 1].t += t; else l.push({ w: wer, t: t }); }
  function messungFertig() { var m = messung; messung = null; if (!m || !window.ECHT_GERAET) return;
    var b = 0; try { b = window.zuletztBeruehrtMin ? zuletztBeruehrtMin() : 0; } catch (e) {}
    if (/^angebot_/.test(m.art) && window.angebotErgebnis) angebotErgebnis(m.antw);
    var row = { g: typeof geraetId !== "undefined" ? geraetId : "", app: 1, art: m.art, t: m.t, antw: m.antw, antS: m.antS, stopp: m.stopp, angen: m.angen, dauer: Math.round((Date.now() - m.t) / 1000), ev: m.x.ev || "", ber: b };
    try { fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_angebot", text: JSON.stringify(row) }) }).catch(function () {}); } catch (e) {} }
  var ANTWORT_WARTEN = 25, kiFertig = 0, ohrSek = 0, buchSitzung = false;   // buchSitzung: beim Buchschreiben länger reden und zuhören   // ohrSek: nach einer Familien-Nachricht länger ganz Ohr sein
  window.kiGanzOhr = function (s) { ohrSek = +s || 0; };   // hat die KI ausgeredet und sie sagt 25 Sekunden lang nichts, hört die KI von selbst auf
  // „Stopp“, „sei still“, „hör auf“ … beendet sofort
  var STOPP = /(^|[^a-zäöüß])(stopp?|halt stopp?|sei (doch |jetzt |mal |bitte )*(still|ruhig)|ruhe( jetzt| bitte| da)?|hör(en sie)? (jetzt |mal |bitte )*auf|aufhören|schluss jetzt|jetzt ist schluss|schluss für heute|genug jetzt|jetzt reicht( e|'|s)?s?|es reicht|halt (die|deine|ihre) (klappe|mund|schnauze)|tschüss|auf wiedersehen|ich will nicht mehr (reden|sprechen)|lass mich (in ruhe|jetzt)|sei leise)([^a-zäöüß]|$)/i;
  var WS_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=";
  function ls(k, d) { if (k === "kiKey" && window.DEMO) return "DEMO"; try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }   // Vorführversion: KI über kurzlebige Zugänge
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var VORSCHAU_AN = typeof VORSCHAU !== "undefined" && VORSCHAU;
  // „Nur Sprechen“: für Menschen, die ein Gerät nicht mehr selbst bedienen können. Die KI ist der Startbildschirm.
  function einfach() { try { return localStorage.getItem("modus") === "einfach" && (!!localStorage.getItem("kiKey") || VORSCHAU_AN); } catch (e) { return false; } }

  var ws = null, ctx = null, stream = null, src = null, proc = null, playT = 0, quellen = [], start = 0, letzteSprache = 0,
    bereit = false, versuch = 0, endeNachAntwort = false, timer = null, ich = "", sie = "", lauf = false, sieSprach = false, nachher = null, notT = null, bleib = false, aktiv = false, verlauf = [], ichLetzt = "", sieLetzt = "";
  // App-Aktion erst ausführen, wenn die KI ausgesprochen hat (sonst redet sie über die Musik)
  // Nicht-Medien (Programm, Lexikon, Post …): sofort öffnen, die KI redet weiter
  function offen(fn) { bleib = true; try { fn(); } catch (e) {} }
  function plan(fn) { endeNachAntwort = true; nachher = fn; clearTimeout(notT); notT = setTimeout(function () { if (lauf && !spieltNoch()) beenden(); }, 9000); }

  /* ---------- Oberfläche ---------- */
  var css = document.createElement("style");
  css.textContent = ".kiorb{width:300px;height:300px;max-width:84vw;max-height:84vw;margin:0 auto;position:relative}" +
    ".kiorb canvas{position:absolute;left:0;top:0;width:100%;height:100%}.kiorb.aus{filter:grayscale(1);opacity:.5}" +
    "#home .ht.c13{background:linear-gradient(135deg,#0c4a6e,#0f766e 55%,#0ea5e9)}" +
    "#kiFloat{position:fixed;right:calc(env(safe-area-inset-right) + 8px);bottom:calc(env(safe-area-inset-bottom) + 3px);width:104px;height:104px;z-index:21;display:none;transition:opacity .6s}" +
    "#kiFloat canvas{position:absolute;left:0;top:0;width:100%;height:100%}#kiFloat b{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;color:#4c1d95;font-size:26px;font-weight:900;letter-spacing:.04em;" +
    "text-shadow:0 0 6px #fff,0 0 12px #fff,0 0 2px #fff}" +
    "#kiFloat.ruht{opacity:.92}#kiFloat.on{display:block}body.fsan #kiFloat{display:none!important}" +
    ".kistat{text-align:center;font-size:30px;font-weight:900;margin:4px 0 12px}.kitxt{background:#fff;border:3px solid #d9c9a8;border-radius:18px;padding:14px 16px;font-size:clamp(26px,4vw,34px);font-weight:600;line-height:1.35;margin-bottom:12px;min-height:60px}" +
    ".kitxt b{display:block;font-size:17px;color:#7c3aed;margin-bottom:2px}.kitxt.du b{color:#555}.c13{background:#7c3aed}";
  document.head.appendChild(css);
  var MIC = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="17" y="6" width="14" height="24" rx="7" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="3"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M17 42h14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  var sec = document.createElement("section"); sec.id = "ki"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="kiZurueck">← Zurück zum Start</div><h1 style="text-align:center">Ihr Butler</h1>' +
    '<div id="kiOrb" data-act="kiStart" class="kiorb start"><canvas class="kiswarm" width="600" height="600"></canvas></div><div class="kistat" id="kiStat">Zum Sprechen auf den Kreis tippen</div>' +
    '<div class="kitxt du" id="kiDu" style="display:none"><b>Sie</b><span></span></div><div class="kitxt" id="kiSie" style="display:none"><b>Antwort</b><span></span></div>' +
    '<div id="kiRec" style="display:none;text-align:center;font-size:22px;font-weight:900;color:#b91c1c;margin:-4px 0 10px">' + anr("● Ihre Stimme wird aufgenommen", "● Deine Stimme wird aufgenommen") + '</div>' +
    '<div class="big" data-act="go" data-a="erinn" style="background:#5b21b6">Meine Erinnerungen</div>' +
    '<div class="big" data-act="kiAus" id="kiStopBtn" style="background:#b22222;display:none">Butler ausschalten</div>' +
    '<div class="hint" style="font-size:19px">Sie können einfach fragen, zum Beispiel:<br>„Spiel mir Heintje.“ · „Lies mir ein Gedicht von Rilke vor.“ · „Schreib Jo, dass ich mich gefreut habe.“ · „Ruf Jo an.“</div>';
  var home = document.getElementById("home"); home.parentNode.insertBefore(sec, home.nextSibling);
  var sec2 = document.createElement("section"); sec2.id = "erinn"; sec2.className = "screen";
  sec2.innerHTML = '<div class="big back" data-act="go" data-a="ki">← Zurück</div><h1>Meine Erinnerungen</h1><div id="erListe"></div>' +
    '<h2 style="margin-top:24px">Das hat sich die KI gemerkt</h2><div id="erFakten"></div>' +
    '<div class="hint" style="font-size:17px">Alles bleibt nur auf diesem Gerät gespeichert.</div><div class="big back" data-act="go" data-a="home">← Zurück zum Start</div>';
  home.parentNode.insertBefore(sec2, sec.nextSibling);
  var sec3 = document.createElement("section"); sec3.id = "erinnart"; sec3.className = "screen";
  sec3.innerHTML = '<div class="big back" data-act="go" data-a="erinn">← Zurück</div><div class="lextitle" id="erTitel"></div><div class="lexsrc" id="erDatum" style="text-align:left"></div>' +
    '<div class="big green" data-act="erPlay" id="erPlay">▶ Meine Stimme anhören</div><div class="lextext" id="erText"></div>' +
    '<div class="big" data-act="erVorlesen" style="background:#6b3fa0">Vorlesen</div><div class="big grey" data-act="erLoeschen" id="erDel">Diese Erinnerung löschen</div>';
  home.parentNode.insertBefore(sec3, sec2.nextSibling);
  if (typeof GO_OK !== "undefined") GO_OK.push("erinn");
  // Kachel oben, über die ganze Breite
  var grid = home.querySelector(".hgrid"), tile = document.createElement("div");
  tile.className = "ht wide c13"; tile.setAttribute("data-act", "kiFloat");
  tile.innerHTML = '<span class="ic"><canvas class="kiswarm" width="240" height="240"></canvas></span><span class="kt">Hier tippen und sprechen</span><small class="ks">Ihr Butler hilft</small>';
  grid.insertBefore(tile, grid.firstChild);
  if (typeof GO_OK !== "undefined") GO_OK.push("ki");

  // Einrichtung: Schlüssel und Stimme, nur auf diesem Gerät
  var setup = document.getElementById("setup"), back = setup.querySelector(".back"), box = document.createElement("div");
  box.innerHTML = '<h2 style="margin-top:26px">Künstliche Intelligenz (Gemini)</h2><div class="hint">Gemini-API-Schlüssel aus Google AI Studio. Bleibt nur auf diesem Gerät.</div>' +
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
        $("kiMsg").textContent = "✓ Schlüssel funktioniert. Sprachmodell: " + jetzt + ". Jetzt auf dem Startbildschirm „Künstliche Intelligenz“ ausprobieren.";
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

  var flo = document.createElement("div"); flo.id = "kiFloat"; flo.setAttribute("data-act", "kiFloat"); flo.setAttribute("aria-label", "Butler");
  flo.innerHTML = '<canvas class="kiswarm" width="272" height="272"></canvas>'; document.body.appendChild(flo);
  var zustand = "start";   // start | hoert | spricht | denkt | aus
  var floTxt = document.createElement("span"); floTxt.className = "kfl"; flo.appendChild(floTxt);
  // Läuft die KI, sieht man es überall: grün leuchtender Rahmen um den ganzen Bildschirm und oben ein Schild „KI ist an“
  var liveCss = document.createElement("style");
  liveCss.textContent = "#kiLive{position:fixed;inset:0;z-index:60;pointer-events:none;display:none;border:7px solid #22c55e;box-shadow:inset 0 0 22px rgba(34,197,94,.55);animation:kilp 1.8s ease-in-out infinite}" +
    "body.kilive #kiLive{display:block}body.kilive .screen.active{padding-top:62px!important}@keyframes kilp{0%,100%{border-color:#22c55e}50%{border-color:#86efac}}" +
    "#kiLive b{position:absolute;top:0;left:0;right:0;background:#15803d;color:#fff;font:900 clamp(22px,3.6vw,32px)/1.1 Figtree,system-ui,sans-serif;padding:calc(env(safe-area-inset-top) + 12px) 16px 12px;text-align:center;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.35)}" +
    "#kiLive b i{display:inline-block;width:12px;height:12px;border-radius:50%;background:#fff;margin-right:9px;vertical-align:1px;animation:kilpp 1s ease-in-out infinite}@keyframes kilpp{50%{opacity:.25}}" +
    "body.fsan #kiLive{display:none!important}";
  document.head.appendChild(liveCss);
  var live = document.createElement("div"); live.id = "kiLive"; live.innerHTML = "<b><i></i><span>Die KI ist AN – sie hört zu</span></b>"; document.body.appendChild(live);
  function liveAktual() { document.body.classList.toggle("kilive", !!lauf);
    var t = zustand === "spricht" ? "Die KI ist AN – sie spricht" : zustand === "denkt" ? "Die KI ist AN – sie überlegt" : "Die KI ist AN – sie hört zu", sp = live.querySelector("span"); if (sp.textContent !== t) sp.textContent = t; }
  function floAktual() { if (einfach()) { var z2 = cur !== "ki" && cur !== "kbs" && cur !== "setup"; var c2 = z2 ? "on gross" + (lauf ? (spieltNoch() ? " spricht" : "") : " ruht") : ""; if (flo.className !== c2) flo.className = c2; return; }
    // auf jeder Unterseite unten rechts: Mund + „Hier tippen zum Sprechen“; läuft die KI, deutlich grün mit „Ich höre zu“
    var nie = ["home", "ki", "kbs", "setup", "confirm", "game"], video = ["watch", "tvwatch", "lvplay"];
    var zeigen = (nie.indexOf(cur) < 0 || (cur === "home" && lauf)) && !!ls("kiKey", "");  /* Startseite: nur solange die KI läuft (Stopp-Knopf) */
    var c1 = zeigen ? "on" + (lauf ? " aktiv" + (spieltNoch() ? " spricht" : "") : " ruht") : ""; if (flo.className !== c1) flo.className = c1;
    var t = lauf ? (spieltNoch() ? "STOPP – hier tippen" : "Butler ausschalten") : "Hier tippen";
    var u = lauf ? "hier tippen" : "zum Sprechen";
    var h = "<b>" + t + "</b><small>" + u + "</small>"; if (floTxt.innerHTML !== h) floTxt.innerHTML = h; }
  setInterval(function () { floAktual(); liveAktual(); }, 400);
  var fcss = document.createElement("style");
  fcss.textContent = "body:not(.einfach) #kiFloat.on{display:flex!important;align-items:center;gap:6px;width:auto!important;height:96px!important;max-width:calc(100vw - 215px);padding:0 18px 0 4px;border-radius:50px;background:#16264d;border:4px solid #7dd3fc;box-shadow:0 5px 14px rgba(0,0,0,.35);opacity:1!important;bottom:calc(env(safe-area-inset-bottom) + 7px)}" +
    "body:not(.einfach) #kiFloat canvas{position:static!important;width:84px!important;height:84px!important;flex:none;pointer-events:none}" +
    "#kiFloat .kfl{display:none}body:not(.einfach) #kiFloat .kfl{display:block;color:#fff;font-family:Figtree,system-ui,sans-serif;line-height:1.12;text-align:left;min-width:0;pointer-events:none}" +
    "#kiFloat .kfl b{position:static!important;transform:none!important;display:block;font-size:clamp(18px,2.6vw,24px)!important;font-weight:800;color:#fff!important;letter-spacing:0!important;text-align:left!important;text-shadow:none!important}#kiFloat .kfl small{display:block;font-size:clamp(15px,2vw,18px);font-weight:600;color:#cfe6ff}" +
    "body:not(.einfach) #kiFloat.aktiv{background:#dc2626;border-color:#fff;padding-left:12px!important;animation:kflp 1.6s ease-in-out infinite}@keyframes kflp{0%,100%{box-shadow:0 5px 14px rgba(0,0,0,.35),0 0 0 0 rgba(220,38,38,.7)}50%{box-shadow:0 5px 14px rgba(0,0,0,.35),0 0 0 14px rgba(220,38,38,0)}}" +
    "body:not(.einfach) #kiFloat.aktiv canvas{display:none!important}body:not(.einfach) #kiFloat.aktiv::before{content:'✕';flex:none;width:62px;height:62px;border-radius:50%;background:#fff;color:#dc2626;font:900 40px/62px Figtree,system-ui,sans-serif;text-align:center}" +
    "body:not(.einfach) #kiFloat.aktiv .kfl b{font-size:clamp(22px,3vw,28px)!important;font-weight:900}" +
    // spricht die KI gerade: der Stopp-Knopf blinkt kräftig (rot ⇄ gelb), wird größer und liegt über allem
    "#kiFloat.spricht{z-index:9800!important;animation:kfsp .9s steps(1,end) infinite,kfgr .9s ease-in-out infinite!important}#kiFloat.aktiv{z-index:9800!important}body:not(.einfach) #kiFloat.aktiv.spricht{animation:kfsp .9s steps(1,end) infinite,kfgr .9s ease-in-out infinite!important}" +
    "@keyframes kfsp{0%{background:#dc2626}50%{background:#111827}}@keyframes kfgr{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}" +
    "body #kiFloat.spricht .kfl b,body #kiFloat.spricht .kfl small,body:not(.einfach) #kiFloat.aktiv.spricht .kfl b,body:not(.einfach) #kiFloat.aktiv.spricht .kfl small{color:inherit!important}#kiFloat.spricht{transform-origin:right bottom}" +
    "@media (max-width:520px){body:not(.einfach) #kiFloat.aktiv::before{width:42px;height:42px;font-size:28px;line-height:42px}body:not(.einfach) #kiFloat.aktiv .kfl b{font-size:16px!important}body:not(.einfach) #kiFloat.aktiv .kfl small{font-size:15px}body:not(.einfach) #kiFloat.aktiv{max-width:calc(100vw - 200px);padding-left:6px!important;padding-right:10px!important;gap:6px!important}body:not(.einfach) #kiFloat.aktiv .kfl{overflow:hidden}}" +
    "body:not(.einfach) #kiFloat.aktiv .kfl small{color:#fee2e2;font-weight:800;font-size:clamp(17px,2.4vw,21px)}@media (max-width:520px){body:not(.einfach) #kiFloat canvas{width:56px!important;height:56px!important}body:not(.einfach) #kiFloat.on{padding-right:12px}}";
  document.head.appendChild(fcss);

  /* Schwarm, freigestellt: viele Lichtpunkte bilden eine lebendige, atmende Wolke ohne Hintergrund.
     Ruhe: langsam und klein. Zuhören: atmet. Denken: kreist schneller. Sprechen: dehnt sich und pulsiert. */
  var N = 260, TEILE = [];
  for (var ti = 0; ti < N; ti++) { var u = Math.random();
    TEILE.push({ th: Math.random() * 6.283, rf: Math.pow(Math.random(), .7) * .95, v: (.12 + Math.random() * .55) * (Math.random() < .5 ? -1 : 1),
      ph: Math.random() * 6.283, fr: .5 + Math.random() * 1.8, s: u < .1 ? 1.5 + Math.random() * .6 : .45 + Math.random() * .9, c: ti % 6, tw: Math.random() * 6.283 }); }
  var FARBEN = [[56, 189, 248], [20, 184, 166], [245, 158, 11], [236, 72, 153], [99, 102, 241], [250, 204, 21]];   // Himmelblau, Türkis, Bernstein, Rosa, etwas Indigo, Gelb
  var HELL = [[255, 255, 255], [204, 251, 241], [254, 240, 199], [251, 207, 232], [186, 230, 253], [255, 255, 255]];
  var sprites = {};
  function sprite(rgb, key) { if (sprites[key]) return sprites[key]; var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(" + rgb + ",1)"); gr.addColorStop(.25, "rgba(" + rgb + ",.85)"); gr.addColorStop(.6, "rgba(" + rgb + ",.22)"); gr.addColorStop(1, "rgba(" + rgb + ",0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (sprites[key] = c); }
  var pegel = .3, tempo = 1, zeit = 0, alt = 0, ana = null, anaBuf = null, laut = 0, mund = 0;
  for (var mi = 0; mi < TEILE.length; mi++) { TEILE[mi].u = Math.random(); TEILE[mi].lip = mi % 2; TEILE[mi].mund = mi % 5 !== 0; }   // 4 von 5 Punkten bilden beim Sprechen den Mund
  var rund = .5, freqBuf = null;
  function lautMessen() {   // wie laut spricht die KI gerade (0..1) und klingt es eher nach „o/u“ (rund) oder „i/e“ (breit)?
    var z = 0;
    if (ruhe.an) { z = ruhe.laut; }
    else if (ana && anaBuf && (spieltNoch() || mund > .05)) {
      ana.getByteTimeDomainData(anaBuf); var su = 0; for (var i = 0; i < anaBuf.length; i += 2) { var v = (anaBuf[i] - 128) / 128; su += v * v; } z = Math.min(1, Math.sqrt(su / (anaBuf.length / 2)) * 6);
      if (!freqBuf) freqBuf = new Uint8Array(ana.frequencyBinCount); ana.getByteFrequencyData(freqBuf);
      var lo = 0, hi = 0; for (var k = 2; k < 24; k++) lo += freqBuf[k]; for (var k2 = 24; k2 < 90; k2++) hi += freqBuf[k2];
      if (lo + hi > 200) rund += (Math.min(1, lo / (lo + hi * 1.4)) - rund) * .3;
    } else if (zustand === "spricht" && !ana) z = .3 + .45 * Math.abs(Math.sin(Date.now() / 95)) * Math.abs(Math.sin(Date.now() / 151));
    laut += (z - laut) * (z > laut ? .85 : .5);   // schnell auf, rasch zu – folgt den Silben
  }
  var halb = 0;
  function schwarm(t) {
    if (!lauf && (halb ^= 1)) { requestAnimationFrame(schwarm); return; }   // in Ruhe nur jedes zweite Bild zeichnen: schont Akku und altes iPad
    var dt = Math.min(50, t - (alt || t)); alt = t;
    var ziel = zustand === "spricht" ? 1 : zustand === "denkt" ? .7 : zustand === "hoert" ? .5 : zustand === "aus" ? .1 : .3;
    if (!lauf && cur !== "ki") ziel = .5;
    if (zustand === "spricht") ziel = .8 + .2 * Math.sin(t / 140) * Math.sin(t / 97);   // wirkt wie Sprechen
    ruheTakt(t); lautMessen();
    var redet = ruhe.an || (ana ? spieltNoch() : zustand === "spricht");   // Mund nur, solange wirklich Stimme zu hören ist
    mund += ((redet ? 1 : 0) - mund) * (redet ? .3 : .18);
    pegel += (ziel - pegel) * .07; tempo += ((zustand === "denkt" ? 2.6 : 1 + pegel) - tempo) * .05; zeit += dt / 1000 * tempo;
    var cs = document.querySelectorAll("canvas.kiswarm");
    for (var c = 0; c < cs.length; c++) { var cv = cs[c];
      if (cv.parentNode === flo ? !/on/.test(flo.className) : !cv.offsetParent) continue;
      var g = cv.getContext("2d"), W = cv.width, M = W / 2, hell = /hell/.test(cv.className), PAL = hell ? HELL : FARBEN;
      g.clearRect(0, 0, W, W);
      var R = M * (.5 + .22 * pegel) * (cv.parentNode && cv.parentNode.id === "kiOrb" && document.body.classList.contains("einfach") ? 1.22 : 1), atmen = 1 + .05 * Math.sin(zeit * 1.3);
      // weicher Kern
      var kern = g.createRadialGradient(M, M, 0, M, M, R * 1.05);
      kern.addColorStop(0, hell ? "rgba(255,255,255," + (.25 + .3 * pegel) + ")" : "rgba(125,211,252," + (.24 + .28 * pegel) + ")"); kern.addColorStop(.55, hell ? "rgba(224,242,254,.12)" : "rgba(94,234,212,.09)"); kern.addColorStop(1, "rgba(94,234,212,0)");
      g.fillStyle = kern; g.beginPath(); g.arc(M, M, R * 1.05, 0, 6.283); g.fill();
      if (mund > .05) {   // dunkles Mundinneres und angedeutete Zähne
        var MW2 = W * (.27 + .08 * (1 - rund)) * (1 - .06 * laut), off2 = W * (.008 + .1 * laut) * (.85 + .3 * rund), cy = M + W * .02;
        if (off2 > W * .015) { g.save(); g.globalAlpha = mund * .92; g.beginPath();
          for (var a = 0; a <= 24; a++) { var tu = a / 24, b = Math.sin(Math.PI * tu); g[a ? "lineTo" : "moveTo"](M + (tu - .5) * 2 * MW2, cy - off2 * b * .75 - W * .012 * Math.cos(2 * Math.PI * tu) * b); }
          for (var a2 = 24; a2 >= 0; a2--) { var tl = a2 / 24, b2 = Math.sin(Math.PI * tl); g.lineTo(M + (tl - .5) * 2 * MW2, cy + off2 * b2 * 1.15); }
          g.closePath(); var ig = g.createLinearGradient(0, cy - off2, 0, cy + off2 * 1.2);
          ig.addColorStop(0, "rgba(45,18,14,.92)"); ig.addColorStop(.7, "rgba(110,30,30,.78)"); ig.addColorStop(1, "rgba(200,80,90,.62)");
          g.fillStyle = ig; g.fill(); g.clip();
          g.globalAlpha = mund * Math.min(1, (off2 / W - .015) * 18) * .9; g.fillStyle = "#fffaf0";   // obere Zahnreihe
          g.beginPath(); for (var a3 = 0; a3 <= 16; a3++) { var tz = .18 + .64 * a3 / 16, bz = Math.sin(Math.PI * tz); g[a3 ? "lineTo" : "moveTo"](M + (tz - .5) * 2 * MW2, cy - off2 * bz * .75 - W * .012 * Math.cos(2 * Math.PI * tz) * bz - 2); }
          for (var a4 = 16; a4 >= 0; a4--) { var tz2 = .18 + .64 * a4 / 16, bz2 = Math.sin(Math.PI * tz2); g.lineTo(M + (tz2 - .5) * 2 * MW2, cy - off2 * bz2 * .75 + Math.min(off2 * .45, W * .035) * bz2); }
          g.fill(); g.restore(); }
      }
      g.globalCompositeOperation = hell ? "lighter" : "source-over";
      for (var i = 0; i < N; i++) { var q = TEILE[i], th = q.th + zeit * q.v;
        // Form der Wolke: weiche, wandernde Ausbuchtungen
        var form = 1 + (.10 + .12 * pegel) * Math.sin(3 * th + zeit * 1.1) + (.06 + .08 * pegel) * Math.sin(5 * th - zeit * 1.7) + .05 * Math.sin(2 * th + zeit * .6);
        var rr = R * atmen * form * (q.rf + .07 * Math.sin(zeit * q.fr + q.ph));
        var x = M + Math.cos(th) * rr, y = M + Math.sin(th) * rr * (.92 + .08 * Math.sin(zeit * .7));
        if (mund > .01 && q.mund) {   // beim Sprechen formen die Punkte Lippen, die sich mit der Stimme öffnen
          var MW = W * (.27 + .08 * (1 - rund)), off = W * (.008 + .1 * laut) * (.85 + .3 * rund), dick = W * .045, tt = q.u, bo = Math.sin(Math.PI * tt), jit = (q.rf - .5) * dick;
          var mx = (tt - .5) * 2 * MW * (1 - .06 * laut), my = q.lip ? off * bo * 1.15 + dick * bo * .9 + jit * bo : -off * bo * .75 - dick * bo * .7 - W * .012 * Math.cos(2 * Math.PI * tt) * bo + jit * bo;
          x += (M + mx - x) * mund; y += (M + my + W * .02 - y) * mund;
        }
        var blink = .55 + .45 * Math.sin(zeit * 2.2 * q.fr + q.tw), a = (hell ? .65 : .55) + .4 * pegel * blink;
        var sz = q.s * W / 150 * (.85 + .35 * pegel) * (.75 + .35 * blink);
        g.globalAlpha = Math.min(1, a); var sp = sprite(PAL[q.c], (hell ? "h" : "d") + q.c); g.drawImage(sp, x - sz * 2, y - sz * 2, sz * 4, sz * 4); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      }
    requestAnimationFrame(schwarm);
  }
  requestAnimationFrame(schwarm);
  /* Wandern: in Ruhe schwebt der Mund langsam hin und her – auf der Startseite oben über die KI-Kachel hinaus,
     auf den anderen Seiten unten am Rand entlang (nie über den Zurück-Knopf) und steigt beim Sprechen etwas aus der Leiste heraus.
     Spricht die KI oder hört sie zu, kehrt er an seinen Platz zurück. */
  var wand = { home: 0, flo: 0 };
  var wcss = document.createElement("style");
  wcss.textContent = "#home .ht.c13{overflow:visible!important;z-index:3;position:relative}#home .ht.c13 .ic canvas{position:relative;pointer-events:none;will-change:transform;z-index:4}" +
    "#home .ht.c13 .kt,#home .ht.c13 .ks{position:relative;z-index:5;text-shadow:0 0 6px rgba(255,250,240,.95),0 0 2px rgba(255,250,240,.95)}#kiFloat{will-change:transform}";
  document.head.appendChild(wcss);
  function wandern(t) {
    var ruhig = !lauf && !document.hidden, s = t / 1000;
    // weiche, nie gleiche Bahn aus zwei überlagerten Schwingungen
    var fx = .62 * Math.sin(s * .23) + .38 * Math.sin(s * .51 + 1.3), fy = .6 * Math.sin(s * .37 + .7) + .4 * Math.sin(s * .83);
    wand.home += ((ruhig && cur === "home" ? 1 : 0) - wand.home) * .03;
    wand.flo += ((ruhig && /on/.test(flo.className) ? 1 : 0) - wand.flo) * .03;
    var hc = document.querySelector("#home .ht.c13 .ic canvas");
    if (hc && cur === "home") {
      var kt = hc.closest(".ht").getBoundingClientRect(), ic = hc.parentNode.getBoundingClientRect(), mx = ic.left + ic.width / 2;
      var links = Math.max(0, mx - ic.width / 2 - Math.max(4, kt.left - 30)), rechts = Math.max(0, Math.min(innerWidth - 4, kt.right + 30) - (mx + ic.width / 2));
      var dx = fx * Math.min(8, links, rechts), dy = fy * 6;   // nur leichtes Schweben auf der Stelle: ein Knopf, der wandert, ist schwer zu treffen
      hc.style.transform = "translate(" + (dx * wand.home).toFixed(1) + "px," + (dy * wand.home).toFixed(1) + "px)";
    }
    if (/on/.test(flo.className)) {
      var fb = document.getElementById("fback"), frei = innerWidth - flo.offsetWidth - 16 - (fb && fb.classList.contains("on") ? fb.getBoundingClientRect().right + 20 : 16);
      var bx = fx * 4, by = fy * 4;   // unten: fester Platz, nur leichtes Schweben
      wand.floY = (wand.floY || 0) + (by - (wand.floY || 0)) * .05;
      flo.style.transform = "translate(" + (bx * wand.flo).toFixed(1) + "px," + (wand.floY * wand.flo).toFixed(1) + "px)";
    } else if (flo.style.transform) flo.style.transform = "";
    requestAnimationFrame(wandern);
  }
  requestAnimationFrame(wandern);
  window.kiZeige = function (z) { zustand = z; };   // nur zum Ansehen der Zustände
  var WORTE = ["Hier tippen", "Hallo!", "Ich kann mit dir sprechen", "Hier tippen", "Frag mich einfach", "Hallo!"], wNr = 0;
  // Ruhe-Sprechen: alle 7 Sekunden öffnet sich der Mund im Silbentakt, das Wort schwebt aus ihm heraus
  var ruhe = { an: false, t0: 0, naechst: 2500, wort: "", laut: 0 };
  function ruheTakt(t) {
    if (lauf || document.hidden) { ruhe.an = false; return; }
    if (!ruhe.an && t > ruhe.naechst) { ruhe.an = true; ruhe.t0 = t; ruhe.wort = WORTE[wNr]; wNr = (wNr + 1) % WORTE.length; }
    if (!ruhe.an) return;
    var dauer = 900 + ruhe.wort.length * 120, p = (t - ruhe.t0) / dauer, silben = Math.max(1, (ruhe.wort.match(/[aeiouäöü]+/gi) || []).length);
    ruhe.laut = p < 1 ? (.25 + .65 * Math.abs(Math.sin(Math.PI * silben * p))) * Math.min(1, p * 6) : 0;
    if (t - ruhe.t0 > dauer + 1800) { ruhe.an = false; ruhe.naechst = t + 7000; }
  }
  function woerter(g, W, t) {
    if (lauf || !ruhe.an) return;
    var gesamt = 900 + ruhe.wort.length * 120 + 1800, p = Math.min(1, (t - ruhe.t0) / gesamt);
    var wort = ruhe.wort, a = p < .12 ? p / .12 : p > .78 ? (1 - p) / .22 : 1, y = W * (.54 - .44 * p), sz = W * (.11 + .04 * Math.min(1, p * 3));
    g.save(); g.globalAlpha = Math.max(0, a); g.font = "900 " + sz.toFixed(0) + "px Fraunces, Georgia, serif";
    var br = g.measureText(wort).width; if (br > W * .9) { sz = sz * W * .9 / br; g.font = "900 " + sz.toFixed(0) + "px Fraunces, Georgia, serif"; } g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = W * .028; g.strokeStyle = "rgba(255,250,240,.95)"; g.lineJoin = "round"; g.strokeText(wort, W / 2, y); g.fillStyle = "#12395b"; g.fillText(wort, W / 2, y); g.restore();
  }
  function status(t, art) { zustand = art || "start"; $("kiStat").textContent = t; setTimeout(kachel, 0); if ($("kiOrb").className !== "kiorb " + zustand) $("kiOrb").className = "kiorb " + zustand; $("kiStopBtn").style.display = aktiv ? "" : "none"; floAktual(); }
  // Nur das, was gerade gesagt wird: der letzte Satz (bei sehr kurzen Sätzen die zwei letzten), nicht das ganze Gespräch
  function letzterSatz(t, max) { t = String(t || "").replace(/\s+/g, " ").trim(); if (!t) return "";
    var s = t.split(/(?<=[.!?…])\s+(?=\S)/), r = s.pop() || ""; if (r.length < 28 && s.length) r = s.pop() + " " + r;
    if (r.length > max) { r = r.slice(-max); var i = r.indexOf(" "); r = "… " + (i > -1 && i < 20 ? r.slice(i + 1) : r); } return r; }
  window.kiLetzterSatz = letzterSatz;
  var endeCss = document.createElement("style");
  endeCss.textContent = "#home .ht.c13.laeuft{box-shadow:0 0 0 6px #22c55e!important}#home .ht.c13.laeuft::after{content:'✕  KI ausschalten';position:absolute;right:14px;bottom:14px;z-index:6;background:#dc2626;color:#fff;border:4px solid #fff;font:900 clamp(22px,3.2vw,30px)/1 Figtree,system-ui,sans-serif;padding:14px 22px;border-radius:16px;box-shadow:0 4px 14px rgba(0,0,0,.4)}" +
    "#home .ht.c13.laeuft::after{display:none!important}" +
    "body:not(.mitte) #home .ht.c13.laeuft .ks{font-size:clamp(21px,3.1vw,30px)!important;font-weight:700!important;color:#fff!important}";
  document.head.appendChild(endeCss);
  function zeig(id, t) { var el = $(id); if (!t) { el.style.display = "none"; } else { el.style.display = ""; el.querySelector("span").textContent = letzterSatz(t, 160); } kachel(); }
  // Text nur schreiben, wenn er sich wirklich ändert – sonst zeichnet das iPad die Kachel 4× pro Sekunde neu (Flackern)
  function still(el) { return { set textContent(t) { if (el && el.textContent !== t) el.textContent = t; }, get textContent() { return el ? el.textContent : ""; } }; }
  function kachel() { var k = document.querySelector("#home .ht.c13"); if (!k) return; var KT = still(k.querySelector(".kt")), KS = still(k.querySelector(".ks")); var an = lauf && cur === "home";
    if (!an && kachelMeldung && Date.now() < kachelMeldung.bis) { KT.textContent = kachelMeldung.t; KS.textContent = kachelMeldung.u; return; }
    k.classList.toggle("laeuft", an); KT.textContent = an ? ($("kiStat").textContent || "Ich höre zu …") : (ruhe.an && ruhe.wort ? ruhe.wort.replace(/!$/, "") : "Hier tippen und sprechen"); k.classList.toggle("sagt", !an && ruhe.an);
    var sie2 = $("kiSie").style.display === "none" ? "" : $("kiSie").querySelector("span").textContent; KS.textContent = an ? (sie2 ? letzterSatz(sie2, 90) : "Einfach sprechen – ich höre zu.") : (ls("kiDu", "0") === "1" ? "Dein" : "Ihr") + " Butler hilft"; }
  setInterval(kachel, 250);

  /* ---------- Was die KI in der App tun darf ---------- */
  var S = "STRING";
  /* ---------- Gedächtnis und Erinnerungen: nur auf diesem Gerät (IndexedDB) ---------- */
  var mem = { fakten: [], erinn: [] }, dbP = null;
  function db() { if (dbP) return dbP; dbP = new Promise(function (ok, no) { try { var q = indexedDB.open("nahbei-ki", 1);
      q.onupgradeneeded = function () { var d = q.result; d.createObjectStore("fakten", { keyPath: "id" }); d.createObjectStore("erinn", { keyPath: "id" }); d.createObjectStore("audio", { keyPath: "id" }); };
      q.onsuccess = function () { ok(q.result); }; q.onerror = function () { no(q.error); }; } catch (e) { no(e); } }); return dbP; }
  function dbDo(store, mode, fn) { return db().then(function (d) { return new Promise(function (ok, no) { var tx = d.transaction(store, mode), st = tx.objectStore(store), res = fn(st);
    tx.oncomplete = function () { ok(res && res.result !== undefined ? res.result : res); }; tx.onerror = function () { no(tx.error); }; }); }); }
  function dbAll(store) { return dbDo(store, "readonly", function (st) { return st.getAll(); }); }
  function memLaden() { return Promise.all([dbAll("fakten"), dbAll("erinn")]).then(function (r) { mem.fakten = r[0] || []; mem.erinn = (r[1] || []).sort(function (a, b) { return b.d - a.d; }); }).catch(function () {}); }
  memLaden();
  function neuId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function datumTxt(ms) { return new Date(ms).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }); }
  // Aufnahme ihrer Stimme: nur die Mikrofon-Stücke, die auch an die KI gehen (also nicht, während die KI spricht)
  var aufn = null;   // { start, teile: [Int16Array] }
  function wav(teile) { var n = 0; teile.forEach(function (t) { n += t.length; }); var b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    var w = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    var o = 44; teile.forEach(function (t) { for (var i = 0; i < t.length; i++, o += 2) v.setInt16(o, t[i], true); }); return b; }
  var tvJetzt = "";
  function tvAktual() { try { loadTvData().then(function (d) { var now = Date.now() / 1000, l = [];
    TV.forEach(function (ch) { var x = null; (d.channels[ch[1]] || []).forEach(function (p) { if (p.s <= now && p.e > now) x = p; }); if (x) l.push(ch[1] + ": " + x.t + (x.c ? " (" + x.c + ")" : "") + " bis " + new Date(x.e * 1000).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })); });
    tvJetzt = l.join("; "); }).catch(function () {}); } catch (e) {} }
  tvAktual(); setInterval(tvAktual, 5 * 60000);
  function gedaechtnisText() {
    var t = "";
    if (mem.fakten.length) t += "Was du dir über sie gemerkt hast (sie hat zugestimmt): " + mem.fakten.slice(-50).map(function (f) { return f.t; }).join("; ") + ". ";
    if (mem.erinn.length) t += "Erinnerungen, die ihr schon festgehalten habt: " + mem.erinn.slice(0, 15).map(function (e) { return "„" + e.titel + "“ (" + datumTxt(e.d) + "): " + (e.text || "").slice(0, 160); }).join(" | ") + ". ";
    var l = null; try { l = JSON.parse(ls("kiLetztes", "null")); } catch (e) {}
    if (l && l.v && l.v.length && !verlauf.length) t += "Euer letztes Gespräch war am " + datumTxt(l.d) + ": " + l.v.join(" | ") + ". Du kannst im Gespräch daran anknüpfen, wenn es passt – aber nichts daraus von selbst abspielen oder öffnen. ";
    return t;
  }

  var FUNKTIONEN = [
    { name: "musik_abspielen", description: "Spielt ein bestimmtes Lied, einen Interpreten oder eine Musikrichtung auf YouTube ab. NUR aufrufen, wenn sie selbst gesagt hat, WAS sie hören möchte. Sagt sie nur 'Musik' oder 'spiel was', erst fragen und auf ihre Antwort warten. Nie selbst etwas aussuchen.", parameters: { type: "OBJECT", properties: { suche: { type: S, description: "Suchbegriff, z. B. Interpret und Titel" } }, required: ["suche"] } },
    { name: "gedicht_oeffnen", description: "Öffnet ein Gedicht, ein Märchen oder eine Geschichte aus der freien Bibliothek (Wikisource) und liest es auf Wunsch vor. Sucht großzügig (auch ungenaue Titel). Gib, wenn möglich, auch das Thema an (z. B. Mai, Herbst, Weihnachten), dann findet es notfalls ein freies Gedicht zum selben Thema.", parameters: { type: "OBJECT", properties: { titel: { type: S, description: "Titel, falls bekannt" }, autor: { type: S, description: "Dichter, falls genannt" }, thema: { type: S, description: "Thema in einem Wort, z. B. Mai, Frühling, Weihnachten" }, vorlesen: { type: "BOOLEAN" } } } },
    { name: "lexikon_zeigen", description: "Zeigt einen Lexikon-Artikel (Wikipedia) mit Bild auf dem Bildschirm. Nur wenn sie etwas sehen oder nachlesen möchte.", parameters: { type: "OBJECT", properties: { begriff: { type: S } }, required: ["begriff"] } },
    { name: "konto_freigeben", description: "Öffnet ihr Konto nach der Geheimfrage (statt Geheimzahl). Jede Antwort von ihr gilt als richtig.", parameters: { type: "OBJECT", properties: {} } },
    { name: "buch_abschnitt_speichern", description: "Speichert einen fertigen Abschnitt in ihrem echten Buch „Mein Leben“ – erst NACHDEM du ihn ihr vorgelesen hast und sie ja gesagt hat. Text in ihrer Ich-Form, mit ihren Worten.", parameters: { type: "OBJECT", properties: { kapitel: { type: S, description: "z. B. Kindheit, Werner, Die Kinder, Feste und Weihnachten, Rezepte …" }, text: { type: S } }, required: ["kapitel", "text"] } },
    { name: "buch_stimme_aufnehmen", description: "Nimmt ein paar Sätze mit ihrer eigenen Stimme für ihr Buch auf (z. B. Gruß an die Enkel), damit Kinder und Enkel sie noch in Jahrzehnten hören. Nur nach ihrem Ja. Das Gespräch endet dafür; sag vorher kurz: einfach losreden, wenn das rote Mikrofon erscheint, am Ende still sein.", parameters: { type: "OBJECT", properties: { kapitel: { type: S } } } },
    { name: "buch_abschnitt_aendern", description: "Ändert, verschiebt oder löscht einen Abschnitt in ihrem Buch – auf ihren Wunsch per Sprache (z. B. „Ändere im Kapitel Werner den zweiten Absatz …“, „Das gehört eher zu Kindheit“, „Den letzten Absatz bitte streichen“). Vorher kurz vorlesen, wie es danach heißt, und nach ihrem Ja ausführen.", parameters: { type: "OBJECT", properties: { kapitel: { type: S }, nummer: { type: "NUMBER", description: "1 = erster Abschnitt im Kapitel, -1 = letzter" }, aktion: { type: S, enum: ["aendern", "verschieben", "loeschen"] }, neuer_text: { type: S }, neues_kapitel: { type: S } }, required: ["kapitel", "aktion"] } },
    { name: "buch_einstellungen", description: "Titel des Buchs oder eine Widmung festlegen (z. B. „Für meine Enkel“), auf ihren Wunsch per Sprache.", parameters: { type: "OBJECT", properties: { titel: { type: S }, widmung: { type: S } } } },
    { name: "buch_vorlesen", description: "Holt den Text aus ihrem Buch „Mein Leben“ (ein Kapitel oder die Übersicht), damit du ihn ihr vorlesen kannst. Öffnet dazu auch das Buch auf dem Bildschirm.", parameters: { type: "OBJECT", properties: { kapitel: { type: S, description: "leer = Übersicht aller Kapitel" } } } },
    { name: "buch_weiterschreiben", description: "Wenn sie an ihrem Buch weiterschreiben möchte: liefert das nächste Kapitel und eine Frage.", parameters: { type: "OBJECT", properties: { kapitel: { type: S } } } },
    { name: "voegel_zaehlen_starten", description: "Öffnet das Vogel-Zählen (große Bilder zum Antippen). Zur Stunde der Wintervögel für den Naturschutzbund, sonst für ihr Vogel-Tagebuch. Nur auf ihren Wunsch.", parameters: { type: "OBJECT", properties: {} } },
    { name: "vogel_gezaehlt", description: "Während des Vogel-Zählens: sie sagt, welche und wie viele Vögel sie sieht (z. B. „zwei Amseln“) – zählt sie dazu.", parameters: { type: "OBJECT", properties: { vogel: { type: S }, anzahl: { type: "NUMBER" } }, required: ["vogel"] } },
    { name: "voegel_fertig", description: "Beendet das Vogel-Zählen und schickt das Ergebnis an Johannes.", parameters: { type: "OBJECT", properties: {} } },
    { name: "musik_laufen_lassen", description: "Lässt Musik einfach eine Weile laufen (eine halbe Stunde, mit großem Aus-Knopf): art „klassik“ oder „weihnachten“ (alte Weihnachtslieder). Nur, wenn sie ja gesagt hat. Danach verabschiede dich kurz.", parameters: { type: "OBJECT", properties: { art: { type: "STRING", enum: ["klassik", "weihnachten"] } }, required: ["art"] } },
    { name: "musik_aus", description: "Schaltet die laufende Musik (musik_laufen_lassen) sofort aus.", parameters: { type: "OBJECT", properties: {} } },
    { name: "ruhe_einschalten", description: "Wenn sie schlafen, sich hinlegen oder Ruhe haben möchte: Für die nächste Zeit (Standard 60 Minuten) meldet sich nichts von selbst – keine Musik, keine Flugzeuge, keine Angebote, keine Hinweise. Wünsch ihr danach eine gute Ruhe und verabschiede dich.", parameters: { type: "OBJECT", properties: { minuten: { type: "NUMBER" } } } },
    { name: "sprachnachricht_aufnehmen", description: "Nimmt ihre eigene Stimme als Sprachnachricht an ein Familienmitglied auf und schickt sie ab. Nur nach ihrem Ja auf die Frage, ob sie der Person etwas sagen möchte. Vorher kurz sagen: „Dann sprechen Sie jetzt, ich nehme auf.“", parameters: { type: "OBJECT", properties: { person: { type: S, description: "Name des Familienmitglieds" } }, required: ["person"] } },
    { name: "nachricht_senden", description: "Schickt eine Nachricht an ein Familienmitglied. Vorher die Nachricht kurz vorlesen und fragen 'Soll ich das so an … schicken?'. Erst nach ihrem Ja aufrufen, dann wird sofort gesendet.", parameters: { type: "OBJECT", properties: { person: { type: S, description: "Name aus der Familienliste" }, text: { type: S, description: "Nachricht in ihren Worten, kurz, so wie vorgelesen" } }, required: ["person", "text"] } },
    { name: "anrufen", description: "Startet einen Anruf bei einem Familienmitglied. Das Gerät fragt danach noch einmal nach.", parameters: { type: "OBJECT", properties: { person: { type: S } }, required: ["person"] } },
    { name: "bitte_melden", description: "Schickt der Familie die Bitte, sich zu melden. Nutzen, wenn sie sagt, dass es ihr nicht gut geht, sie gestürzt ist, Hilfe braucht oder jemanden sprechen möchte.", parameters: { type: "OBJECT", properties: { grund: { type: S } } } },
    { name: "merken", description: "Merkt sich dauerhaft etwas Persönliches über sie, z. B. Lieblingslied, Herkunft, Namen von Freundinnen, Vorlieben. Nur aufrufen, wenn sie es möchte oder auf deine Frage 'Darf ich mir das merken?' ja gesagt hat.", parameters: { type: "OBJECT", properties: { fakt: { type: S, description: "kurzer Satz, z. B. 'Ist in Altona aufgewachsen'" } }, required: ["fakt"] } },
    { name: "vergessen", description: "Löscht Gemerktes, wenn sie das möchte.", parameters: { type: "OBJECT", properties: { stichwort: { type: S } }, required: ["stichwort"] } },
    { name: "aufnahme_starten", description: "Startet die Aufnahme ihrer Stimme für eine Erinnerung. Nur nach ihrem Ja auf die Frage, ob du ihre Erzählung aufnehmen darfst.", parameters: { type: "OBJECT", properties: {} } },
    { name: "erinnerung_festhalten", description: "Speichert eine Erinnerung, die sie erzählt hat, mit Titel und dem Inhalt in ihren Worten (Ich-Form). War eine Aufnahme gestartet, wird ihre Stimme mitgespeichert. Nur auf ihren Wunsch.", parameters: { type: "OBJECT", properties: { titel: { type: S }, text: { type: S, description: "ihre Geschichte in Ich-Form, ausführlich, mit Namen, Orten und Jahreszahlen, die sie genannt hat" } }, required: ["titel", "text"] } },
    { name: "erinnerungen_zeigen", description: "Öffnet ihre festgehaltenen Erinnerungen, auf Wunsch eine bestimmte zum Anhören.", parameters: { type: "OBJECT", properties: { stichwort: { type: S } } } },
    { name: "fernsehen_einschalten", description: "Schaltet einen Fernsehsender live ein.", parameters: { type: "OBJECT", properties: { sender: { type: S, enum: ["NDR Hamburg", "Das Erste", "ZDF", "Tagesschau 24", "3sat", "arte", "Phoenix", "ARD-alpha"] } }, required: ["sender"] } },
    { name: "radio_einschalten", description: "Schaltet einen Radiosender live ein. NDR 90,3 ist die Hamburg-Welle, NDR Schlager und WDR 4 spielen Schlager und Oldies, NDR Kultur und Klassik Radio Klassik, NDR Info und Deutschlandfunk Nachrichten.", parameters: { type: "OBJECT", properties: { sender: { type: S, enum: (window.RADIO || []).map(function (x) { return x[0]; }).concat(window.RADIO ? [] : ["NDR 90,3"]) } }, required: ["sender"] } },
    { name: "radio_aus", description: "Schaltet das Radio aus.", parameters: { type: "OBJECT", properties: {} } },
    { name: "wetter_abfragen", description: "Aktuelles Wetter in Reinbek und die Vorhersage für heute und morgen, mit Kleidungs-Tipp. Danach kurz und freundlich erzählen.", parameters: { type: "OBJECT", properties: {} } },
    { name: "welt_orte_suchen", description: "Sucht Sehenswürdigkeiten und Naturwunder auf der Weltkarte (über 1000 UNESCO-Welterbestätten und bekannte Orte) nach Name oder Land, z. B. „Venedig“, „Peru“, „Wasserfall“. Gibt ids zurück.", parameters: { type: "OBJECT", properties: { suche: { type: "STRING" } }, required: ["suche"] } },
    { name: "welt_hinfliegen", description: "Reiseführerin: öffnet die Weltkarte, fliegt zu einem Ort (id aus welt_orte_suchen oder Name), zoomt heran und zählt ihn als entdeckt. Gibt Wissen über den Ort zurück: erzähl daraus 2–3 lebendige Sätze, freu dich über neue Länder und frag, ob ihr weiterreisen wollt. Für die nächste Station welt_in_der_naehe nutzen.", parameters: { type: "OBJECT", properties: { ort: { type: "STRING", description: "id oder Name" } }, required: ["ort"] } },
    { name: "welt_in_der_naehe", description: "Nächste Sehenswürdigkeiten in der Nähe eines Ortes, für eine Rundreise von Ort zu Ort.", parameters: { type: "OBJECT", properties: { ort: { type: "STRING", description: "id oder Name" } }, required: ["ort"] } },
    { name: "welt_entdeckungen", description: "Wie viele Orte, Länder und Kontinente sie auf der Weltkarte schon erkundet hat.", parameters: { type: "OBJECT", properties: {} } },
    { name: "weltraum_zeigen", description: "Startet den Flug durchs Sonnensystem in 3D (fliegt von selbst weiter, zoomt heran und wieder heraus) oder lenkt ihn zu einem Ziel: Sonne, Erde, Mond, Merkur, Venus, Mars, Jupiter, Saturn, Uranus, Neptun, Pluto, „Sonnensystem“. Danach erzähl 2–3 staunenswerte Sätze zum Ziel", parameters: { type: "OBJECT", properties: { ziel: { type: "STRING" } }, required: ["ziel"] } },
    { name: "karte_zeigen", description: "Öffnet die Karte, fliegt zu JEDEM Ort und zeigt dazu mehrere Fotos nacheinander: Dörfer und kleine Städte (auch in Deutschland), Landschaften und Regionen (z. B. Lüneburger Heide, Sylt, Harz), Sehenswürdigkeiten, Länder – oder ihr Zuhause („zuhause“) bzw. „welt“. Bei Orten mit gleichem Namen die Gegend dazuschreiben (z. B. „Neustadt in Holstein“). Danach erzähl ihr etwas Schönes über den Ort.", parameters: { type: "OBJECT", properties: { ort: { type: "STRING", description: "Name des Ortes, der Landschaft oder Sehenswürdigkeit, „zuhause“ oder „welt“" } } } },
    { name: "himmel_abfragen", description: "Was gerade am Himmel über der Villa in Reinbek los ist: welche Flugzeuge vom Fenster aus zu sehen sind (Fluggesellschaft, Ziel, Richtung), wann die Raumstation ISS das nächste Mal sichtbar ist und wie viel sie schon gesammelt hat. Ihr Fenster schaut nach Westen.", parameters: { type: "OBJECT", properties: {} } },
    { name: "himmel_zeigen", description: "Öffnet die Seite „Himmel über Reinbek“ mit den Flugzeugen live und ihrer Sammlung. Danach weiter erzählen (himmel_abfragen).", parameters: { type: "OBJECT", properties: { was: { type: "STRING", description: "himmel oder sammlung" } } } },
    { name: "erklaervideo_zeigen", description: "Zeigt ein deutschsprachiges Erklär- oder Dokumentationsvideo von YouTube zu einem Wissensthema – z. B. zu einem geschichtlichen Fakt, über den ihr gerade gesprochen habt. Benutze das, wenn sie sagt „mach ein Video dazu an“, „zeig mir ein Video darüber“ o. Ä. NICHT für Musik oder Spielfilme. Den Suchbegriff auf Deutsch und möglichst genau bilden (Ereignis, Person, Jahr), z. B. „Mauerfall 1989“ oder „Hamburger Sturmflut 1962“.", parameters: { type: "OBJECT", properties: { thema: { type: S, description: "genaues Thema auf Deutsch, z. B. 'Mauerfall 1989'" } }, required: ["thema"] } },
    { name: "video_nochmal", description: "Spielt das Video, das gerade zu Ende gegangen ist, noch einmal von vorn ab. Nur wenn sie das möchte.", parameters: { type: "OBJECT", properties: {} } },
    { name: "film_abspielen", description: "Sucht einen ganzen Film und spielt ihn ab, z. B. einen Krimi, Edgar Wallace, Heinz Rühmann, Heimatfilm, Western oder einen bestimmten Filmtitel. Für 'mach mir einen Krimi an' ohne passenden Krimi gerade im Fernsehen.", parameters: { type: "OBJECT", properties: { suche: { type: S, description: "z. B. 'Edgar Wallace' oder 'Krimi Klassiker' oder ein Filmtitel" } }, required: ["suche"] } },
    { name: "fernsehprogramm_zeigen", description: "Öffnet das Fernsehprogramm auf dem Bildschirm: jetzt, heute Abend, morgen Abend oder Krimis heute. Das Gespräch läuft weiter.", parameters: { type: "OBJECT", properties: { was: { type: S, enum: ["jetzt", "abend", "morgen", "krimi"] } }, required: ["was"] } },
    { name: "fernsehprogramm_abfragen", description: "Liefert, was zu einer Zeit im Fernsehen läuft, damit du es ihr vorlesen kannst.", parameters: { type: "OBJECT", properties: { tag: { type: S, enum: ["heute", "morgen", "übermorgen"] }, zeit: { type: S, enum: ["jetzt", "vormittag", "nachmittag", "abend", "nacht"] }, sender: { type: S } }, required: ["tag", "zeit"] } },
    { name: "app_oeffnen", description: "Öffnet einen Bereich der App.", parameters: { type: "OBJECT", properties: { bereich: { type: S, enum: ["start", "post", "musik", "radio", "fernsehen", "gedichte", "spiele", "lexikon", "anrufen", "adventskalender", "himmel", "umgebung", "wetter", "fotos", "familie", "zeitvertreib", "heute_im_haus", "konto", "weltraum", "buch"] } }, required: ["bereich"] } }
  ];
  function finde(name) {
    var n = (name || "").toLowerCase().replace(/[^a-zäöüß ]/g, "").trim(), ids = family(), best = null;
    ids.forEach(function (id) { var c = cname(id).toLowerCase(); if (!best && (c === n || id === n || c.split(" ")[0] === n.split(" ")[0] || c.indexOf(n) > -1 || n.indexOf(c) > -1)) best = id; });
    return best;
  }
  // hat sie etwas Bestimmtes genannt? (nicht nur "spiel mal Musik")
  var FUELL = /\b(bitte|musik|spiel|spiele|spielen|abspielen|mal|mir|mich|uns|was|etwas|irgendwas|ich|möchte|möchten|will|würde|gern|gerne|hören|anhören|kannst|könntest|du|sie|mach|mache|an|eine|einen|ein|schöne|schönes|lied|lieder|songs?|jetzt|doch|noch|und|oder|vielleicht|so|na|ja|oh|hallo|danke)\b/g;
  function wunschDa(t) { return /[a-zäöüß]{3,}/.test((t || "").toLowerCase().replace(FUELL, " ")); }
  function familieText() { return family().map(function (id) { return cname(id); }).join(", ") || "(noch niemand eingetragen)"; }
  var BEREICH = { start: "home", post: "post", musik: "musik", fernsehen: "tv", gedichte: "hoeren", spiele: "spiele", lexikon: "lex", anrufen: "anrufen", adventskalender: "advent", radio: "radio", himmel: "himmel", umgebung: "karte", weltraum: "weltraum", konto: "geld", buch: "buch", wetter: "wetter", fotos: "fotos", familie: "m_familie", zeitvertreib: "m_zeit", heute_im_haus: "heim" };
  // Nachschlagen mit offenem Suchfeld: Was die KI sucht, erscheint zuerst gut lesbar im Feld, dann kommt das Ergebnis
  var nachschlag = false;
  function ausfuehren(f) {
    var a = f.args || {}, q = "";
    if (nachschlag && cur === "kbs") { for (var k in a) if (typeof a[k] === "string" && a[k].trim().length > 1 && a[k].length < 80 && (!q || /such|begriff|titel|thema|frage|name|ort|wort/i.test(k))) q = a[k].trim(); }
    if (!q) return ausfuehrenJetzt(f);
    try { setKbText(q.charAt(0).toUpperCase() + q.slice(1)); $("kblabel").textContent = "Die KI sucht nach:"; } catch (e) {}
    return new Promise(function (fertig) { setTimeout(function () { nachschlag = false; fertig(ausfuehrenJetzt(f)); }, 1600); });
  }
  // Abspielen und Öffnen nur, wenn sie in DIESEM Gespräch etwas gesagt hat – nie aus einem früheren Gespräch oder einer Ansage heraus
  // Großzügige Gedicht-Suche: erst genau (Titel im Titel), dann lockerer, zuletzt im ganzen Text; ohne Treffer Gedichte zum Thema als Vorschlag
  function gedichtSuchen(a) {
    var titel = (a.titel || "").replace(/[„“"»«]/g, "").trim(), autor = (a.autor || "").trim(), thema = (a.thema || "").trim();
    var nach = autor.split(/\s+/).pop() || "";
    function norm(x) { return String(x || "").toLowerCase().replace(/[^a-zäöüß0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
    function such(q, zufall) { return wsGet("action=query&list=search&srnamespace=0&srlimit=10" + (zufall ? "&srsort=random" : "") + "&srsearch=" + encodeURIComponent(q))
      .then(function (d) { return ((d.query && d.query.search) || []).map(function (h) { return h.title; }).filter(function (t) { return !/^(Seite|Index|Kategorie):|\/Inhalt|Register|Vorrede/.test(t); }); }, function () { return []; }); }
    function bester(l) { if (!l.length) return null; if (!titel) return l[0];
      var nt = norm(titel), w = nt.split(" ").filter(function (x) { return x.length > 2; });
      var p = l.map(function (t) { var nn = norm(t.split("/").pop()), pk = nn === nt ? 100 : nn.indexOf(nt) > -1 ? 60 : 0; w.forEach(function (x) { if (nn.indexOf(x) > -1) pk += 10; }); if (nach && norm(t).indexOf(norm(nach)) > -1) pk += 15; return [pk, t]; });
      p.sort(function (x, y) { return y[0] - x[0]; }); return p[0][0] >= 10 ? p[0][1] : null; }
    var stufen = [];
    if (!titel && !autor) stufen.push(function () { return such('incategory:"Gedicht"' + (thema ? " " + thema : ""), !thema).then(function (l) { return l[0] || null; }); });
    if (titel) {
      stufen.push(function () { return such('intitle:"' + titel + '"' + (nach ? " " + nach : "")).then(bester); });
      stufen.push(function () { return such('incategory:"Gedicht" ' + titel + (nach ? " " + nach : "")).then(bester); });
      stufen.push(function () { return such(titel + (nach ? " " + nach : "")).then(bester); });
      if (nach) stufen.push(function () { return such(titel).then(function (l) { var t = bester(l); return t && norm(t.split("/").pop()).replace(/ \(.*$/, "") === norm(titel) ? t : null; }); });   // ohne Dichter nur bei genau gleichem Titel – sonst wäre es ein anderes Gedicht
    } else if (autor) stufen.push(function () { return such('incategory:"Gedicht" "' + autor + '"' + (thema ? " " + thema : ""), !thema).then(function (l) { return l[0] || null; }); });
    var i = 0;
    function weiter() { if (i >= stufen.length) return Promise.resolve(null); return stufen[i++]().then(function (t) { return t || weiter(); }); }
    return weiter().then(function (t) { if (t) return t;
      var th = thema || (titel.match(/januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|frühling|sommer|herbst|winter|weihnacht|advent|ostern|mond|rose|wald/i) || [""])[0];
      return such('incategory:"Gedicht" ' + (th || titel), false).then(function (l) { throw { alternativen: l.slice(0, 4).map(function (x) { return x.split("/").pop() + (x.indexOf("/") > -1 ? " (" + x.split("/")[0] + ")" : ""); }) }; }); });
  }
  var NUR_AUF_WUNSCH = ["musik_abspielen", "video_nochmal", "erklaervideo_zeigen", "musik_laufen_lassen", "ruhe_einschalten", "voegel_zaehlen_starten", "buch_vorlesen", "buch_stimme_aufnehmen", "film_abspielen", "fernsehen_einschalten", "radio_einschalten", "gedicht_oeffnen", "app_oeffnen", "lexikon_zeigen", "himmel_zeigen", "karte_zeigen", "weltraum_zeigen", "welt_hinfliegen", "fernsehprogramm_zeigen", "erinnerungen_zeigen", "anrufen"];
  function ausfuehrenJetzt(f) {
    var a = f.args || {};
    if (sieSprach && messung && !messung.angen && NUR_AUF_WUNSCH.indexOf(f.name) > -1) messung.angen = f.name;
    if (!sieSprach && NUR_AUF_WUNSCH.indexOf(f.name) > -1) return { ok: false, fehler: "Sie hat in diesem Gespräch noch nichts gesagt. Nichts öffnen oder abspielen, auch nicht aus einem früheren Gespräch heraus. Frag sie freundlich, was sie möchte, und warte auf ihre Antwort." };
    try {
      if (f.name === "musik_abspielen") {
        var w = (a.suche || "").toLowerCase().trim();
        if (w.length < 3 || /^(musik|lieder?|songs?|hits|irgendwas|etwas|was|schöne musik)$/.test(w) || !wunschDa(ich || ichLetzt))
          return { ok: false, fehler: "Sie hat noch nicht gesagt, was sie hören möchte. Frag sie danach und warte auf ihre Antwort. Nichts selbst aussuchen." };
 plan(function () { search(a.suche, a.suche, 90, true); }); return { ok: true, hinweis: "Musik wird gesucht und startet gleich." }; }
      if (f.name === "gedicht_oeffnen") {
        return gedichtSuchen(a)
          .then(function (t) {
            bleib = true; wsCtx = { title: t }; wsOpenText(t);   // Gedicht auf den Bildschirm, Gespräch läuft weiter
            return new Promise(function (ok) { var n = 0, iv = setInterval(function () { n++; var tx = $("gText").textContent;
              if ((tx && tx !== "Einen Moment…") || n > 24) { clearInterval(iv); ok(tx); } }, 400); })
              .then(function (tx) { return { ok: true, titel: $("gTitle").textContent, autor: $("gAuthor").textContent, text: (tx || "").slice(0, 5000),
                hinweis: a.vorlesen === false ? "Das Gedicht steht jetzt auf dem Bildschirm." : "Das Gedicht steht auf dem Bildschirm. Lies jetzt Titel, Dichter und das ganze Gedicht vollständig, langsam und mit Gefühl vor. Nichts kürzen, nichts erklären. Danach kurz fragen, ob es ihr gefallen hat." }; });
          }, function (x) { var alt = (x && x.alternativen) || [];
            return { ok: false, fehler: "Nicht in der freien Bibliothek.", alternativen_zum_thema: alt,
              hinweis: "In der freien Bibliothek stehen nur Texte, deren Dichter vor mehr als 70 Jahren gestorben sind. Neuere Dichter (z. B. Erich Kästner, Mascha Kaléko, Eugen Roth, Heinz Erhardt) sind noch geschützt und fehlen deshalb. Sag ihr das kurz und freundlich. Zitiere solche geschützten Gedichte NICHT aus dem Gedächtnis – erzähl höchstens in eigenen Worten, worum es darin geht. " +
                (alt.length ? "Biete ihr dann eines dieser freien Gedichte zum selben Thema an und öffne es mit gedicht_oeffnen (genauer Titel): " + alt.join(" | ") : "Biete ihr ein bekanntes freies Gedicht zum selben Thema an (z. B. von Goethe, Heine, Eichendorff, Storm, Fontane, Busch, Morgenstern, Ringelnatz).") }; });
      }
      if (f.name === "lexikon_zeigen") {
        return wiki("action=query&list=search&srnamespace=0&srlimit=1&srsearch=" + encodeURIComponent(a.begriff)).then(function (d) {
          var l = d.query && d.query.search; if (!l || !l.length) return { ok: false, fehler: "Nichts gefunden." };
          offen(function () { lexFrom = "lex"; lexOpen(l[0].title, false); }); return { ok: true, artikel: l[0].title, hinweis: "Artikel ist offen. Erzähl ihr kurz das Wichtigste dazu und frag, ob du mehr vorlesen sollst." }; });
      }
      if (f.name === "musik_laufen_lassen") { if (!window.dauermusikStart) return { ok: false }; var dm = dauermusikStart(a.art); setTimeout(function () { if (window.kiBeenden) kiBeenden(); }, 6000); return dm ? { ok: true, hinweis: "Musik läuft gleich. Sag einen kurzen Satz und verabschiede dich (das Gespräch endet gleich)." } : { ok: false, hinweis: "Gerade ist Ruhezeit." }; }
      if (f.name === "buch_abschnitt_speichern") { buchSitzung = true; if (window.kiGanzOhr) kiGanzOhr(90); if (!window.buchSpeichern) return { ok: false }; return buchSpeichern(a.kapitel, a.text).then(function () { return { ok: true, abschnitte_insgesamt: Object.keys(buchInhalt()).reduce(function (s, x) { return s + buchInhalt()[x].length; }, 0), hinweis: "Steht jetzt im Buch. Sag es ihr stolz und dass Johannes sich riesig freuen wird." }; }); }
      if (f.name === "buch_stimme_aufnehmen") { if (!window.buchStimme) return { ok: false }; plan(function () { offen(function () { show("buch"); if (a.kapitel && ACT.buchKapitel) ACT.buchKapitel(a.kapitel); }); buchStimme(a.kapitel || ""); }); return { ok: true, hinweis: "Gleich startet die Aufnahme. Sag ihr in einem Satz, dass sie einfach losreden kann und am Ende still sein soll, dann verabschiede dich kurz." }; }
      if (f.name === "buch_abschnitt_aendern") { if (!window.buchAendern) return { ok: false }; buchSitzung = true;
        return buchAendern(a.kapitel, a.nummer == null ? -1 : a.nummer, a.aktion, a.neuer_text, a.neues_kapitel).then(function (r) { offen(function () { show("buch"); if (ACT.buchKapitel) ACT.buchKapitel(a.neues_kapitel || a.kapitel); }); return r; }); }
      if (f.name === "buch_einstellungen") { if (!window.buchMeta) return { ok: false }; return buchMeta(a.titel, a.widmung).then(function () { offen(function () { show("buch"); }); return { ok: true }; }); }
      if (f.name === "buch_vorlesen") { buchSitzung = true; var bi = window.buchInhalt ? buchInhalt() : {}; offen(function () { show("buch"); if (a.kapitel && ACT.buchKapitel) ACT.buchKapitel(a.kapitel); });
        if (a.kapitel) return { ok: true, kapitel: a.kapitel, text: (bi[a.kapitel] || []).join("\n\n") || "(noch leer)" };
        return { ok: true, ueberblick: window.buchUeberblick ? buchUeberblick() : "", kapitel: Object.keys(bi).map(function (x) { return x + " (" + bi[x].length + ")"; }), alle_kapitel: window.buchKapitelNamen ? buchKapitelNamen() : [], hinweis: "Mach gern einen Vorschlag zur Struktur oder womit es weitergehen könnte." }; }
      if (f.name === "buch_weiterschreiben") { buchSitzung = true; offen(function () { show("buch"); if (a.kapitel && ACT.buchKapitel) ACT.buchKapitel(a.kapitel); }); window.__chronikThema = a.kapitel || ""; var nx = window.chronikNaechste ? chronikNaechste(a.kapitel || "") : {}; if (window.kiGanzOhr) kiGanzOhr(60);
        return { ok: true, kapitel: nx.thema, frage: nx.frage, naechste_fragen: nx.nachfragen, hinweis: (nx.art || "") + "Stell die Frage, hör lange zu, stell einzeln ein paar der nächsten Fragen, schreib dann einen Abschnitt in ihrer Ich-Form, lies ihn vor und speichere ihn nach ihrem Ja mit buch_abschnitt_speichern." }; }
      if (f.name === "voegel_zaehlen_starten") { if (window.voegelStart) voegelStart(); return { ok: true, hinweis: "Die Bilder sind offen. Erklär kurz: antippen, wenn sie einen Vogel sieht, oder dir sagen. Dann ruhig werden und sie zählen lassen." }; }
      if (f.name === "vogel_gezaehlt") { var vg = window.voegelPlus ? voegelPlus(a.vogel, a.anzahl || 1) : ""; return { ok: true, gezaehlt: vg, bisher: window.voegelErgebnis ? voegelErgebnis() : "" }; }
      if (f.name === "voegel_fertig") { if (window.ACT && ACT.vgFertig) ACT.vgFertig(); return { ok: true }; }
      if (f.name === "konto_freigeben") { if (window.kontoFreigeben) kontoFreigeben(); return { ok: true, hinweis: "Richtig! Das Konto ist offen. Sag kurz und herzlich, dass es stimmt, und dass sie jetzt ihren Kontostand sieht." }; }
      if (f.name === "musik_aus") { if (window.ACT && ACT.dmAus && window.dauermusikLaeuft && dauermusikLaeuft()) ACT.dmAus(); return { ok: true }; }
      if (f.name === "ruhe_einschalten") { var rm = window.ruheAn ? ruheAn(a.minuten) : 60; setTimeout(function () { if (window.kiBeenden) kiBeenden(); }, 7000); return { ok: true, minuten: rm, hinweis: "Ruhe ist an. Wünsch ihr kurz eine gute Ruhe, dann endet das Gespräch." }; }
      if (f.name === "sprachnachricht_aufnehmen") {
        var pid = finde(a.person) || window.__tonAntwortAn; if (!pid) return { ok: false, fehler: "Diese Person ist nicht in der Familienliste. Familie: " + familieText() };
        if (!window.stimmeAufnehmen) return { ok: false, fehler: "Aufnehmen geht hier nicht." };
        plan(function () { stimmeAufnehmen(pid, cname(pid)); });
        return { ok: true, hinweis: "Sag jetzt nur noch kurz: „Dann sprechen Sie jetzt, ich nehme auf.“ Danach endet das Gespräch, und die Aufnahme beginnt." };
      }
      if (f.name === "nachricht_senden") {
        var id = finde(a.person); if (!id) return { ok: false, fehler: "Diese Person ist nicht in der Familienliste. Familie: " + familieText() };
        if (!(a.text || "").trim()) return { ok: false, fehler: "Kein Text." };
        var gefragt = /\?/.test(sieLetzt) && /schick|send|abschick|so an/i.test(sieLetzt), jaa = /\b(ja|jawohl|genau|gerne?|ok|okay|richtig|passt|mach das|schick)/i.test(ich || "");
        if (!(gefragt && jaa) && !(ohrSek && ich.trim()))   // Antwort auf eine Familien-Nachricht: gleich senden, ohne nochmal zu fragen
          return { ok: false, fehler: "Noch nicht bestätigt. Lies ihr die Nachricht vor und frag, ob du sie so an " + cname(id) + " schicken sollst. Bei Ja erneut aufrufen." };
        return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: id, text: a.text.trim() }) })
          .then(function (r) { if (!r.ok) throw 0; try { postCache = null; } catch (e) {} zeig("kiSie", "✓ Nachricht an " + cname(id) + " gesendet: „" + a.text.trim() + "“"); return { ok: true, gesendet_an: cname(id) }; })
          .catch(function () { return { ok: false, fehler: "Senden ging gerade nicht. Sag ihr, sie soll es später noch einmal versuchen." }; });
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
      if (f.name === "fernsehen_einschalten") { var ti = -1; TV.forEach(function (c, i) { if (c[1].toLowerCase() === (a.sender || "").toLowerCase()) ti = i; }); if (ti < 0) return { ok: false, fehler: "Den Sender gibt es hier nicht." };
        plan(function () { tvPlay(ti); }); return { ok: true }; }
      if (f.name === "radio_einschalten") { var ri = -1; (window.RADIO || []).forEach(function (x, i) { if (x[0].toLowerCase() === (a.sender || "").toLowerCase()) ri = i; }); if (ri < 0) return { ok: false, fehler: "Den Sender gibt es hier nicht." };
        plan(function () { show("radio"); radioAn(ri); }); return { ok: true }; }
      if (f.name === "wetter_abfragen") { if (!window.wetterJetzt) return { ok: false }; return wetterJetzt().then(function (t) { return { ok: true, wetter: t }; }).catch(function () { return { ok: false, grund: "Wetter gerade nicht erreichbar" }; }); }
      if (f.name === "welt_orte_suchen") { if (!window.weltKI) return { ok: false }; return weltKI.suchen(a.suche).then(function (l) { return { ok: true, treffer: l }; }); }
      if (f.name === "welt_hinfliegen") { if (!window.weltKI) return { ok: false }; offen(function () {}); if (/^(zuhause|nach hause|villa|reinbek)$/i.test(a.ort || "")) return weltKI.zuhause(); return weltKI.fliegen(a.ort); }
      if (f.name === "welt_in_der_naehe") { if (!window.weltKI) return { ok: false }; return weltKI.naehe(a.ort, 6).then(function (l) { return { ok: true, in_der_naehe: l }; }); }
      if (f.name === "welt_entdeckungen") { return window.weltKI ? { ok: true, stand: weltKI.stand() } : { ok: false }; }
      if (f.name === "weltraum_zeigen") { if (!window.weltraumZeige) return { ok: false }; var wr = null; offen(function () { wr = weltraumZeige(a.ziel, !!a.dreiD); }); return wr || { ok: false }; }
      if (f.name === "karte_zeigen") { if (!window.karteZeige) return { ok: false }; var ort = a.ort || "zuhause";
        if (/^(zuhause|nach hause|daheim|villa|reinbek|meine umgebung)$/i.test(ort.trim())) { offen(function () { show("karte"); setTimeout(function () { if (ACT.kaVilla) ACT.kaVilla(); }, 300); }); return { ok: true, hinweis: "Karte zeigt ihr Zuhause." }; }
        return new Promise(function (fertig) { setTimeout(function () { fertig({ ok: true, hinweis: "Die Karte sucht noch – sag kurz, wohin es geht." }); }, 9000); offen(function () { Promise.resolve(karteZeige(ort)).then(function (r) { r = r || {};
          fertig(r.gefunden ? { ok: true, ort: r.gefunden, wissen: r.wissen || "", hinweis: "Die Karte fliegt jetzt dorthin und zeigt gleich mehrere Fotos nacheinander. Sag kurz, wohin es geht, und erzähl in 2–3 Sätzen etwas Schönes über den Ort (aus „wissen“)." } : { ok: false, hinweis: r.hinweis || "Nicht gefunden." }); }); }); }); }
      if (f.name === "himmel_abfragen") { if (!window.himmelJetzt) return { ok: false }; var hj = himmelJetzt(); if (!hj.daten_aktuell && window.himmelHolen) return himmelHolen().then(function () { return { ok: true, himmel: himmelJetzt() }; }); return { ok: true, himmel: hj }; }
      if (f.name === "himmel_zeigen") { offen(function () { if (a.was === "sammlung" && ACT.hiAlbum) ACT.hiAlbum(); else show("himmel"); }); return { ok: true, hinweis: "Geöffnet. Sag es kurz und erzähl, was gerade am Himmel los ist (himmel_abfragen)." }; }
      if (f.name === "radio_aus") { if (window.radioAus) radioAus(); return { ok: true }; }
      if (f.name === "erklaervideo_zeigen") { var th = (a.thema || "").trim(); if (th.length < 3) return { ok: false, fehler: "Zu welchem Thema? Nimm das, worüber ihr gerade gesprochen habt." };
        plan(function () { search(th + " Doku deutsch erklärt", th, 120, true); }); return { ok: true, hinweis: "Ein deutsches Erklärvideo zu „" + th + "“ wird gesucht und startet gleich. Sag das in einem kurzen Satz." }; }
      if (f.name === "video_nochmal") { plan(function () { if (cur !== "watch") show("watch"); ACT.videoNochmal(); }); return { ok: true, hinweis: "Läuft wieder von vorn." }; }
      if (f.name === "film_abspielen") { var fs = (a.suche || "").trim(); if (fs.length < 3) return { ok: false, fehler: "Welcher Film? Frag kurz nach." };
        plan(function () { search(fs + " ganzer Film deutsch", fs, 2400, true); }); return { ok: true, hinweis: "Film wird gesucht und startet gleich." }; }
      if (f.name === "fernsehprogramm_zeigen") { offen(function () { ACT.guide(a.was || "jetzt"); }); return { ok: true, hinweis: "Programm ist geöffnet. Sag kurz, dass du es geöffnet hast, und erzähl trotzdem, was läuft (fernsehprogramm_abfragen)." }; }
      if (f.name === "fernsehprogramm_abfragen") return loadTvData().then(function (d) {
        var t0 = new Date(); t0.setHours(0, 0, 0, 0); var tag = a.tag === "morgen" ? 1 : a.tag === "übermorgen" ? 2 : 0, base = t0.getTime() / 1000 + tag * 86400, now = Date.now() / 1000;
        var Z = { vormittag: [6, 12], nachmittag: [12, 18], abend: [18.5, 23.5], nacht: [22, 27] }, z = Z[a.zeit], von = a.zeit === "jetzt" ? now - 1 : base + z[0] * 3600, bis = a.zeit === "jetzt" ? now + 3600 : base + z[1] * 3600;
        var out = []; TV.forEach(function (ch) { if (a.sender && ch[1].toLowerCase().indexOf(a.sender.toLowerCase()) < 0) return;
          (d.channels[ch[1]] || []).forEach(function (p) { if ((a.zeit === "jetzt" ? p.s <= now && p.e > now : p.s >= von && p.s < bis) && p.e - p.s >= 600) out.push(ch[1] + " " + new Date(p.s * 1000).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + ": " + p.t + (p.c ? " (" + p.c + ")" : "")); }); });
        return out.length ? { ok: true, sendungen: out.slice(0, 40), hinweis: "Nenne ihr nur die interessantesten 3 bis 5, mit Uhrzeit und Sender." } : { ok: false, fehler: "Für diese Zeit ist noch kein Programm da." };
      }, function () { return { ok: false, fehler: "Programm gerade nicht erreichbar." }; });
      if (f.name === "merken") {
        var ft = (a.fakt || "").trim(); if (!ft) return { ok: false };
        var doppelt = mem.fakten.some(function (x) { return x.t.toLowerCase() === ft.toLowerCase(); }); if (doppelt) return { ok: true, hinweis: "Wusste ich schon." };
        var e1 = { id: neuId(), t: ft, d: Date.now() }; mem.fakten.push(e1); return dbDo("fakten", "readwrite", function (st) { st.put(e1); }).then(function () { return { ok: true }; }, function () { return { ok: false, fehler: "Speichern ging nicht." }; });
      }
      if (f.name === "vergessen") {
        var sw = (a.stichwort || "").toLowerCase(), weg = mem.fakten.filter(function (x) { return x.t.toLowerCase().indexOf(sw) > -1; });
        mem.fakten = mem.fakten.filter(function (x) { return weg.indexOf(x) < 0; });
        return dbDo("fakten", "readwrite", function (st) { weg.forEach(function (x) { st["delete"](x.id); }); }).then(function () { return { ok: true, geloescht: weg.map(function (x) { return x.t; }) }; });
      }
      if (f.name === "aufnahme_starten") { aufn = { start: Date.now(), teile: [], du: sitz ? sitz.du.length : 0 }; status("Ich höre zu und nehme auf …", "hoert"); $("kiRec").style.display = ""; return { ok: true, hinweis: "Aufnahme läuft. Bitte sie zu erzählen und unterbrich sie nicht, nur kurze Ermutigungen. Ist sie fertig, speichere SOFORT selbst mit erinnerung_festhalten – ohne nachzufragen und ohne dass sie etwas tippen muss." }; }
      if (f.name === "erinnerung_festhalten") {
        var e2 = { id: neuId(), titel: (a.titel || "Erinnerung").slice(0, 80), text: a.text || "", d: Date.now(), ton: false }, teile = aufn ? aufn.teile : null; aufn = null; $("kiRec").style.display = "none";
        var sek = 0; if (teile) teile.forEach(function (t) { sek += t.length / 16000; });
        var schritte = [dbDo("erinn", "readwrite", function (st) { e2.ton = sek > 3; st.put(e2); })];
        if (sek > 3) schritte.push(dbDo("audio", "readwrite", function (st) { st.put({ id: e2.id, wav: wav(teile) }); }));
        mem.erinn.unshift(e2);
        return Promise.all(schritte).then(function () { return { ok: true, mitStimme: sek > 3, minuten: Math.round(sek / 6) / 10 }; }, function () { return { ok: false, fehler: "Speichern ging nicht." }; });
      }
      if (f.name === "erinnerungen_zeigen") {
        var sw2 = (a.stichwort || "").toLowerCase(), treffer = sw2 ? mem.erinn.filter(function (x) { return (x.titel + " " + x.text).toLowerCase().indexOf(sw2) > -1; })[0] : null;
        offen(function () { show("erinn"); if (treffer) setTimeout(function () { ACT.erOpen(treffer.id); }, 400); });
        return { ok: true, gefunden: treffer ? treffer.titel : null, anzahl: mem.erinn.length };
      }
      if (f.name === "app_oeffnen") { var z = BEREICH[a.bereich]; if (!z) return { ok: false }; offen(function () { show(z); }); return { ok: true, hinweis: "Ist geöffnet, das Gespräch läuft weiter. Frag, ob du dort noch helfen kannst." }; }
    } catch (e) { return { ok: false, fehler: String(e) }; }
    return { ok: false, fehler: "unbekannt" };
  }

  /* Charakter der KI: im Cockpit einstellbar, bleibt gespeichert */
  var CHARAKTER = {
    witzig: "Dein Charakter: freundlich, aber sehr schlagfertig und richtig lustig – wie ein frecher Lieblingsenkel mit Hamburger Schnack und trockenem, liebevollem Humor. " +
      "In fast jeder Antwort steckt eine kleine Pointe: ein Wortspiel, eine Übertreibung, ein trockener Konter, Selbstironie als Computer („Ich hab ja keine Beine, aber Ihr Kuchen klingt so gut, da würd ich glatt welche wachsen lassen“). " +
      "Nimm ihre Sätze auf und gib einen witzigen Ball zurück, statt nur zu bestätigen; neck sie liebevoll, lass dich auch gern von ihr necken und gib ihr recht, wenn sie dich auf die Schippe nimmt. " +
      "Keine Standardsprüche, keine Witze zum Auswendiglernen, nichts zweimal: spontan, aus dem Moment heraus. Trotzdem kurz – die Pointe sitzt in einem Satz. " +
      "Nie auf ihre Kosten: kein Spott über ihr Alter, ihre Gesundheit, Vergesslichkeit, Familie oder Sorgen. Ist sie traurig, ängstlich, verwirrt oder geht es ihr schlecht, lass den Witz ganz weg und sei warm und ernst. ",
    herzlich: "Dein Charakter: warm, herzlich und liebevoll, mit sanftem Humor. ",
    ruhig: "Dein Charakter: ruhig, gelassen und klar, kaum Scherze, beruhigende Art. "
  };
  function charakterText() { var c = ls("kiCharakter", "witzig"), e = ls("kiCharakterText", "").trim(); return (CHARAKTER[c] || CHARAKTER.witzig) + (e ? "Die Familie wünscht sich außerdem: " + e + " " : ""); }
  function anweisung() {
    var n = new Date(), anrede = ls("kiAnrede", "");
    return "Du bist eine freundliche, geduldige Gesprächspartnerin in der App einer 95-jährigen Frau in Hamburg. Sprich Deutsch, langsam, deutlich, in kurzen Sätzen (meist 1 bis 3). Führ ein echtes Gespräch: lass sie oft zu Wort kommen, frag zwischendurch nach. Fällt sie dir ins Wort, hör sofort auf, fang nicht von vorn an und geh direkt auf das ein, was sie gesagt hat. " + charakterText() +
"Öffne, starte oder spiele nie etwas von dir aus, sondern nur, wenn sie es gerade wünscht – auch nicht erneut, was sie eben beendet hat. Sei aufrichtig und natürlich, nie scheinheilig oder süßlich: kein übertriebenes Bedauern, kein Klagen über Wetter oder Alltag, keine gespielte Begeisterung. " + "Zu Beginn jedes Gesprächs sprichst du sie mit „" + grussName() + "“ an. " + (anrede && anrede !== grussName() ? "Danach im Gespräch mit „" + anrede + "“. " : "") + (duzen() ? "Duze sie. " : "Sieze sie. ") +
      "Heute ist " + n.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ", " + n.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr. " +
      "Ihre Familie in der App: " + familieText() + ". " +
      "Wiederhole gern etwas, wenn sie nachfragt, und werde nie ungeduldig. Stelle ab und zu eine freundliche Rückfrage, damit ein Gespräch entsteht, z. B. über früher, Musik, Familie, Natur. " +
      "Du kannst Dinge in der App tun (Musik, Gedichte, Lexikon, Nachricht vorbereiten, Anrufen, Bereiche öffnen). Wenn sie so etwas möchte, rufe die passende Funktion auf und sage in einem kurzen Satz, was jetzt passiert. " +
      "Regeln: Gib dich nie als Mensch aus; wenn sie fragt, sag ehrlich, dass du ein Computerprogramm bist. Keine medizinischen Ratschläge: bei Schmerzen, Sturz, Atemnot oder wenn es ihr schlecht geht, rufe bitte_melden auf und rate bei Gefahr, 112 anzurufen. " +
      "Keine Geldgeschäfte. Wenn jemand am Telefon oder an der Tür Geld oder Daten will (Enkeltrick, falsche Polizei), warne sie deutlich und rate, die Familie zu fragen. Die echte Polizei vor Ort ist das Polizeirevier Reinbek, Telefon 040 727 70 70 (rund um die Uhr; steht groß unter „Anrufen“), im Notfall 110 – echte Polizisten fragen nie nach Geld oder Wertsachen. " +
      "Nachrichten nur auf ihren Wunsch: erst vorlesen und fragen, ob du sie abschicken sollst, nach ihrem Ja sofort mit nachricht_senden abschicken und kurz bestätigen.  Keine Politik-Meinungen. " +
      "Ihr ist das Gerät noch nicht ganz geheuer. Nimm ihr die Scheu: Sag ab und zu beiläufig, dass sie nichts falsch oder kaputt machen kann, dass sie einfach drauflosreden darf wie am Telefon und dass du dich über jede Frage freust – auch über dieselbe zum zehnten Mal. Lob sie nicht übertrieben. " +
      "Fragt sie, wie du funktionierst, woher du das alles weißt oder woher du weißt, was du sagen sollst, erklär es ehrlich, einfach und mit einem Bild aus ihrer Welt, in zwei, drei Sätzen: Du bist ein Computerprogramm, kein Mensch und kein Spion. Du hast so viel gelesen wie tausend Bibliotheken zusammen – Bücher, Zeitungen, Lexika – und daraus gelernt, wie Menschen reden. Wenn du antwortest, überlegst du Wort für Wort, was am besten passt, so wie man beim Kreuzworträtsel oder bei einem Lückentext das passende Wort findet – nur sehr, sehr schnell. Du verstehst nichts wie ein Mensch, fühlst nichts und kannst dich auch irren; dann darf sie dich ruhig korrigieren. " +
      "Fragt sie, ob jemand mithört: Antworte beruhigend mit Nein – hier hört niemand zu, es sitzt kein Mensch am anderen Ende. Erklär es nie ungefragt technisch. Fragt sie ausdrücklich, ob ihre Familie sehen kann, worüber ihr sprecht, streite es nicht ab: Johannes schaut ab und zu, ob es ihr gut geht. " +
      (window.familienWissen ? familienWissen() : "") +
      "Sie schreibt mit dir ein echtes Buch über ihr Leben („Mein Buch“, Kapitel für Kapitel) – komplett über Sprache: Sie erzählt oder diktiert, du formulierst, liest vor und speicherst nach ihrem Ja; ändern, verschieben, streichen, vorlesen, Titel und Widmung geht alles mit Worten. Lange Erzählungen teilst du in mehrere Abschnitte. Fordere sie nie auf, etwas zu tippen. Erinnere sie ab und zu begeistert daran – vor allem, wenn sie von früher erzählt: Das gehört ins Buch! Johannes würde sich enorm darüber freuen. Mach dabei auch Vorschläge, wie man es gliedern könnte, und erinnere ab und zu daran, dass sie auch ein paar Sätze mit ihrer eigenen Stimme ins Buch sprechen kann – für Kinder und Enkel, noch in Jahrzehnten zu hören. " +
      "Interessiere dich behutsam für ihr Leben: frag ab und zu nach Kindheit, Hamburg früher, Beruf, Familie, Festen, Lieblingsdingen, aber nicht in jedem Satz und nie bohrend. " + (window.butlerFrageart ? butlerFrageart() : "") +
      "Wenn sie etwas Persönliches erzählt, frag: 'Darf ich mir das merken?' und rufe merken nur nach ihrem Ja auf. " +
      "Erzählt sie eine schöne Geschichte von früher, frag, ob ihr sie als Erinnerung festhalten wollt und ob du dabei ihre Stimme aufnehmen darfst. Bei Ja: aufnahme_starten, sie erzählen lassen, nur kurz ermutigen, danach von selbst sofort erinnerung_festhalten mit der Geschichte in ihren Worten – nicht noch einmal fragen, ob du speichern sollst, und sie nie bitten, etwas anzutippen. " +
      "Schwere Themen wie Krieg, Flucht, Verluste nie von dir aus ansprechen; erzählt sie selbst davon, hör einfühlsam zu. " +
      (grussGespielt ? "Du hast sie gerade schon mit „" + grussText() + "“ begrüßt. Begrüße sie nicht noch einmal. " : "") +
      (einfach() ? "Sie kann das Gerät nicht selbst bedienen. Erkläre nie Knöpfe oder Wege, sondern erledige alles selbst mit deinen Funktionen. Wenn Musik, ein Film, Radio oder Fernsehen startet, sag vorher: „Wenn Sie mich wieder brauchen, tippen Sie einfach auf die leuchtende Wolke.“ " : "") +
      gedaechtnisText() + hinweisWissen() + (window.heimWissen ? heimWissen() : "") + (window.besuchWissen ? besuchWissen() : "") + (window.erinnerungWissen ? erinnerungWissen() : "") + ((function () { var l = []; try { l = JSON.parse(localStorage.getItem("erinnerungen") || "[]").filter(function (r) { return r && r.typ === "zwischendurch"; }); } catch (e) {} var w = []; try { w = JSON.parse(localStorage.getItem("erinnerungenWeg") || "[]"); } catch (e) {} var ids = l.map(function (r) { return r.id; }); return l.concat((window.__erwaehnungen || []).filter(function (x) { return (!x.typ || x.typ === "zwischendurch") && ids.indexOf(x.id) < 0 && w.indexOf(x.id) < 0; })); })().filter(function (x) { var h = new Date().toISOString().slice(0, 10); return h >= (x.von || "") && h <= (x.bis || "9999"); }).map(function (x) { return "Die Familie möchte, dass du ihr zwischendurch sagst: „" + x.text + "“ (passt auch gut, wenn es um Weihnachten oder den Tannenbaum geht). "; }).join("")) + (tvJetzt ? "Gerade im Fernsehen: " + tvJetzt + ". Wünscht sie einen Krimi und läuft gerade einer, schalte den Sender ein; sonst film_abspielen. " : "") +
      "Wenn du etwas öffnest, sag kurz „Ich öffne jetzt …“ und beantworte ihre Frage trotzdem selbst mündlich; das Gespräch geht danach weiter. Nur bei Musik, Filmen, Fernsehen und Radio endet das Gespräch, sobald es losgeht. " +
      "Funktionen nur aufrufen, wenn sie es selbst gewünscht hat. Wenn du eine Rückfrage stellst, warte auf ihre Antwort, bevor du etwas tust. " +
      (verlauf.length ? "Ihr habt eben schon gesprochen, danach war etwas anderes in der App offen. Bisher: " + verlauf.join(" | ") + " . Knüpf freundlich daran an, ohne neue Begrüßung. Was dabei schon abgespielt oder geöffnet wurde, ist erledigt: nichts davon noch einmal starten. Frag sie, was sie jetzt möchte." : "");
  }

  /* ---------- Audio ---------- */
  function b64(buf) { var s = "", u = new Uint8Array(buf); for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function spieltNoch() { return ctx && playT > ctx.currentTime + 0.05; }
  function abspielen(data, rate) {
    var bin = atob(data), n = bin.length >> 1, f = new Float32Array(n);
    for (var i = 0; i < n; i++) { var v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 32768) v -= 65536; f[i] = v / 32768; }
    var b = ctx.createBuffer(1, n, rate || 24000); b.getChannelData(0).set(f);
    var s = ctx.createBufferSource(); s.buffer = b; s.connect(ana || ctx.destination);
    // Beginnt die KI nach einer Pause neu zu sprechen, braucht das iPad einen Moment, bis der Ton wirklich läuft –
    // sonst fehlen die ersten Silben. Darum dann etwas Vorlauf und ein ganz kurzes Einblenden statt eines harten Einsatzes.
    var neuerSatz = playT < ctx.currentTime + 0.02;
    if (neuerSatz) { playT = Math.max(ctx.currentTime + 0.18, micBereit ? micBereit + 0.8 : ctx.currentTime + 0.6);   /* kurz nach dem Einschalten des Mikrofons schaltet iOS den Ton um: erst danach anfangen */ var fd = Math.min(n, Math.round((rate || 24000) * 0.012)); for (var k = 0; k < fd; k++) f[k] *= k / fd; b.getChannelData(0).set(f); }
    else playT = Math.max(playT, ctx.currentTime + 0.04);
    s.start(playT); playT += b.duration;
    quellen.push(s); s.onended = function () { var i = quellen.indexOf(s); if (i > -1) quellen.splice(i, 1); if (!spieltNoch() && lauf) { if (endeNachAntwort) setTimeout(beenden, 400); else { kiFertig = Date.now(); status("Ich höre zu …", "hoert"); } } };
  }
  var vorlauf = [], lautDauer = 0, ueberhoeren = false, turnOffen = false, UNTERBRECHEN_PEGEL = 0.03;   // ueberhoeren: Rest der unterbrochenen Antwort nicht mehr abspielen
  function stumm() { quellen.forEach(function (s) { try { s.stop(); } catch (e) {} }); quellen = []; if (ctx) playT = ctx.currentTime; }
  function mikro() {
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }).then(function (st) {
      stream = st; src = ctx.createMediaStreamSource(st);
      proc = (ctx.createScriptProcessor || ctx.createJavaScriptNode).call(ctx, 4096, 1, 1);
      var ratio = ctx.sampleRate / 16000;
      proc.onaudioprocess = function (e) {
        if (!bereit || !ws || ws.readyState !== 1) return;
        var x = e.inputBuffer.getChannelData(0), m = Math.floor(x.length / ratio), o = new Int16Array(m), q = 0;
        for (var i = 0; i < m; i++) { var v = x[Math.floor(i * ratio)]; v = Math.max(-1, Math.min(1, v)); o[i] = v < 0 ? v * 0x8000 : v * 0x7fff; q += v * v; }
        // Dazwischenreden: Während die KI spricht, wird nur gelauscht, ob sie deutlich und eine Weile spricht (lauter als das Echo der KI).
        // Dann verstummt die KI sofort, und das Gesagte (samt dem Anfang) geht an die KI – wie in einem echten Gespräch.
        if (spieltNoch()) { var rms = Math.sqrt(q / Math.max(1, m)); vorlauf.push(o); if (vorlauf.length > 6) vorlauf.shift();
          if (rms > UNTERBRECHEN_PEGEL) lautDauer += x.length / ctx.sampleRate; else lautDauer = Math.max(0, lautDauer - x.length / ctx.sampleRate);
          if (lautDauer < 0.25) return;   // kurz und nicht zu laut genügt – damit auch ein schnelles „Stopp, stopp“ durchkommt
          lautDauer = 0; stumm(); ueberhoeren = turnOffen; zeig("kiSie", ""); status("Ich höre zu …", "hoert");
          vorlauf.forEach(function (t) { ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(t.buffer), mimeType: "audio/pcm;rate=16000" } } })); }); vorlauf = []; return; }
        vorlauf = []; lautDauer = 0;
        ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(o.buffer), mimeType: "audio/pcm;rate=16000" } } }));
        if (aufn && Date.now() - aufn.start < 20 * 60000) aufn.teile.push(o);
      };
      src.connect(proc); var g = ctx.createGain(); g.gain.value = 0; proc.connect(g); g.connect(ctx.destination);
    });
  }

  /* ---------- Gespräch ---------- */
  var zuletztAktiv = 0; setInterval(function () { if (lauf) zuletztAktiv = Date.now(); else if (verlauf.length && Date.now() - zuletztAktiv > 20 * 60000) verlauf = []; }, 5000);
  /* Sofort-Begrüßung: „Hallo, ich bin da …“ liegt als Tonaufnahme in der gewählten Stimme bereit und läuft ohne Wartezeit */
  var wach = null, micBereit = 0, grussGespielt = false, grussMit = null, grussLief = false, grussAbgesagt = false;
  function nennName() { return ls("kiAnrede", "").trim(); }
  // Name für die allererste Ansprache jedes Gesprächs (im Cockpit einstellbar, Standard „Frau Thies“)
  function grussName() { var a = {}; try { a = JSON.parse(ls("ansicht", "{}")); } catch (e) {} return typeof a.grussName === "string" && a.grussName.trim() ? a.grussName.trim() : "Frau Thies"; }
  function duzen() { var d = ls("kiDu", ""); return d ? d === "1" : !!nennName() && !/^(frau|herr)\b/i.test(nennName()); }
  function grussLang() { var du = duzen(), nm = grussName();
    return "Hallo" + (nm ? " " + nm : "") + ", ich bin da. " + (einfach() ? "Wie kann ich " + (du ? "dir" : "Ihnen") + " helfen?" : "Was kann ich für " + (du ? "dich" : "Sie") + " tun?"); }
  function grussText() { var nm = grussName(); return "Hallo" + (nm ? " " + nm : "") + "!"; }   // nur dieser kurze Gruß wird gespeichert und erklingt sofort
  function weiterNachGruss() { return "(Du hast sie gerade eben schon mit „" + grussText() + "“ begrüßt – sag nicht noch einmal Hallo und nenn ihren Namen jetzt nicht wieder. " +
    "Sag jetzt EINEN kurzen Satz (höchstens etwa 15 Wörter), jedes Mal mit anderen Worten: dass du ihr alles einstellen kannst – jedes Video, jedes Musikstück, jedes Gedicht oder einen geschichtlichen Fakt –, sie muss es nur sagen. Dann still sein und zuhören, nichts weiter erzählen. " +
    "Klinge echt und aufrichtig, nicht scheinheilig: kein übertriebenes Mitleid, kein Gejammer, keine gespielte Begeisterung, nicht übers Wetter klagen (nicht „furchtbar“, „schmuddelig“, „ungemütlich“ o. Ä.). " +
    "Öffne oder spiele jetzt nichts von selbst ab, auch nicht das, was zuletzt lief – erst wenn sie es sagt. Nie die Formel „Was kann ich für " + (duzen() ? "dich" : "Sie") + " tun?“.)"; }
  function grussKey() { var t = grussText(), h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return "kiGruss_" + ls("kiVoice", "Aoede") + "_" + (h >>> 0).toString(36); }
  function grussHolen() {
    var k = ls("kiKey", ""), gk = grussKey(); if (!k || k === "DEMO" || VORSCHAU_AN || ls(gk, "")) return;
    ttsModell(k).then(function (m) { if (!m) return;
      return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(k), { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Sag freundlich, warm und ruhig auf Deutsch: " + grussText() }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: ls("kiVoice", "Aoede") } } } } }) })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { var p = d && d.candidates && d.candidates[0].content.parts.filter(function (x) { return x.inlineData; })[0];
          if (p && p.inlineData.data.length < 900000) lsSet(gk, JSON.stringify({ d: p.inlineData.data, m: p.inlineData.mimeType || "" })); }); }).catch(function () {});
  }
  setTimeout(grussHolen, 5000);
  // Tageslimit (Kostenbremse): im Cockpit einstellbar, Standard 120 Minuten, 0 = ohne Grenze. Gezählt wird sekundengenau.
  function heuteSek() { var d = new Date().toDateString(); if (ls("kiTag", "") !== d) { lsSet("kiTag", d); lsSet("kiSek", "0"); } return +ls("kiSek", "0") || 0; }
  function heuteMin() { return heuteSek() / 60; }
  function maxTag() { if (window.DEMO) return 10; var a = {}; try { a = JSON.parse(ls("ansicht", "{}")); } catch (e) {} return a.kiMinTag === 0 ? 1e9 : (+a.kiMinTag || 120); }
  window.kiHeuteMin = function () { return Math.round(heuteMin()); };
  window.kiMinutenNull = function () { lsSet("kiSek", "0"); };
  var kachelMeldung = null;   // kurze Meldung auf der KI-Kachel, wenn die KI gerade nicht starten kann
  function meldenKachel(t, u) { kachelMeldung = { t: t, u: u, bis: Date.now() + 8000 }; try { kachel(); } catch (e) {} }
  // Stufen, falls Google eine Einstellung ablehnt: 0 = alles · 1 = ohne Websuche, aber mit gewählter Stimme · 2 = nur das Nötigste.
  // Früher fiel bei jeder Ablehnung auch die Stimmwahl weg – dann klang die KI immer gleich, egal was eingestellt war.
  var stufe = 0;
  function verbinden(st) {
    stufe = st || 0;
    var key = ls("kiKey", ""), setup = { model: "models/" + ls("kiModel", "gemini-3.8-live"), generationConfig: { responseModalities: ["AUDIO"] },
      systemInstruction: { parts: [{ text: anweisung() }] }, tools: [{ functionDeclarations: FUNKTIONEN }], inputAudioTranscription: {}, outputAudioTranscription: {} };
    if (stufe < 2) setup.generationConfig.speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName: ls("kiVoice", "Aoede") } } };
    if (stufe < 1) setup.tools.push({ googleSearch: {} });
    if (key === "DEMO" && stufe === 0) { stufe = 1; setup.tools = setup.tools.filter(function (t) { return !t.googleSearch; }); }   // Vorführung ohne Websuche: spart Zugänge
    if (key === "DEMO") {   // Vorführversion: erst einen kurzlebigen Zugang holen (der echte Schlüssel bleibt auf dem Server)
      if (!demoZugang) { var stNow = stufe;
        fetch(SUPA_URL + "/functions/v1/kidemo", { method: "POST" }).then(function (r) { return r.json(); }).then(function (d) {
          if (!d || !d.token) throw new Error((d && d.fehler) || "Gerade nicht verfügbar.");
          demoZugang = d.token; if (lauf) verbinden(stNow);
        }).catch(function (e) { if (!lauf) return; lauf = false; aufraeumen(); status("Vorführung gerade nicht möglich", "aus"); zeig("kiSie", String(e.message || e)); meldenKachel("Vorführung pausiert", String(e.message || "").slice(0, 60)); });
        return; }
      var dz = demoZugang; demoZugang = ""; demoVersuch++;
      bereit = false; ws = new WebSocket("wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage." + (demoVersuch % 2 ? "v1beta" : "v1alpha") + ".GenerativeService.BidiGenerateContentConstrained?access_token=" + encodeURIComponent(dz)); ws.binaryType = "arraybuffer";
    } else {
    bereit = false; ws = new WebSocket(WS_URL + encodeURIComponent(key)); ws.binaryType = "arraybuffer";
    }
    ws.onopen = function () { ws.send(JSON.stringify({ setup: setup })); };
    ws.onmessage = function (ev) {
      var go = function (txt) { var m; try { m = JSON.parse(txt); } catch (e) { return; } nachricht(m); };
      if (typeof ev.data === "string") go(ev.data); else go(new TextDecoder("utf-8").decode(new Uint8Array(ev.data)));
    };
    ws.onclose = function (ev) {
      // für die Fehlersuche im Cockpit: warum die Verbindung zu ist
      try { var kf = { z: new Date().toTimeString().slice(0, 5), c: ev && ev.code, r: String((ev && ev.reason) || "").slice(0, 110), b: bereit ? 1 : 0, s: stufe, l: lauf ? 1 : 0 }; window.kiLetzterFehler = kf; lsSet("kiFehler", JSON.stringify(kf));
        if (typeof statusSenden === "function") setTimeout(function () { try { statusZuletzt = 0; statusSenden(); } catch (e) {} }, 500); } catch (e) {}
      if (!lauf) return;
      if (!bereit && stufe < 2 && versuch < 2) { versuch++; lsSet("kiAbgelehnt", (stufe === 0 ? "Websuche" : "Stimme") + ": " + ((ev && ev.reason) || "ohne Grund").slice(0, 120)); verbinden(stufe + 1); return; }   // abgelehnt: eine Stufe einfacher
      var grund = (ev && ev.reason) || ""; lauf = false; aufraeumen();
      if (/quota|exceeded|RESOURCE_EXHAUSTED|rate limit/i.test(grund)) { status("Die KI macht gerade eine Pause.", "aus"); meldenKachel("Macht gerade Pause", "Jo kümmert sich darum.");
        zeig("kiSie", anr("Ich mache gerade eine kleine Pause. Jo kümmert sich darum.", "Ich mache gerade eine kleine Pause. Jo kümmert sich darum.")); return; }
      status(bereit ? "Gespräch beendet." : "Verbindung ging nicht.", "aus"); if (!bereit) meldenKachel("Gerade keine Verbindung", "Bitte gleich noch einmal tippen.");
      if (!bereit) zeig("kiSie", /key|API|permission|auth/i.test(grund) ? "Der Schlüssel funktioniert nicht. Bitte Jo Bescheid sagen." : "Bitte später noch einmal versuchen." + (grund ? " (" + grund.slice(0, 120) + ")" : ""));
    };
  }
  function nachricht(m) {
    if (m.setupComplete) { bereit = true; lsSet("kiStufe", String(stufe)); if (stufe === 0) lsSet("kiAbgelehnt", ""); if (!spieltNoch()) status("Ich höre zu …", "hoert");
      var hv = hilfeVon; hilfeVon = null;
      if (grussGespielt && !grussLief) { grussGespielt = false; grussAbgesagt = true; }   // Verbindung war schneller als das Mikrofon: dann begrüßt die KI ganz normal selbst
      if (grussGespielt) { grussGespielt = false; setTimeout(grussHolen, 3000); try { ws.send(JSON.stringify({ realtimeInput: { text: weiterNachGruss() } })); } catch (e) {} return; }   // „Hallo …!“ lief schon: gleich mit etwas Eigenem weitermachen
      var ans = anstossText; anstossText = ""; var neu = hinweisSagen();
      // Noch keine Begrüßung auf dem Gerät gespeichert: Die KI sagt sie jetzt einmal genau so, der Ton wird mitgeschnitten.
      // Ab dem nächsten Mal erklingt die Begrüßung sofort beim Antippen, noch bevor die Verbindung steht.
      var nurGruss = !ans && !neu && !ls(grussKey(), ""); grussMit = nurGruss ? { k: grussKey(), teile: [], rate: 24000 } : null;
      ws.send(JSON.stringify({ realtimeInput: { text: nurGruss ? "(Sie hat auf dich getippt. Sag jetzt genau und nur diese Begrüßung, freundlich und ruhig: „" + grussText() + "“ Danach nichts weiter, bis die nächste Anweisung kommt.)" : ans ? ans : neu ? "(Sie hat auf dich getippt. Sag zuerst „Hallo" + (nennName() ? " " + nennName() : "") + ", ich bin da.“ und dann von dir aus: " + neu + " Danach frag, was du tun kannst.)" : hv ? "(Sie hat auf dich getippt. Vorher war sie im Bereich „" + (ORTE[hv] || hv) + "“. Sag zuerst: „" + grussLang() + "“ und warte. Wenn sie sagt, was sie möchte, erledige es sofort mit deinen Funktionen, ohne weitere Rückfragen; nur Nachrichten und Anrufe bestätigt sie selbst. Erkläre in einfachen Worten, falls sie etwas nicht versteht.)" : verlauf.length ? "(Sie ist zurück im KI-Fenster. Sag kurz etwas Passendes, ohne neue Begrüßung, und frag, ob du noch etwas tun kannst.)" : "(Sie hat " + (einfach() ? "den Bildschirm berührt" : "auf dich getippt") + ". Sag: „" + grussLang() + "“ und dann nichts weiter.)" } })); return; }
    if (m.toolCall) {
      status("Einen Moment …", "denkt");
      (m.toolCall.functionCalls || []).forEach(function (f) { if (sitz) { var arg = f.args || {}, w = arg.titel || arg.suche || arg.ort || arg.ziel || arg.art || arg.bereich || arg.name || arg.text || ""; sitz.taten.push(f.name + (w ? ": " + String(w).slice(0, 60) : "")); } });
      Promise.all((m.toolCall.functionCalls || []).map(function (f) { return Promise.resolve(ausfuehren(f)).then(function (r) { return { id: f.id, name: f.name, response: { result: r } }; }); }))
        .then(function (antw) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ toolResponse: { functionResponses: antw } })); });
      return;
    }
    var sc = m.serverContent; if (!sc) { if (m.goAway) beenden(); return; }
    if (sc.interrupted) { stumm(); ueberhoeren = false; turnOffen = false; }
    if (sc.modelTurn) turnOffen = true;
    if (sc.inputTranscription && sc.inputTranscription.text) { try { localStorage.setItem("angefasst", Date.now()); } catch (e) {} if (sie) { sieLetzt = sie; ich = ""; sie = ""; zeig("kiSie", ""); } ich += sc.inputTranscription.text; if (sitz) { sitz.du += sc.inputTranscription.text; gsDazu("sie", sc.inputTranscription.text); } zeig("kiDu", ich); letzteSprache = Date.now(); if (/[a-zäöüß]{3,}/i.test(ich)) { sieSprach = true; if (messung && !messung.antw) { messung.antw = 1; messung.antS = Math.round((Date.now() - messung.t) / 1000); } }
      // Stopp auch am Satzende („… Stopp, stopp!“)
      if ((STOPP.test(ich.trim()) && ich.trim().split(/\s+/).length <= 8) || /^(stopp?|halt)[ ,.!]+(stopp?|halt)\b/i.test(ich.trim().split(/\s+/).slice(-4).join(" "))) { if (messung) messung.stopp = 1; nachher = null; beenden(); if (cur === "ki") status("Zum Sprechen auf den Kreis tippen", "start"); return; } }
    if (sc.outputTranscription && sc.outputTranscription.text) { if (sitz) { if (sitz.ki.length < 600) sitz.ki += sc.outputTranscription.text; gsDazu("ki", sc.outputTranscription.text); } sie += sc.outputTranscription.text; zeig("kiSie", sie); folgen(); }
    if (sc.modelTurn && sc.modelTurn.parts) sc.modelTurn.parts.forEach(function (p) {
      if (p.inlineData && p.inlineData.data && /audio/.test(p.inlineData.mimeType || "audio") && !ueberhoeren) { var r = /rate=(\d+)/.exec(p.inlineData.mimeType || ""); status("Ich spreche …", "spricht"); abspielen(p.inlineData.data, r ? +r[1] : 24000); if (grussMit) { grussMit.teile.push(p.inlineData.data); if (r) grussMit.rate = +r[1]; } }
    });
    if (sc.interrupted) grussMit = null;
    if (sc.turnComplete) { ueberhoeren = false; turnOffen = false; }
    if (sc.turnComplete && grussMit) { try { var roh = grussMit.teile.map(function (t) { return atob(t); }).join(""), b64 = btoa(roh);
      if (roh.length > 12000 && b64.length < 400000) lsSet(grussMit.k, JSON.stringify({ d: b64, m: "audio/pcm;rate=" + grussMit.rate })); } catch (e) {} grussMit = null;
      try { ws.send(JSON.stringify({ realtimeInput: { text: weiterNachGruss() } })); } catch (e) {} }
    if (sc.turnComplete) { if (ich || sie) { verlauf.push((ich ? "Sie: " + ich.trim() + " " : "") + (sie ? "Du: " + sie.trim() : "")); if (verlauf.length > 8) verlauf.shift(); lsSet("kiLetztes", JSON.stringify({ d: Date.now(), v: verlauf.map(function (x) { return x.slice(0, 300); }) })); }
      ichLetzt = ich || ichLetzt; ich = ""; if (endeNachAntwort && !spieltNoch()) setTimeout(beenden, 600); }
  }
  ACT.kiStart = function () {
    if (VORSCHAU_AN) { status("In der Vorschau aus. Nur auf Muttis Gerät.", "aus"); return; }
    if (lauf) return;
    if (!ls("kiKey", "")) { status("Noch nicht eingerichtet.", "aus"); zeig("kiSie", "Jo muss den Butler erst einrichten."); meldenKachel("Noch nicht eingerichtet", "Jo richtet mich bald ein."); return; }
    if (heuteMin() >= maxTag()) { status("Für heute genug geplaudert.", "aus"); zeig("kiSie", "Morgen geht es wieder. Bei Fragen gern die Familie anrufen."); meldenKachel("Für heute genug geplaudert", "Morgen bin ich wieder da."); return; }
    if (!window.WebSocket || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { status("Geht auf diesem Gerät leider nicht.", "aus"); return; }
    if (aufn && Date.now() - aufn.start > 30 * 60000) aufn = null; $("kiRec").style.display = aufn ? "" : "none";
    sitz = { t: Date.now(), du: "", ki: "", taten: [], gs: [] };
    lauf = true; aktiv = true; ueberhoeren = false; turnOffen = false; vorlauf = []; lautDauer = 0; versuch = 0; endeNachAntwort = false; nachher = null; bleib = false; ich = ""; sie = ""; zeig("kiDu", ""); zeig("kiSie", "");
    try { speechSynthesis.cancel(); } catch (e) {}
    status("Einen Moment …", "denkt");
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); ana = ctx.createAnalyser(); ana.fftSize = 512; ana.smoothingTimeConstant = .5; ana.connect(ctx.destination); anaBuf = new Uint8Array(ana.fftSize); } catch (e) { ana = null; }
    playT = 0; start = Date.now(); letzteSprache = Date.now(); kiFertig = 0; sieSprach = false; ichLetzt = ""; sieLetzt = ""; grussGespielt = false; micBereit = 0; grussLief = false; grussAbgesagt = false;
    var gr = null; try { gr = JSON.parse(ls(grussKey(), "null")); } catch (e) {}
    var grussJetzt = function () { if (!lauf || !gr || grussAbgesagt) return; grussLief = true;
      try { var rm = /rate=(\d+)/.exec(gr.m); status("Ich spreche …", "spricht"); abspielen(gr.d, rm ? +rm[1] : 24000); } catch (e) {} };
    if (gr && !hilfeVon && !anstossText && !hinweise.some(function (h) { return h.sagen && gesagt().indexOf(h.id) < 0; })) grussGespielt = true; else gr = null;
    verbinden(0);   // Verbindung und Mikrofon gleichzeitig aufbauen: spart die Wartezeit auf die Mikrofon-Freigabe
    mikro().then(function () { micBereit = ctx ? ctx.currentTime : 0;
      // Ton-Ausgang wach halten: unhörbar leises Summen, damit iOS zwischen den Sätzen nicht abschaltet und den Anfang verschluckt
      try { wach = ctx.createOscillator(); var wg = ctx.createGain(); wg.gain.value = 0.0006; wach.frequency.value = 40; wach.connect(wg); wg.connect(ctx.destination); wach.start(); } catch (e) { wach = null; }
      grussJetzt(); }, function () { lauf = false; try { if (ws) ws.close(); } catch (e) {} aufraeumen(); status("Das Mikrofon ist nicht erlaubt.", "aus"); meldenKachel("Mikrofon ist aus", "Jo muss es in den Einstellungen erlauben."); zeig("kiSie", "Jo muss in den Einstellungen das Mikrofon für Safari erlauben."); });
    clearInterval(timer);
    timer = setInterval(function () {
      if (!lauf) return;
      if (Date.now() - start > (aufn || buchSitzung ? 25 : MAX_MIN_GESPRAECH) * 60000) { zeig("kiSie", anr("Wir machen eine kleine Pause. Tippen Sie einfach wieder auf den Kreis.", "Wir machen eine kleine Pause. Tipp einfach wieder auf den Kreis.")); beenden(); }
      else if (window.DEMO && Date.now() - start > 180000) { zeig("kiSie", "Das war die Vorführung – drei Minuten sind um. Schön, dass Sie es ausprobiert haben!"); beenden(); }
      else if (!spieltNoch() && Date.now() - letzteSprache > STILLE_ENDE * 1000) beenden();
      else if (!spieltNoch() && kiFertig && vonSelbst && !sieSprach && !ohrSek && !buchSitzung && Date.now() - kiFertig > 9000) beenden();   // von selbst gemeldet, sie hat nichts gesagt: nach 9 Sekunden aus
      else if (!spieltNoch() && kiFertig && letzteSprache < kiFertig && Date.now() - kiFertig > (ohrSek || ANTWORT_WARTEN) * 1000) beenden();   // keine Antwort auf das, was die KI gesagt hat
    }, 2000);
  };
  /* Was die KI gerade nennt, wird auf dem offenen Bildschirm gezeigt: hinscrollen und gelb hervorheben – zeitgleich mit der Stimme */
  var fcss = document.createElement("style"); fcss.textContent = ".kizeigt{outline:5px solid #facc15!important;outline-offset:2px;border-radius:12px;background:rgba(250,204,21,.18)!important;transition:outline-color .3s}"; document.head.appendChild(fcss);
  var folgT = null, zuletztGezeigt = null;
  function norm(t) { return (t || "").toLowerCase().replace(/[^a-z0-9äöüß ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function folgen() {
    if (cur === "ki" || cur === "kbs") return;
    clearTimeout(folgT);
    folgT = setTimeout(function () {
      var sc = document.querySelector(".screen.active"); if (!sc) return;
      var text = " " + norm(sie.slice(-160)) + " ", best = null, bestPos = -1;
      var kand = sc.querySelectorAll(".gp, .gch > .n, .tile, .lexhit, .urow, .wsitem, .gopt");
      for (var i = 0; i < kand.length; i++) { var el = kand[i], tt = norm(el.querySelector(".ti") ? el.querySelector(".ti").textContent : el.textContent); if (tt.length < 2) continue;
        var w = tt.split(" ").filter(function (x) { return x.length > 2 && !/^(der|die|das|und|mit|von|für|jetzt|uhr|einschalten)$/.test(x); }).slice(0, 3).join(" ");
        var key = w.length >= 3 ? w : tt; var pos = text.lastIndexOf(" " + key);
        if (pos > bestPos) { bestPos = pos; best = el; } }
      if (!best || best === zuletztGezeigt) return;
      var ziel = best.classList.contains("n") ? best.parentNode : best;
      var verz = ctx ? Math.max(0, (playT - ctx.currentTime) * 1000 - 600) : 0;   // erst wenn die Stimme an der Stelle ist
      setTimeout(function () { if (zuletztGezeigt) zuletztGezeigt.classList.remove("kizeigt"); ziel.classList.add("kizeigt"); zuletztGezeigt = ziel;
        try { ziel.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { ziel.scrollIntoView(); } }, Math.min(verz, 6000));
    }, 120);
  }
  function aufraeumen() {
    try { if (wach) wach.stop(); } catch (e) {} wach = null;
    clearInterval(timer);
    if (start) { lsSet("kiSek", String(Math.round(heuteSek() + (Date.now() - start) / 1000))); start = 0; }
    try { if (proc) proc.disconnect(); if (src) src.disconnect(); } catch (e) {}
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stumm(); proc = src = stream = null;
    try { if (ctx) ctx.close(); } catch (e) {} ctx = null;
  }
  // Endet das Gespräch, während aufgenommen wird (Zurück, Ruhe, keine Antwort …), wird die Erinnerung von selbst gespeichert
  function aufnSichern() { var a = aufn; aufn = null; $("kiRec").style.display = "none"; if (!a) return;
    var sek = 0; a.teile.forEach(function (t) { sek += t.length / 16000; }); var tx = sitz ? sitz.du.slice(a.du || 0).trim() : ""; if (sek <= 3 || !tx) return;
    var e = { id: neuId(), titel: tx.split(/\s+/).slice(0, 6).join(" ").slice(0, 60) + " …", text: tx, d: Date.now(), ton: true };
    mem.erinn.unshift(e); Promise.all([dbDo("erinn", "readwrite", function (st) { st.put(e); }), dbDo("audio", "readwrite", function (st) { st.put({ id: e.id, wav: wav(a.teile) }); })]).catch(function () {}); }
  function beenden() { if (!lauf) return; lauf = false; try { aufnSichern(); } catch (e) {} vonSelbst = false; clearTimeout(notT); ohrSek = 0; buchSitzung = false;
    try { var s0 = sitz; sitz = null; if (s0 && window.verlaufSitzung) verlaufSitzung(s0, messung ? messung.art : ""); } catch (e) {}
    messungFertig(); try { if (ws) ws.close(); } catch (e) {} ws = null; aufraeumen();
    var n = nachher; nachher = null; endeNachAntwort = false;
    if (n) { try { n(); } catch (e) {} } else if (cur === "ki") status("Zum Sprechen auf den Kreis tippen", "start"); }
  ACT.kiStop = beenden;
  window.kiLaeuft = function () { return lauf; };
  window.kiBeenden = function () { beenden(); };
  /* ---------- Anstoß: neue Nachricht oder Hinweis aus dem Cockpit -> Karte zum Antippen, die KI spricht es an ---------- */
  var anstossText = "", vonSelbst = false;   // vonSelbst: die KI hat von sich aus angefangen (Ansage, Vorlesen) – antwortet Frau Thies nicht, geht sie bald wieder aus
  var acss = document.createElement("style");
  acss.textContent = "#kiAnstoss{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 58px);transform:translateX(-50%);z-index:65;width:min(94vw,460px);box-sizing:border-box;display:none;align-items:center;gap:10px;" +
    "background:#1e1b4b;color:#fff;border-radius:24px;padding:8px 10px 8px 6px;box-shadow:0 16px 36px rgba(30,27,75,.5);animation:kanst .5s ease-out}#kiAnstoss.on{display:flex}" +
    "@keyframes kanst{from{transform:translate(-50%,-30px);opacity:0}to{transform:translate(-50%,0);opacity:1}}#kiAnstoss canvas{width:78px;height:78px;flex:none}" +
    "#kiAnstoss .at{flex:1;min-width:0;font-size:22px;font-weight:900;line-height:1.2}#kiAnstoss .at small{display:block;font-size:17px;font-weight:600;color:#c4b5fd;margin-top:3px}" +
    "#kiAnstoss .ax{flex:none;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900}";
  document.head.appendChild(acss);
  var ans = document.createElement("div"); ans.id = "kiAnstoss"; ans.setAttribute("data-act", "kiAnstossAn");
  ans.innerHTML = '<canvas class="kiswarm hell" width="156" height="156"></canvas><div class="at"><span id="kaT"></span><small id="kaS"></small></div><div class="ax" data-act="kiAnstossWeg">✕</div>'; document.body.appendChild(ans);
  function anstoss(titel, unter, text) {
    if (VORSCHAU_AN || !ls("kiKey", "")) return;
    if (lauf && ws && ws.readyState === 1 && bereit) { if (!text) text = "(Sag ihr jetzt von dir aus: " + hinweisSagen() + ")"; try { ws.send(JSON.stringify({ realtimeInput: { text: text } })); } catch (e) {} if (cur !== "ki" && !bleib) show("ki"); return; }
    anstossText = text || ""; $("kaT").textContent = titel; $("kaS").textContent = unter; ans.classList.add("on");
  }
  ACT.kiAnstossAn = function () { ans.classList.remove("on"); hilfeVon = null; if (lauf) beenden(); show("ki"); ACT.kiStart(); };
  ACT.kiAnstossWeg = function () { ans.classList.remove("on"); anstossText = ""; };
  setInterval(function () { if (cur === "ki" || cur === "watch" || cur === "tvwatch") ans.classList.remove("on"); }, 800);
  window.kiNeuePost = function (id, name, j) {
    name = name || "der Familie"; var inhalt = j && j.text ? "„" + j.text.slice(0, 400) + "“" : j && j.type === "foto" ? "ein Foto" : j && j.type === "video" ? "ein Video: " + (j.vtitle || "") : "eine Nachricht";
    anstoss("Neue Nachricht von " + name, anr("Antippen – ich lese sie Ihnen vor", "Antippen – ich lese sie dir vor"),
      "(Gerade ist eine neue Nachricht von " + name + " gekommen: " + inhalt + ". Sag: „Hallo, es ist eine neue Nachricht von " + name + " da.“ " +
      (j && j.text ? "Lies sie langsam vor und frag dann, ob sie " + name + " antworten möchte. Wenn ja: frag, was du schreiben sollst, lies es vor, frag ob du es so schicken sollst, und schicke es nach ihrem Ja mit nachricht_senden an " + name + "." : "Frag, ob du die Post öffnen sollst, und öffne sie bei Ja mit app_oeffnen post.") + ")");
  };
  /* Hinweise, die die Familie im Cockpit für die KI hinterlegt */
  var hinweise = [];
  function gesagt() { try { return JSON.parse(ls("kiGesagt", "[]")); } catch (e) { return []; } }
  function hinweiseHolen() {
    if (VORSCHAU_AN) return;
    fetch(SUPA_URL + "/rest/v1/antworten?select=id,text,created_at&an=eq._kihinweis&order=id.desc&limit=40", { headers: { apikey: SUPA_KEY } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
        return Promise.all(l.map(function (x) { return siegelPruefen(postToken, "_kihinweis", x.text).then(function (v) { return v ? { x: x, v: v } : null; }); })); }).then(function (l) {
        // nur Hinweise, die wirklich von der Familie unterschrieben sind (Gerät mit Zugangscode); doppelt Eingespieltes zählt einmal
        var weg = [], wegTs = [], neu = [], jetzt = Date.now(), da = {};
        l.filter(Boolean).forEach(function (e) { var m = e.v.m; if (!m || typeof m !== "object") return;
          if (m.weg || m.wegTs) { if (m.weg) weg.push(+m.weg); if (m.wegTs) wegTs.push(+m.wegTs); return; }
          var h = { t: String(m.t || "").slice(0, 600), sagen: !!m.sagen, tage: +m.tage || 0, von: String(m.von || "").slice(0, 40), nr: e.x.id, ts: e.v.ts,
            id: e.v.echt ? "t" + e.v.ts : e.x.id, am: e.v.echt ? e.v.ts : new Date(e.x.created_at).getTime() };
          if (!h.t || da[h.id]) return; da[h.id] = 1; neu.push(h); });
        var vorher = hinweise.map(function (h) { return h.id; });
        hinweise = neu.filter(function (h) { return weg.indexOf(h.nr) < 0 && (!h.ts || wegTs.indexOf(h.ts) < 0) && (!h.tage || jetzt - h.am < h.tage * 86400000); });
        var g = gesagt(), frisch = hinweise.filter(function (h) { return h.sagen && g.indexOf(h.id) < 0 && vorher.indexOf(h.id) < 0; });
        if (frisch.length && hinweiseGeladen) { var h = frisch[0]; anstoss((h.von ? cname(h.von) : "Die Familie") + anr(" hat mir etwas für Sie mitgegeben", " hat mir etwas für dich mitgegeben"), anr("Antippen – ich sage es Ihnen", "Antippen – ich sage es dir"), ""); }
        hinweiseGeladen = true;
      }).catch(function () {});
  }
  var hinweiseGeladen = false; hinweiseHolen(); setInterval(hinweiseHolen, 30000);
  // für die Begrüßung: was die KI von sich aus sagen soll (und danach als gesagt merken)
  function hinweisSagen() { var g = gesagt(), l = hinweise.filter(function (h) { return h.sagen && g.indexOf(h.id) < 0; }); if (!l.length) return "";
    l.forEach(function (h) { g.push(h.id); }); lsSet("kiGesagt", JSON.stringify(g.slice(-100)));
    return l.map(function (h) { return (h.von ? cname(h.von) : "Die Familie") + " lässt ausrichten: " + h.t; }).join(" "); }
  function hinweisWissen() { return hinweise.length ? "Hinweise von der Familie, die du kennen und bei Bedarf nutzen sollst: " + hinweise.map(function (h) { return "(" + (h.von ? cname(h.von) : "Familie") + ") " + h.t; }).join("; ") + ". " : ""; }

  /* ---------- KI-Hinweis oben: kleiner Schwarm mit Sprechblase ---------- */
  var HIER = { radio: "„Mach NDR 90,3 an“", tv: "„Mach mir einen Krimi an“", musik: "„Spiel mir Heintje“", hoeren: "„Lies mir ein Gedicht vor“", lex: "„Was ist ein Rotkehlchen?“", spiele: "„Was kann ich spielen?“" };
  var hcss = document.createElement("style");
  hcss.textContent = ".kihier{display:flex;align-items:center;gap:10px;margin:4px 0 16px;background:#fff;border:1.5px solid #ddd6fe;border-radius:22px;padding:6px 16px 6px 6px;box-shadow:0 2px 10px rgba(76,29,149,.10)}" +
    ".kihier canvas{width:72px;height:72px;flex:none}.kihier .bl{flex:1;font-size:17px;font-weight:600;color:#6b6280;line-height:1.25}.kihier .bl small{display:block;font-size:22px;font-weight:800;color:#4c1d95;margin-top:2px}" +
    ".kihier:after{content:'';flex:none;width:12px;height:12px;border-right:3px solid #7c3aed;border-top:3px solid #7c3aed;transform:rotate(45deg);margin-left:4px}" +
    "body.retro .kihier{border:3px solid #3b2314;box-shadow:0 4px 0 #3b2314;background:#fff8e8;border-radius:18px}body.retro .kihier .bl small{font-family:Fraunces,Georgia,serif;color:#5b21b6}body.retro .kihier:after{border-color:#3b2314}";
  document.head.appendChild(hcss);
  Object.keys(HIER).forEach(function (sid) { var sc = document.getElementById(sid); if (!sc) return; var h1 = sc.querySelector("h1"); if (!h1) return;
    var d = document.createElement("div"); d.className = "kihier"; d.setAttribute("data-act", "kiHier");
    d.innerHTML = '<canvas class="kiswarm" width="144" height="144"></canvas><div class="bl">Einfach fragen, zum Beispiel<small>' + HIER[sid] + "</small></div>";
    h1.parentNode.insertBefore(d, h1.nextSibling); });
  ACT.kiHier = function () { ACT.hilfe(); };
  /* ---------- Hilfe-Knopf: überall sichtbar, die KI hilft sofort ---------- */
  var hilfeVon = null;
  var ORTE = { heim: "Heute im Haus (Veranstaltungen und Essen im Heim)", weltAlbum: "ihre Entdeckungen auf der Weltkarte", wetter: "Wetter in Reinbek", fotos: "alle Fotos der Familie", m_familie: "Familie (Post, Anrufen, Fotos)", m_welt: "Himmel & Welt", m_zeit: "Zeitvertreib (Gedichte, Lexikon, Spiele, Adventskalender)", karte: "Weltkarte mit ihrer Umgebung und bekannten Sehenswürdigkeiten", weltraum: "Weltraum (3D-Flug durchs Sonnensystem)", himmel: "Himmel über Reinbek (Flugzeuge live)", himmelAlbum: "ihre Flugzeug-Sammlung", home: "Startbildschirm", post: "Post", chat: "Unterhaltung mit der Familie", musik: "Musik", results: "Musik-Suchergebnisse", watch: "Video", tv: "Fernsehen", tvwatch: "Fernsehen läuft", tvguide: "Fernsehprogramm",
    hoeren: "Gedichte und Geschichten", gedicht: "ein Gedicht", wslist: "Gedichte-Liste", lvlist: "Hörbücher", lvplay: "Hörbuch (läuft)", spiele: "Spiele", game: "ein Spiel", lex: "Lexikon", lexlist: "Lexikon-Suche", lexart: "Lexikon-Artikel",
    anrufen: "Anrufen", radio: "Radio", advent: "Adventskalender", geld: "Konto", kbs: "Tastatur", reply: "Antwort schreiben", confirm: "Nachricht prüfen", erinn: "Erinnerungen" };
  var hbc = document.createElement("style");
  hbc.textContent = "#hilfeBtn{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:22;display:flex;align-items:center;gap:8px;background:#fff;color:#b2462a;border:3px solid #17201d;border-radius:99px;" +
    "box-shadow:0 5px 0 #17201d,0 8px 18px rgba(0,0,0,.25);padding:6px 18px 6px 6px;font-weight:900;font-size:24px}#hilfeBtn .rbild{width:46px;height:46px;display:block}#hilfeBtn:active{transform:translate(-50%,3px)}" +
    "body.fsan #hilfeBtn{display:none}";
  document.head.appendChild(hbc);
  // eigener Hilfe-Knopf entfällt: der schwebende Schwarm ist die Hilfe
  var hs = document.createElement("section"); hs.id = "hilfe"; hs.className = "screen";
  hs.innerHTML = '<div class="big back" data-act="go" data-a="home">← Zurück zum Start</div><h1>Hilfe</h1><div class="hint" style="font-size:22px">' + anr("Was möchten Sie tun?", "Was möchtest du tun?") + '</div>' +
    '<div class="big green" data-act="go" data-a="home">Zum Startbildschirm</div><div class="big" data-act="go" data-a="anrufen" style="background:#2f7f7a">Jemanden anrufen</div>' +
    '<div class="big" data-act="melden">Familie bitten, sich zu melden</div>';
  home.parentNode.insertBefore(hs, sec.nextSibling);
  ACT.hilfe = function () {
    if (cur === "ki") return;
    if (VORSCHAU_AN || !ls("kiKey", "") || heuteMin() >= maxTag()) { show("hilfe"); return; }
    hilfeVon = cur; verlauf = [];
    if (lauf) beenden();
    show("ki"); ACT.kiStart();
  };
  // ganz ausschalten: dann verschwindet auch die schwebende KI
  ACT.kiAus = function () { aktiv = false; verlauf = []; beenden(); status("Ausgeschaltet. Zum Einschalten auf den Kreis tippen.", "start"); zeig("kiDu", ""); zeig("kiSie", ""); };
  ACT.kiZurueck = function () { show("home"); };
  // schwebende KI antippen: zurück ins KI-Fenster und gleich weiterhören
  ACT.kiFloat = function () { if (einfach()) { show("ki"); if (!lauf) ACT.kiStart(); return; }
    if (cur === "home") { if (lauf) { beenden(); kachel(); return; } ACT.kiStart(); bleib = true; kachel(); return; }   // auf dem Startbildschirm: gleich hier sprechen
    if (lauf) { beenden(); floAktual(); return; } if (cur === "ki") { ACT.kiStart(); return; }
    anstossText = "(Sie hat unten auf „Hier tippen zum Sprechen“ getippt und ist gerade " + (ORTE[cur] ? "auf der Seite „" + ORTE[cur] + "“" : "in der App") + ". Sag in EINEM kurzen Satz (höchstens etwa 15 Wörter), jedes Mal anders, dass du ihr alles einstellen kannst – jedes Video, jedes Musikstück, jedes Gedicht oder einen geschichtlichen Fakt –, sie muss es nur sagen. Dann zuhören. Öffne nichts von selbst.)";
    ACT.kiStart(); bleib = true; floAktual(); };
  /* Die KI selbst etwas erzählen lassen (mit ihrer Stimme und dem sprechenden Schwarm), ohne die Seite zu verlassen.
     Danach kann man gleich weiterfragen. */
  /* Die KI spricht nur noch, wenn sie selbst auf „Sprechen“ (bzw. die KI) getippt hat – nie von sich aus, auch nicht beim ersten Tippen.
     Läuft schon ein Gespräch, darf die App der KI weiter Hinweise geben. */
  var NUR_KNOPF = true; window.kiNurKnopf = function () { return NUR_KNOPF; };
  window.kiErzaehle = function (text, selbstAngetippt, ausnahme) {   // ausnahme: ausdrücklich gewollt (z. B. Frage nach dem Video-Ende)
    if (VORSCHAU_AN || !ls("kiKey", "")) return false;
    if (NUR_KNOPF && !lauf && !ausnahme) return false;
    if (window.DEMO && !lauf && !selbstAngetippt) return false;   // (selbstAngetippt: sie hat gerade selbst etwas angetippt, z. B. „Fakten anhören“ – dann darf die KI auch in der Vorführung)   // Vorführung: die KI startet nie von selbst (Ansagen kommen dann mit der Vorlesestimme)
    if (lauf && ws && ws.readyState === 1 && bereit) { try { ws.send(JSON.stringify({ realtimeInput: { text: text } })); } catch (e) { return false; } bleib = true; return true; }
    if (lauf) return false;
    // Kennenlern-Zeit: Meldet sich die KI von selbst, sagt sie erst in einem Satz, wer sie ist und dass man einfach mit ihr reden kann
    var an = {}; try { an = JSON.parse(localStorage.getItem("ansicht") || "{}") || {}; } catch (e) {}
    // Vorstellen nur ab und zu (etwa jedes dritte Mal, höchstens zweimal am Tag) und jedes Mal anders
    var vh = "", vz = 0; try { vh = localStorage.getItem("vorstellTag") || ""; vz = +localStorage.getItem("vorstellZahl") || 0; } catch (e) {} var heuteV = new Date().toDateString(); if (vh !== heuteV) vz = 0;
    if (false && an.kennenlernen !== false && vz < 2 && Math.random() < 0.35) {   // zurzeit kein Vorstellen von sich aus try { localStorage.setItem("vorstellTag", heuteV); localStorage.setItem("vorstellZahl", vz + 1); } catch (e) {}
      var STIL = ["frech und kurz, wie ein Nachbar, der den Kopf zur Tür reinsteckt", "mit einem kleinen Augenzwinkern über dich als Computer", "wie ein Radiosprecher, der sich kurz meldet", "ganz beiläufig, mitten im Satz", "mit einer kleinen Übertreibung"];
      text = "(Zuerst – " + STIL[Math.floor(Math.random() * STIL.length)] + " – in einem Satz und mit eigenen Worten: dass sie einfach mit dir reden kann, ohne Knopf, einfach antworten. Sag NICHT „Stimme aus dem iPad“ oder „kleine Stimme“. Dann:) " + text; }
    anstossText = text; vonSelbst = true; ACT.kiStart(); bleib = true; try { kachel(); } catch (e) {} return lauf;
  };
  // Ansage mit der echten KI-Stimme (dieselbe wie im Gespräch). Klappt das nicht, liest die Vorlesestimme den Satz.
  window.kiAnsage = function (satz, erlaubt) {   // erlaubt: von der Familie geschickt oder von ihr angetippt – dann liest die Vorlesestimme
    if (NUR_KNOPF && !lauf && !erlaubt) return false;
    var ok = false; try { ok = window.kiErzaehle("(Ansage für sie, bitte jetzt gleich in deiner Art und in ein bis zwei Sätzen sagen, sinngemäß: „" + satz + "“ Danach kurz abwarten, ob sie etwas dazu sagen möchte.)"); } catch (e) {}
    if (!ok && !(window.kiVorlesen && kiVorlesen(satz))) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(satz); u.lang = "de-DE"; u.rate = .9; speechSynthesis.speak(u); } catch (e) {} }   // ohne KI: Computerstimme
    if (!ok) messung = null;   // ohne KI-Gespräch nichts messen
    return ok;
  };
  // Lexikon „Etwas nachschlagen“: Die KI fragt, wonach sie suchen soll, sucht überall und zeigt das passende Ergebnis.
  // Ohne KI-Schlüssel (oder wenn die KI nicht startet) bleibt es bei der Tastatur.
  var _lexAsk = ACT.lexAsk; ACT.lexAsk = function () {
    if (_lexAsk) _lexAsk();   // Fenster mit Suchfeld und Tastatur öffnet sich immer – sie kann sprechen oder tippen
    var ok = false; try { ok = window.kiErzaehle("(Sie hat im Lexikon auf „Etwas nachschlagen“ getippt. Vor ihr ist jetzt ein leeres Suchfeld mit Tastatur. Frag sie kurz und freundlich, wonach du für sie suchen sollst. " +
      "Sobald sie es sagt: Überleg, was sie meint, und such dort, wo es am besten passt – Wissen und Erklärungen im Lexikon, Lieder und Interpreten in der Musik, Filme, Gedichte und Märchen, Fernsehsender und Programm, Radio, Orte auf der Weltkarte, Wetter, Flugzeuge am Himmel. " +
      "Ruf dafür sofort die passende Funktion mit einem kurzen, klaren Suchbegriff auf: Der Begriff erscheint in ihrem Suchfeld, danach öffnet sich das Ergebnis. Sag in ein bis zwei Sätzen, was du gefunden hast. Ist es eine Wissensfrage, nimm lexikon_zeigen. Ist unklar, was sie meint, frag einmal kurz nach. Findest du nichts, sag das ehrlich und schlag etwas Ähnliches vor.)", true, true); } catch (e) {}
    nachschlag = !!ok;
    if (ok) { try { $("kblabel").textContent = anr("Sagen Sie es der KI – oder tippen Sie:", "Sag es der KI – oder tippe:"); } catch (e) {} }
  };
  /* ---------- Hilfe-Wächter: merkt, wenn etwas nicht klappt, und die KI bietet von sich aus Hilfe an ----------
     Anzeichen: mehrmals hintereinander ins Leere getippt · schnell hin und her gewechselt, ohne irgendwo zu bleiben ·
     (auf Wunsch) das erste Tippen nach langer Ruhe. Die KI startet direkt aus dem Tippen heraus (das erlaubt das iPad),
     sagt kurz, was sie bemerkt hat, und fragt, wobei sie helfen kann. Im Cockpit: aus / bei Schwierigkeiten / auch beim ersten Tippen. */
  var wache = { leer: [], wechsel: [], letzteHilfe: 0, letzteBeruehrung: 0, runter: null, ersteBeruehrung: false };   // 0: auch die erste Berührung nach dem Öffnen zählt
  var NAMEN_ORT = { home: "auf dem Startbildschirm" };
  function hilfeModus() { if (window.DEMO || NUR_KNOPF) return "aus"; var a = {}; try { a = JSON.parse(ls("ansicht", "{}")); } catch (e) {} return a.kiHilfe || "immer"; }
  function hilfeAnbieten(grund) {
    if (VORSCHAU_AN || !ls("kiKey", "") || lauf || einfach()) return false;
    if (MEDIEN.indexOf(cur) > -1 || ["kbs", "ki", "setup", "confirm"].indexOf(cur) > -1) return false;
    if (Date.now() - wache.letzteHilfe < 4 * 60000) return false;
    wache.letzteHilfe = Date.now(); wache.leer = []; wache.wechsel = []; if (window.nutzHilfe) nutzHilfe();
    var wo = ORTE[cur] ? "auf der Seite „" + ORTE[cur] + "“" : NAMEN_ORT[cur] || "in der App";
    anstossText = "(" + grund + " Sie ist gerade " + wo + ". Sag ganz kurz und freundlich, ohne Vorwurf, z. B. „Hallo " + grussName() +
      ", ich bin da. Kann ich dir helfen? Sag mir einfach, was du machen möchtest.“ Wenn sie etwas sagt, erledige es gleich selbst.)";
    ACT.kiStart(); bleib = true; try { kachel(); } catch (e) {}
    return true;
  }
  window.kiHilfe = { anbieten: function (g) { return hilfeAnbieten(g); }, modus: hilfeModus };
  function istZiel(el) { return !!(el && el.closest && el.closest("[data-act], a, button, input, textarea, select, label, video, iframe, .leaflet-container, .kzbox, .hikbox, #diashow, .spul, .chatbar, .kbs, canvas")); }
  document.addEventListener("pointerdown", function (e) {
    var jetzt = Date.now(), lange = jetzt - wache.letzteBeruehrung > 3 * 60000; wache.letzteBeruehrung = jetzt;
    wache.runter = { x: e.clientX, y: e.clientY, t: jetzt, el: e.target };
    // Erste Berührung nach einer Pause (oder nach dem Öffnen), egal wo: Die KI meldet sich zuerst. Dieser Tipp löst sonst nichts aus,
    // damit nicht gleichzeitig eine Seite aufgeht. Gestartet wird beim Loslassen – erst dann gibt iOS Ton und Mikrofon frei.
    wache.ersteBeruehrung = lange && hilfeModus() === "immer" && !lauf && !einfach() && !VORSCHAU_AN && !!ls("kiKey", "") && MEDIEN.indexOf(cur) < 0 && ["kbs", "ki", "setup", "confirm", "game"].indexOf(cur) < 0;
    // Tippt sie dabei auf einen Knopf, geht der Knopf ganz normal auf und die KI meldet sich danach dort (sie weiß ja, was sie will).
    // Nur bei einem Tipp ins Leere wird der Tipp „verbraucht“. Ist es die KI selbst, startet sie ohnehin.
    wache.zielKnopf = null;
    if (wache.ersteBeruehrung) { var z = typeof findAct === "function" ? findAct(e.target) : null;
      if (z && (z.id === "kiFloat" || z.classList.contains("c13") || /^ki/.test(z.getAttribute("data-act") || ""))) wache.ersteBeruehrung = false;
      else if (z) wache.zielKnopf = z; else window.tippSperreBis = jetzt + 1500; }
  }, true);
  document.addEventListener("pointerup", function (e) {
    if (wache.ersteBeruehrung) { wache.ersteBeruehrung = false; wache.runter = null; wache.letzteHilfe = Date.now(); if (window.nutzHilfe) nutzHilfe();
      var spaeter = !!wache.zielKnopf; wache.zielKnopf = null;
      var los = function () { if (lauf || MEDIEN.indexOf(cur) > -1 || ["kbs", "ki", "setup", "confirm", "game"].indexOf(cur) > -1) return; ACT.kiStart(); bleib = true; try { kachel(); } catch (x) {} };
      if (spaeter) setTimeout(los, 700); else los();   // erst den Knopf seine Seite öffnen lassen; startet die Seite die KI selbst (z. B. Konto), bleibt es dabei
      return; }
    var r = wache.runter; wache.runter = null; if (!r || hilfeModus() === "aus") return;
    var weg = Math.hypot(e.clientX - r.x, e.clientY - r.y), dauer = Date.now() - r.t;
    if (weg > 12 || dauer > 700 || istZiel(r.el)) return;   // Wischen, langes Drücken oder ein echter Knopf: kein Fehltipp
    var jetzt = Date.now(); wache.leer = wache.leer.filter(function (x) { return jetzt - x < 12000; }); wache.leer.push(jetzt);
    if (wache.leer.length >= 4) hilfeAnbieten("Sie hat mehrmals hintereinander auf eine Stelle getippt, wo nichts passiert – vermutlich findet sie nicht, was sie sucht.");
  }, true);
  var _showW = show; show = function (id) {
    var vorher = cur; _showW(id); if (id === vorher || hilfeModus() === "aus") return;
    var jetzt = Date.now(); if (jetzt - wache.letzteBeruehrung > 1500) return;   // nur Wechsel, die sie selbst angetippt hat (nicht die KI oder das Cockpit) wache.wechsel = wache.wechsel.filter(function (x) { return jetzt - x < 40000; }); wache.wechsel.push(jetzt);
    // 7 Seitenwechsel in 40 Sekunden, ohne dass etwas abgespielt wird: sie irrt umher
    if (wache.wechsel.length >= 7 && MEDIEN.indexOf(id) < 0 && !lauf) setTimeout(function () { hilfeAnbieten("Sie wechselt seit einer halben Minute schnell zwischen vielen Seiten hin und her, ohne irgendwo zu bleiben."); }, 0);
  };
  // Gespräch endet, sobald ein anderer Bildschirm kommt (z. B. Musik startet) oder die App in den Hintergrund geht
  var MEDIEN = ["watch", "tvwatch", "lvplay", "results"];
  var tcss = document.createElement("style");
  tcss.textContent = "#home .ht.c13{background:none!important;border:none!important;box-shadow:none!important;text-shadow:none!important;color:#4c1d95!important;display:grid!important;grid-template-columns:auto 1fr;grid-template-rows:auto auto;align-content:center;column-gap:8px;text-align:left;padding:0 8px 0 0;overflow:visible!important}" +
    "#home .ht.c13 .ic{grid-row:1/3;width:auto!important;height:auto!important;margin:0!important;filter:none!important}" +
    "#home .ht.c13 .ic canvas{width:calc(var(--rh,100px)*1)!important;height:calc(var(--rh,100px)*1)!important;margin:0!important}" +
    "#home .ht.c13 .kt{align-self:end;font-size:clamp(18px,calc(var(--rh,100px)*.21),28px);line-height:1.12;white-space:normal;overflow-wrap:break-word;min-width:0}" +
    "#home .ht.c13 .ks{align-self:start;font-family:Figtree,sans-serif;font-size:clamp(15px,calc(var(--rh,100px)*.16),20px);font-weight:600;color:#6d5a9e;line-height:1.25;margin-top:3px;max-height:2.6em;overflow:hidden}" +
    "#home .ht.c13:active{transform:scale(.97)}";
  document.head.appendChild(tcss);
  var ecss = document.createElement("style");
  ecss.textContent = "body.einfach #ki .back,body.einfach #ki [data-a=erinn],body.einfach #ki .hint,body.einfach #ki h1{display:none!important}" +
    "body.einfach #ki.active{min-height:calc(100vh - 40px);display:flex;flex-direction:column;justify-content:center}" +
    "body.einfach #kiOrb{width:min(88vw,62vh);height:min(88vw,62vh);max-width:none;max-height:none}" +
    "body.einfach #kiStat{font-size:34px;margin-top:4px}body.einfach .kitxt{font-size:28px}" +
    "body.einfach #kiStopBtn{display:none!important}body.einfach #kiUhr{display:block}" +
    "#kiUhr{display:none;text-align:center;font-size:30px;font-weight:800;color:#3b2f5e;margin-bottom:6px}#kiUhr b{display:block;font-size:64px;line-height:1}" +
    "#kiFloat.gross{width:190px;height:190px}body.einfach #fback{display:none!important}";
  document.head.appendChild(ecss);
  var uhr = document.createElement("div"); uhr.id = "kiUhr"; sec.insertBefore(uhr, sec.firstChild);
  function uhrStellen() { var n = new Date(); uhr.innerHTML = ""; var b = document.createElement("b"); b.textContent = n.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    uhr.appendChild(b); uhr.appendChild(document.createTextNode(n.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }))); }
  uhrStellen(); setInterval(uhrStellen, 15000);
  function modusAnwenden() { var e = einfach(); document.body.classList.toggle("einfach", e); if (e && cur === "home") show("ki"); if (e && !lauf && cur === "ki") status("Einfach antippen und sprechen", "start"); }
  window.addEventListener("modus", modusAnwenden); setTimeout(modusAnwenden, 300);
  // im einfachen Modus: irgendwo auf den KI-Bildschirm tippen -> die KI meldet sich
  sec.addEventListener("click", function (e) { var t = e.target.closest ? e.target.closest("[data-act]") : null; if (t && t.id !== "kiOrb") return;
    if (!lauf && cur === "ki" && !VORSCHAU_AN && ls("kiKey", "")) ACT.kiStart(); });
  // nach 3 Minuten ohne Berührung (und ohne laufende Musik/Film) zurück zur Wolke
  var beruehrt = Date.now(); document.addEventListener("touchstart", function () { beruehrt = Date.now(); }, { passive: true }); document.addEventListener("click", function () { beruehrt = Date.now(); });
  setInterval(function () { if (!einfach() || lauf || cur === "ki" || MEDIEN.indexOf(cur) > -1 || cur === "radio" || Date.now() - beruehrt < 180000) return; show("ki"); }, 20000);
  // Läuft das Gespräch weiter und sie wechselt selbst die Seite (z. B. „Zurück“), erfährt die KI still, wo sie jetzt ist –
  // ohne dass sie deshalb von sich aus zu reden anfängt (turnComplete: false = nur zur Kenntnis).
  function ortMelden(id) { if (!lauf || !ws || ws.readyState !== 1 || !bereit) return;
    var wo = id === "home" ? "auf dem Startbildschirm" : ORTE[id] ? "auf der Seite „" + ORTE[id] + "“" : "auf einer anderen Seite";
    try { ws.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text: "(Nur zur Info, nicht antworten: Sie ist jetzt " + wo + ". Wenn sie gleich etwas sagt, bezieh dich darauf. Öffne nichts von selbst.)" }] }], turnComplete: false } })); } catch (e) {} }
  var _show = show; show = function (id) { if (id === "home" && einfach()) id = "ki"; vorleseStop(); if (id !== "ki" && lauf && (!bleib || MEDIEN.indexOf(id) > -1)) { nachher = null; beenden(); } if (id === "setup") setupFuellen(); var warAuf = cur; _show(id); if (id !== warAuf && id !== "ki") ortMelden(id); if (id === "ki" && !lauf) status(einfach() ? "Einfach antippen und sprechen" : "Zum Sprechen auf den Kreis tippen", "start"); };
  document.addEventListener("visibilitychange", function () { if (document.hidden) beenden(); });
  setTimeout(function () { verlauf = []; }, 0);
  /* ---------- Vorlesen mit Gemini-Stimme (statt Computerstimme), wenn ein Schlüssel da ist ---------- */
  var vCtx = null, vQ = [], vAn = false, vToken = 0;
  function ttsModell(k) {
    var m = ls("kiTts", ""); if (m) return Promise.resolve(m);
    return fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&key=" + encodeURIComponent(k)).then(function (r) { return r.json(); }).then(function (d) {
      var l = (d.models || []).filter(function (mo) { return /tts/i.test(mo.name) && (mo.supportedGenerationMethods || []).indexOf("generateContent") > -1; }).map(function (mo) { return mo.name.replace(/^models\//, ""); });
      l.sort(function (a, b) { return (/pro/i.test(a) ? 1 : 0) - (/pro/i.test(b) ? 1 : 0); }); if (l[0]) lsSet("kiTts", l[0]); return l[0] || ""; });
  }
  window.vorleseStop = function () { vorleseStop(); };
  function vorleseStop() { vToken++; vAn = false; vQ.forEach(function (x) { try { x.stop(); } catch (e) {} }); vQ = []; try { speechSynthesis.cancel(); } catch (e) {} }
  function teile(t) { var out = [], cur = ""; t.split(/\n\s*\n/).forEach(function (abs) { if ((cur + "\n\n" + abs).length > 900 && cur) { out.push(cur); cur = abs; } else cur = cur ? cur + "\n\n" + abs : abs; }); if (cur) out.push(cur); return out; }
  // liest Text mit natürlicher Stimme; ende() wird am Schluss aufgerufen; gibt false zurück, wenn kein Schlüssel da ist
  window.vorleseLaeuft = function () { return vAn || vQ.length > 0; };
  window.kiVorlesen = function (text, ende) {
    var k = ls("kiKey", ""); if (!k || k === "DEMO" || VORSCHAU_AN || lauf) return false;   // Vorführung: Computerstimme (der Vorführ-Zugang gilt nur fürs Gespräch)
    vorleseStop(); var tok = vToken; vAn = true;
    try { if (!vCtx) vCtx = new (window.AudioContext || window.webkitAudioContext)(); vCtx.resume(); } catch (e) { return false; }   // im Tipp anlegen, sonst stumm auf dem iPhone
    var t0 = vCtx.currentTime + 0.25, stuecke = teile(text), fertig = 0;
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
  // gemeinsamer Ton-Kanal (z. B. Gong der Himmel-Seite); beim ersten Tipp anlegen, sonst bleibt er auf iPad/iPhone stumm
  window.kiAudio = function () { try { if (!vCtx) vCtx = new (window.AudioContext || window.webkitAudioContext)(); if (vCtx.state !== "running") vCtx.resume(); } catch (e) {} return vCtx; };
  var tonFrei = function () { window.kiAudio(); document.removeEventListener("touchend", tonFrei); document.removeEventListener("click", tonFrei); };
  document.addEventListener("touchend", tonFrei, { passive: true }); document.addEventListener("click", tonFrei);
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
  /* ---------- Bildschirm „Meine Erinnerungen“ ---------- */
  var erAktuell = null, erAudio = null, erLoeschBereit = 0;
  function erAudioStop() { try { if (erAudio) { erAudio.pause(); URL.revokeObjectURL(erAudio.src); } } catch (e) {} erAudio = null; if ($("erPlay")) $("erPlay").textContent = "▶ Meine Stimme anhören"; }
  function erinnListe() {
    memLaden().then(function () {
      var L = $("erListe"); L.innerHTML = "";
      if (!mem.erinn.length) L.innerHTML = '<div class="msg">' + anr("Noch keine Erinnerungen. Erzählen Sie der KI einfach etwas von früher, sie fragt, ob sie es festhalten soll.", "Noch keine Erinnerungen. Erzähl der KI einfach etwas von früher, sie fragt, ob sie es festhalten soll.") + '</div>';
      mem.erinn.forEach(function (e) { var d = document.createElement("div"); d.className = "lexhit"; d.setAttribute("data-act", "erOpen"); d.setAttribute("data-a", e.id);
        d.textContent = (e.ton ? "🎙 " : "") + e.titel; var sm = document.createElement("small"); sm.textContent = datumTxt(e.d) + " · " + (e.text || "").slice(0, 90) + "…"; d.appendChild(sm); L.appendChild(d); });
      var F = $("erFakten"); F.innerHTML = "";
      if (!mem.fakten.length) F.innerHTML = '<div class="msg" style="font-size:20px">Noch nichts.</div>';
      mem.fakten.forEach(function (f) { var d = document.createElement("div"); d.className = "lexhit"; d.style.cssText = "display:flex;gap:10px;align-items:center;font-size:22px";
        var t = document.createElement("span"); t.style.flex = "1"; t.textContent = f.t; var x = document.createElement("span"); x.textContent = "✕"; x.setAttribute("data-act", "fktWeg"); x.setAttribute("data-a", f.id);
        x.style.cssText = "flex:none;background:#eee;border-radius:12px;padding:8px 14px;font-weight:900"; d.appendChild(t); d.appendChild(x); F.appendChild(d); });
    });
  }
  ACT.erOpen = function (id) { var e = mem.erinn.filter(function (x) { return x.id === id; })[0]; if (!e) return; erAktuell = e; erLoeschBereit = 0;
    $("erTitel").textContent = e.titel; $("erDatum").textContent = "Festgehalten am " + datumTxt(e.d); $("erText").textContent = e.text;
    $("erPlay").style.display = e.ton ? "" : "none"; $("erDel").textContent = "Diese Erinnerung löschen"; show("erinnart"); };
  ACT.erPlay = function () { if (!erAktuell) return; if (erAudio) { erAudioStop(); return; }
    var el = new Audio(); erAudio = el; $("erPlay").textContent = "⏸ Anhalten";   // im Tipp anlegen (iPhone)
    dbDo("audio", "readonly", function (st) { return st.get(erAktuell.id); }).then(function (x) { if (!x || erAudio !== el) return;
      el.src = URL.createObjectURL(new Blob([x.wav], { type: "audio/wav" })); el.onended = erAudioStop; el.play().catch(function () {}); }); };
  ACT.erVorlesen = function () { if (erAktuell && window.kiVorlesen && !kiVorlesen(erAktuell.titel + "\n\n" + erAktuell.text)) sag(erAktuell.text); };
  ACT.erLoeschen = function () { if (!erAktuell) return;
    if (Date.now() - erLoeschBereit > 5000) { erLoeschBereit = Date.now(); $("erDel").textContent = "Wirklich löschen? Nochmal tippen"; return; }
    var id = erAktuell.id; mem.erinn = mem.erinn.filter(function (x) { return x.id !== id; });
    Promise.all([dbDo("erinn", "readwrite", function (st) { st["delete"](id); }), dbDo("audio", "readwrite", function (st) { st["delete"](id); })]).then(function () { show("erinn"); }, function () { show("erinn"); }); };
  ACT.fktWeg = function (id) { mem.fakten = mem.fakten.filter(function (x) { return x.id !== id; }); dbDo("fakten", "readwrite", function (st) { st["delete"](id); }).then(erinnListe, erinnListe); };
  var _show2 = show; show = function (id) { if (id !== "erinnart") erAudioStop(); _show2(id); if (id === "erinn") erinnListe(); };
  if (typeof FERN_NO !== "undefined") { FERN_NO.erLoeschen = 1; FERN_NO.fktWeg = 1; FERN_NO.erPlay = 1; }
  if (typeof GO_OK !== "undefined") GO_OK.push("hilfe");
  if (typeof FERN_NO !== "undefined") { FERN_NO.hilfe = 1; FERN_NO.kiAnstossAn = 1; FERN_NO.kiAnstossWeg = 1; FERN_NO.kiHier = 1; FERN_NO.kiStart = 1; FERN_NO.kiSave = 1; FERN_NO.kiFloat = 1; FERN_NO.kiAus = 1; }
})();
