/* ---------- Hörbücher in „Musik & Hörbuch“ ----------
   Eine Seite im Musik-Buch mit höchstens drei festen Bereichen (Krimi, Märchen, Lebensgeschichten) und – wenn ein Hörbuch
   angefangen ist – ganz vorn „Weiterhören“. Alles kostenlos von LibriVox (Internet Archive), von Freiwilligen gelesen.
   Weiterhören: die Stelle wird alle paar Sekunden gemerkt; am Kapitelende geht es von selbst mit dem nächsten Kapitel weiter. */
(function () {
  var sec = document.getElementById("musik"); if (!sec || typeof ACT === "undefined") return;
  function ls(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  // feste, geprüfte Auswahl (deutsch gelesen) – so findet sie immer sofort etwas
  var BEREICHE = [
    { id: "krimi", name: "Krimi", sym: "🕵", buecher: [["hund_von_baskerville_1709_librivox", "Der Hund von Baskerville", "Arthur Conan Doyle"], ["zeichendervier_1308_librivox", "Das Zeichen der Vier", "Arthur Conan Doyle"],
      ["spaete_rache_1207_librivox", "Späte Rache", "Arthur Conan Doyle"], ["mord_im_ballsaal_1812_librivox", "Mord im Ballsaal", ""]] },
    { id: "maerchen", name: "Märchen", sym: "🧚", buecher: [["grimm_maerchen_1_librivox", "Grimms Märchen", "Brüder Grimm"], ["maerchen_andersen_1004_librivox", "Märchen", "Hans Christian Andersen"],
      ["peterchens_mondfahrt_librivox", "Peterchens Mondfahrt", "Gerdt von Bassewitz"], ["haewelmann_librivox", "Der kleine Häwelmann", "Theodor Storm"]] },
    { id: "leben", name: "Lebens­geschichten", sym: "📖", suche: "(subject:(Biographie OR Biografie OR Autobiographie OR Erinnerungen OR Lebenserinnerungen OR biography OR autobiography OR memoir) OR title:(Erinnerungen OR Leben OR Jugend OR Lebenserinnerungen))" }
  ];
  function stand() { try { return JSON.parse(ls("hoerbuchStand", "null")); } catch (e) { return null; } }

  // Seite im Musik-Buch: Überschrift + Kacheln (fein.js macht daraus eine Buchseite)
  var h = document.createElement("h2"); h.textContent = "🎧 Hörbücher";
  var t = document.createElement("div"); t.className = "tiles"; t.id = "hbTiles";
  var weiter = document.createElement("div"); weiter.className = "tile hbweiter"; weiter.setAttribute("data-act", "hbWeiter"); t.appendChild(weiter);
  BEREICHE.forEach(function (b, i) { var d = document.createElement("div"); d.className = "tile"; d.setAttribute("data-act", "hbBereich"); d.setAttribute("data-a", i); d.innerHTML = "<span>" + b.sym + "</span>" + b.name; t.appendChild(d); });
  var gruppen = sec.querySelectorAll(".tiles"), nach = gruppen[0] || null;   // als zweite Seite, gleich nach der ersten
  if (nach && nach.nextSibling) nach.parentNode.insertBefore(t, nach.nextSibling); else sec.appendChild(t);
  t.parentNode.insertBefore(h, t);
  var css = document.createElement("style");
  css.textContent = ".hbweiter{background:#0f766e!important;color:#fff!important;border-color:#0b4f49!important}.hbweiter small{display:block;font-size:18px;font-weight:600;opacity:.9;margin-top:4px;line-height:1.2}";
  document.head.appendChild(css);
  function weiterZeigen() { var s = stand(); if (!s || !s.id) { weiter.style.display = "none"; return; } weiter.style.display = "";
    weiter.innerHTML = "<span>▶</span>Weiterhören<small>" + String(s.titel || "").replace(/</g, "&lt;").slice(0, 60) + " · Teil " + (s.idx + 1) + "</small>"; }
  weiterZeigen();

  // Bereich: kurze Liste mit höchstens 4 Hörbüchern
  ACT.hbBereich = function (i) {
    var b = BEREICHE[+i]; $("lvHead").textContent = b.name.replace(/­/g, "") + " – zum Anhören"; var box = $("lvHits"); box.innerHTML = '<div class="msg">Einen Moment…</div>'; show("lvlist");
    function zeigen(l) { box.innerHTML = ""; if (!l.length) { box.innerHTML = '<div class="msg">Gerade nichts gefunden. Bitte später noch einmal versuchen.</div>'; return; }
      l.slice(0, 4).forEach(function (x) { var el = document.createElement("div"); el.className = "lexhit"; el.setAttribute("data-act", "lvPick"); el.setAttribute("data-a", x[0]); el.style.fontSize = "26px";
        el.textContent = x[1]; if (x[2]) { var sm = document.createElement("small"); sm.textContent = x[2]; el.appendChild(sm); } box.appendChild(el); }); }
    if (b.buecher) return zeigen(b.buecher);
    var q = "collection:librivoxaudio AND language:(German OR Deutsch) AND " + b.suche;
    fetch("https://archive.org/advancedsearch.php?q=" + encodeURIComponent(q) + "&fl[]=identifier&fl[]=title&fl[]=creator&rows=8&sort[]=downloads+desc&output=json")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        var l = ((d.response && d.response.docs) || []).map(function (x) { return [x.identifier, String(x.title || "").replace(/\s*\(.*?LibriVox.*?\)/i, ""), [].concat(x.creator || []).join(", ")]; });
        zeigen(l.length ? l : BEREICHE[1].buecher); }).catch(function () { box.innerHTML = '<div class="msg">Die Hörbücher sind gerade nicht erreichbar. Bitte später noch einmal versuchen.</div>'; });
  };
  // Weiterhören: Buch laden, an der gemerkten Stelle weiter
  var fortsetzen = null;
  ACT.hbWeiter = function () { var s = stand(); if (!s) return; fortsetzen = s; ACT.lvPick(s.id); };
  var _pick = ACT.lvPick; ACT.lvPick = function (id) { var s = stand(); if (!fortsetzen && s && s.id === id) fortsetzen = s; return _pick(id); };
  var _track = ACT.lvTrack; ACT.lvTrack = function (i) {
    var f = fortsetzen; fortsetzen = null;
    if (f && f.id === lvItem && +i === 0 && f.idx > 0 && f.idx < lvTracks.length) i = f.idx;   // automatisch zum gemerkten Kapitel
    _track(i);
    if (f && f.id === lvItem && +i === f.idx && f.t > 5 && lvAudio) { var a = lvAudio, ziel = Math.max(0, f.t - 5);   // 5 Sekunden vor der Stelle, damit sie wieder hineinfindet
      var setzen = function () { try { a.currentTime = ziel; } catch (e) {} }; if (a.readyState >= 1) setzen(); else a.addEventListener("loadedmetadata", setzen, { once: true }); }
    if (lvAudio) { var aud = lvAudio, nr = +i;
      aud.addEventListener("ended", function () { if (nr >= lvTracks.length - 1) { try { localStorage.removeItem("hoerbuchStand"); } catch (e) {} weiterZeigen(); } });   // Buch zu Ende: nichts mehr anbieten
    }
  };
  setInterval(function () {   // Stelle merken
    if (!lvAudio || lvAudio.paused || !lvItem || !lvTracks.length) return;
    lsSet("hoerbuchStand", JSON.stringify({ id: lvItem, titel: $("lvTitle").textContent, idx: lvIdx, t: Math.floor(lvAudio.currentTime || 0), am: Date.now() }));
  }, 5000);
  // Zurück aus Liste und Player führt zu Musik & Hörbuch
  var lb = document.querySelector("#lvlist .back"); if (lb) lb.setAttribute("data-a", "musik");
  var _show = show; show = function (id) { _show(id); if (id === "musik") { weiterZeigen(); var w = document.querySelector("#musik .buch"); if (w) w.querySelector(".bseite") && 0; } };

  // „Musik & Hörbuch“ statt „Musik“
  var t1 = sec.querySelector("h1"); if (t1) t1.textContent = "🎵 Musik & Hörbuch";
  var kachel = document.querySelector('#home .ht[data-a="musik"]');
  if (kachel) { var n = [].filter.call(kachel.childNodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); })[0]; if (n) n.textContent = "Musik & Hörbuch"; }
  // „Anhören“ in Gedichte & Geschichten entfällt – das steckt jetzt hier
  var ac = document.createElement("style"); ac.textContent = '#lesen .lart div[data-a="hoer"]{display:none!important}#lesen .lart{grid-template-columns:1fr 1fr!important}'; document.head.appendChild(ac);
  try { if (localStorage.getItem("lesenArt") === "hoer") localStorage.setItem("lesenArt", "ged"); } catch (e) {}
})();
