/* Münzschieber in 3D – eigener Nachbau des Coin-Dozer-Prinzips (ohne Werbung, ohne Käufe, ohne echtes Geld).
   • Fünf Einwurf-Schlitze („Hier tippen“): ein Tipp wirft eine Münze ein, sie hüpft durch ein Nagelbrett und landet ungefähr dort.
   • Timing: Ist der Schieber hinten, ist Platz frei – dann leuchten die Schlitze grün („Jetzt!“). Einwerfen geht immer.
   • Münzen sind nicht unendlich: Neue verdient sie mit dem Buch, einer Aktivität im Haus, Geschichtsfragen oder einem Gedicht.
   • Kombos, kleine Ziele, Glitzern an der Kante. Echte Physik (Rapier) und 3D (three.js) – beides liegt im Ordner vendor/, kein fremder Server. */
(function () {
  var KEY = "mz3", START = 30;
  var LOHN = { buch: 30, akt: 20, quiz: 15, vogel: 15, gedicht: 10 }, MAXTAG = { quiz: 4, vogel: 4, gedicht: 3, akt: 1 };
  var GOLDWERT = 5, GOLD_JEDE = 30, GF = 1.25;
  function A(sie, du) { return window.anr ? anr(sie, du) : sie; }
  function heute() { return new Date().toDateString(); }
  function lies() { var d = null; try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!d || typeof d.b !== "number") d = { b: START, heute: 0, tag: heute(), rekord: 0, wurf: 0, ziel: { i: 0, p: 0 }, v: { tag: heute() } };
    if (d.tag !== heute()) { d.tag = heute(); d.heute = 0; }
    if (!d.v || d.v.tag !== heute()) d.v = { tag: heute() };
    if (!d.ziel) d.ziel = { i: 0, p: 0 };
    return d; }
  var S = lies();
  function r2(x) { return Math.round(x * 100) / 100; } function r3(x) { return Math.round(x * 1000) / 1000; }
  function sichern() { try { if (welt) S.coins = muenzen.map(function (c) { var p = c.b.translation(), q = c.b.rotation(); return [r2(p.x), r2(p.y), r2(p.z), r3(q.x), r3(q.y), r3(q.z), r3(q.w), c.k ? 3 : c.f ? 2 : c.g ? 1 : 0]; }); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- Messung fürs Cockpit: pro Spielrunde eine kleine Zeile mit Zahlen (keine Inhalte) ---------- */
  var runde = null;
  function melden(row) { if (window.DEMO || window.VORSCHAU || typeof SUPA_URL === "undefined") return; row.t = Date.now(); row.mz = 1;   // gleiches Postfach wie die KI-Messung (ist für kleine Zahlen-Zeilen offen), am Feld mz erkennbar
    try { fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_angebot", text: JSON.stringify(row) }) }).catch(function () {}); } catch (e) {} }
  function rundeStart() { if (!runde) runde = { t0: Date.now(), w: 0, gr: 0, g: 0, go: 0, fo: 0, leer: 0, vo: 0, vw: {}, b0: S.b, letzt: Date.now() }; }
  function rundeEnde() { if (!runde) return; var r = runde; runde = null; if (!r.w && !r.vo) return;   // nur hingeschaut, nichts getan: nicht melden
    melden({ a: "runde", st: stufeVon(S.pkt || 0) + 1, s: Math.round((r.letzt - r.t0) / 1000), w: r.w, gr: r.gr, g: r.g, go: r.go, fo: r.fo, ki: r.ki || 0, leer: r.leer, vo: r.vo, vw: r.vw, b0: r.b0, b1: S.b }); }
  function tat() { if (runde) runde.letzt = Date.now(); }

  /* ---------- Münzen verdienen (gilt in der ganzen App, auch wenn das Spiel gerade nicht offen ist) ---------- */
  function gutschrift(n, grund, art) { if (!welt) S = lies(); S.b += n; sichern(); hud(); melden({ a: "verdient", wie: art || "", n: n });
    try { if (window.verlauf) verlauf("spiel", "Münzschieber: " + n + " Münzen verdient – " + grund); } catch (e) {}
    banner("🪙 " + n + " Münzen verdient!", grund); gewinnTon(true); }
  window.muenzenGutschrift = gutschrift;
  function darf(art) { if (!welt) S = lies(); return (S.v[art] || 0) < (MAXTAG[art] || 99); }
  function gezaehlt(art) { S.v[art] = (S.v[art] || 0) + 1; }
  var bn = null;
  function banner(titel, text) {
    if (!bn) { bn = document.createElement("div"); bn.id = "mzBanner"; document.body.appendChild(bn); }
    var imSpiel = aktiv();
    bn.innerHTML = "<b>" + titel + "</b><span>" + text + "</span>" + (imSpiel ? "" : '<button type="button">▶ Weiter Münzen schieben</button>');
    var k = bn.querySelector("button"); if (k) k.onclick = function () { bn.classList.remove("on"); try { speechSynthesis.cancel(); } catch (e) {} if (window.ACT && ACT.openGame) ACT.openGame(window.MUENZ_NR || 0); };
    bn.classList.add("on"); clearTimeout(bn._t); bn._t = setTimeout(function () { bn.classList.remove("on"); }, imSpiel ? 3500 : 30000); }
  // Buch: Sobald ein Abschnitt gespeichert wird, gibt es Münzen
  setTimeout(function () { if (!window.buchSpeichern || buchSpeichern._mz) return; var alt = window.buchSpeichern;
    window.buchSpeichern = function (k, t, ton) { var r = alt.apply(this, arguments); try { if (String(t || "").trim().length >= 40 || ton) Promise.resolve(r).then(function (ok) { if (ok !== false) gutschrift(LOHN.buch, "für den neuen Abschnitt im Buch", "buch"); }); } catch (e) {} return r; };
    window.buchSpeichern._mz = 1; }, 3000);
  // Gedicht: vorlesen lassen (Knopf „Vorlesen“) oder eine Weile beim Gedicht bleiben
  var gedSeit = 0, gedGezahlt = "";
  setInterval(function () { if (typeof cur === "undefined") return;
    if (cur !== "gedicht") { gedSeit = 0; return; } if (!gedSeit) gedSeit = Date.now();
    var titel = (document.getElementById("gTitle") || {}).textContent || "", spricht = false; try { spricht = speechSynthesis.speaking; } catch (e) {}
    if (titel && titel !== gedGezahlt && Date.now() - gedSeit > (spricht ? 15000 : 40000) && darf("gedicht")) { gedGezahlt = titel; gezaehlt("gedicht"); gutschrift(LOHN.gedicht, "für das Gedicht „" + titel + "“", "gedicht"); } }, 3000);

  /* ---------- Ton ---------- */
  var tonCtx = null;
  function ctx() { try { if (window.kiAudio) return kiAudio(); if (!tonCtx) tonCtx = new (window.AudioContext || window.webkitAudioContext)(); return tonCtx; } catch (e) { return null; } }
  var LEISE = 0.35;   // wird 0, solange Klassik-Radio läuft   // Spielgeräusche bewusst leise
  // Weicher Klang: alles läuft durch einen sanften Filter und einen kleinen Raumhall – keine scharfen Höhen, kein Rauschen
  var bus = null;
  function ausgang(c) { if (bus && bus.c === c) return bus.ein; try { var ein = c.createGain(), tief = c.createBiquadFilter(), hall = c.createDelay(), rueck = c.createGain(), nass = c.createGain();
      tief.type = "lowpass"; tief.frequency.value = 2600; tief.Q.value = 0.4; hall.delayTime.value = 0.11; rueck.gain.value = 0.28; nass.gain.value = 0.22;
      ein.connect(tief); tief.connect(c.destination); tief.connect(hall); hall.connect(rueck); rueck.connect(hall); hall.connect(nass); nass.connect(c.destination);
      bus = { c: c, ein: ein }; return ein; } catch (e) { return c.destination; } }
  function ton(f, laut, dauer, wann, art) { if (!LEISE) return; var c = ctx(); if (!c) return; try { var aus = ausgang(c), t = c.currentTime + (wann || 0);
      [[1, 1], [2, 0.18], [3, 0.05]].forEach(function (h) { var o = c.createOscillator(), g = c.createGain(); o.type = art || "sine"; o.frequency.value = f * h[0]; o.connect(g); g.connect(aus);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut * h[1], t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + dauer / h[0]); o.start(t); o.stop(t + dauer + 0.05); }); } catch (e) {} }
  // Münzklang: ein weiches „Plink“ in einer freundlichen Tonleiter (Pentatonik) – klingt nie schief
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  function klink(hoch, laut, lang) { if (stumm || !LEISE) return; var f = PENTA[Math.floor(Math.random() * 5) + (hoch > 2600 ? 3 : 0)]; ton(f, (laut || 0.07) * LEISE * 0.9, Math.min(0.5, (lang || 0.3) + 0.08)); }
  function gewinnTon(gross, stufe) { if (!LEISE) return; var n = gross ? 5 : 2, ab = Math.min(3, stufe || 0); for (var i = 0; i < n; i++) ton(PENTA[Math.min(PENTA.length - 1, ab + i)], 0.05 * LEISE * 1.4, 0.55, i * 0.09); }
  function fanfare() { if (!LEISE) return; [0, 2, 4, 5, 7].forEach(function (k, i) { ton(PENTA[k], 0.06 * LEISE * 1.5, 0.9, i * 0.12); }); ton(PENTA[0] / 2, 0.05 * LEISE * 1.5, 1.4, 0.6); }

  /* ---------- Welt ---------- */
  var T = null, RP = null, welt = null, renderer, scene, camera, wrap = null, raf = 0, ladeP = null;
  var filzMat = null, brettMat = null, composer = null, bloom = null, birnen = null, birnenN = 0, funken = null, funkenV = [], kamWackel = 0, slotLicht = null, muenzen = [], schieber, meshN, meshG, funkel, pegCoins = [], sim = 0, letzt = 0, akku = 0, bildZeit = [], sparsam = false;
  var HB = 5, R = 0.6, HH = 0.065, VORN = 9, WAND = 2.0, PH = 0.55, PMIN = 2.3, PHUB = 2.0, TAKT = 5.2;
  var SLOTS = [-3.6, -1.8, 0, 1.8, 3.6], REIHEN = [4.7, 4.0, 3.3], SLOT_Y = 5.5, WH = 6.3, ASP = 1.15, SEITE = 3.9;
  function pz(t) { return PMIN + PHUB * (0.5 - 0.5 * Math.cos(2 * Math.PI * t / TAKT)); }
  function gruen() { return pz(sim) < PMIN + 0.62; }

  function laden() { if (ladeP) return ladeP;
    ladeP = Promise.all([import("./vendor/three.min.js"), import("./vendor/rapier.min.js")]).then(function (m) { T = m[0]; RP = m[1].default || m[1]; return RP.init(); }).then(bauen);
    ladeP.catch(function () { ladeP = null; }); return ladeP; }

  function muenzBild(gold) { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d");
    // Prägung: Strahlenkranz und Eichenblatt-Punkte für mehr Relief
    var praeg = function () { g.save(); g.translate(128, 128); for (var k = 0; k < 24; k++) { g.rotate(Math.PI / 12); g.fillStyle = gold ? "rgba(150,70,0,.22)" : "rgba(60,70,85,.18)"; g.beginPath(); g.moveTo(0, -84); g.lineTo(5, -60); g.lineTo(-5, -60); g.closePath(); g.fill(); } g.restore(); };
    var gr = g.createRadialGradient(100, 90, 10, 128, 128, 135); gr.addColorStop(0, gold ? "#ffd75a" : "#eef1f4"); gr.addColorStop(0.55, gold ? "#ff9d00" : "#aab4bf"); gr.addColorStop(1, gold ? "#b94a00" : "#5f6b78");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = gold ? "rgba(140,50,0,.7)" : "rgba(70,80,95,.5)"; g.lineWidth = gold ? 14 : 9; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 90, 0, 7); g.stroke(); praeg();
    for (var i = 0; i < 40; i++) { var a = i / 40 * 6.283; g.fillStyle = gold ? "rgba(140,50,0,.6)" : "rgba(70,80,95,.45)"; g.beginPath(); g.arc(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118, 2.6, 0, 7); g.fill(); }
    g.font = "900 " + (gold ? 150 : 112) + "px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "rgba(255,255,255,.4)"; g.fillText(gold ? "5" : "1", 125, 131);
    g.fillStyle = gold ? "rgba(130,30,0,.92)" : "rgba(30,40,55,.9)"; g.fillText(gold ? "5" : "1", 128, 134);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  function rueckBild() { var c = document.createElement("canvas"); c.width = 512; c.height = 512; var g = c.getContext("2d"), gr = g.createRadialGradient(256, 380, 20, 256, 380, 420);
    gr.addColorStop(0, "#3b2a8a"); gr.addColorStop(1, "#0b0a2a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(242,193,78,.28)"; g.lineWidth = 3; for (var i = 0; i < 18; i++) { var a = Math.PI + i / 17 * Math.PI; g.beginPath(); g.moveTo(256, 520); g.lineTo(256 + Math.cos(a) * 700, 520 + Math.sin(a) * 700); g.stroke(); }
    for (i = 0; i < 70; i++) { g.fillStyle = "rgba(255,240,200," + (0.3 + Math.random() * 0.6) + ")"; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 330, Math.random() * 2 + 0.6, 0, 7); g.fill(); }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function schildBild() { var c = document.createElement("canvas"); c.width = 1024; c.height = 144; var g = c.getContext("2d"), gr = g.createLinearGradient(0, 0, 0, 144);
    gr.addColorStop(0, "#2a0710"); gr.addColorStop(1, "#5a0b1c"); g.fillStyle = gr; if (g.roundRect) { g.beginPath(); g.roundRect(6, 6, 1012, 132, 40); g.fill(); } else g.fillRect(6, 6, 1012, 132);
    g.strokeStyle = "#f2c14e"; g.lineWidth = 8; if (g.roundRect) { g.beginPath(); g.roundRect(10, 10, 1004, 124, 36); g.stroke(); }
    g.font = "900 86px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ffcf5a"; g.shadowBlur = 26; g.fillStyle = "#ffe8a3"; g.fillText("MÜNZSCHIEBER", 512, 78); g.shadowBlur = 0; g.fillStyle = "#fff6d6"; g.fillText("MÜNZSCHIEBER", 512, 78);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function riffelBild() { var c = document.createElement("canvas"); c.width = 256; c.height = 16; var g = c.getContext("2d"); for (var i = 0; i < 128; i++) { g.fillStyle = i % 2 ? "#fff" : "#555"; g.fillRect(i * 2, 0, 2, 16); } var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.set(3, 1); return t; }
  function sternBild() { var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.2, "rgba(255,250,200,.9)"); gr.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(62, 32); g.stroke(); return new T.CanvasTexture(c); }
  function filzBild() { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"); g.fillStyle = "#c9c9c9"; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.06)"; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5); }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 4); return t; }

  function fest(hx, hy, hz, x, y, z, reib) { var b = welt.createRigidBody(RP.RigidBodyDesc.fixed().setTranslation(x, y, z)); welt.createCollider(RP.ColliderDesc.cuboid(hx, hy, hz).setFriction(reib == null ? 0.5 : reib), b); return b; }
  function kasten(hx, hy, hz, x, y, z, mat, schatten) { var m = new T.Mesh(new T.BoxGeometry(hx * 2, hy * 2, hz * 2), mat); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = !!schatten; scene.add(m); return m; }

  function bauen() {
    welt = new RP.World({ x: 0, y: -32, z: 0 }); welt.timestep = 1 / 60;
    setTimeout(function () { if (welt && !muenzen.some(function (c) { return c.k; })) neueMuenze(0.5, 2.2, 6.4, false, null, kisteMesh()); }, 50);
    try { if (window.fotosHolenKachel) fotosHolenKachel().then(function (l) { fotos = (l || []).slice().sort(function () { return Math.random() - .5; }); if (fotos.length && !muenzen.some(function (c) { return c.f; })) for (var i = 0; i < 2; i++) { var fm = fotoMesh(); if (fm) neueMuenze(-2.5 + i * 5, 2.2, 5.2 + i * 0.8, false, null, fm); } }).catch(function () {}); } catch (e) {}
    scene = new T.Scene();
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = T.SRGBColorSpace;
    // Umgebung zum Spiegeln: eine warme Spielhalle (dunkelroter Raum mit goldenen, rosa und weißen Lichtflächen) – macht Chrom, Lack und Münzen lebendig
    var pm = new T.PMREMGenerator(renderer), raum = new T.Scene(), rg = new T.SphereGeometry(30, 24, 12);
    raum.add(new T.Mesh(rg, new T.MeshBasicMaterial({ color: 0x1a0710, side: T.DoubleSide })));
    [[0, 14, 0, 26, 1, 16, 0xfff1d0, 4], [-16, 6, 6, 1, 6, 10, 0xffb347, 2.2], [16, 6, 6, 1, 6, 10, 0xff5fa2, 1.6], [0, 5, 18, 14, 4, 1, 0xffd36b, 1.6], [0, 3, -18, 20, 3, 1, 0x7aa8ff, 1.0]].forEach(function (q) {
      var m = new T.Mesh(new T.BoxGeometry(q[3], q[4], q[5]), new T.MeshBasicMaterial({ color: new T.Color(q[6]).multiplyScalar(q[7]) })); m.position.set(q[0], q[1], q[2]); raum.add(m); });
    scene.environment = pm.fromScene(raum, 0.03).texture; scene.environmentIntensity = 0.85;
    camera = new T.PerspectiveCamera(37, ASP, 0.5, 80); camera.position.set(0, 12.8, 22.5); camera.lookAt(0, 1.35, 5.9);
    // Bloom: Gold, Lämpchen und Truhen leuchten weich nach (halbe Auflösung – das schafft auch ein iPad 8)
    try { composer = new T.EffectComposer(renderer); composer.addPass(new T.RenderPass(scene, camera)); bloom = new T.UnrealBloomPass(new T.Vector2(512, 512), 0.42, 0.45, 0.97); composer.addPass(bloom); composer.addPass(new T.OutputPass()); } catch (e) { composer = null; }
    var sonne = new T.DirectionalLight(0xfff1d6, 2.0); sonne.position.set(-5, 14, 12); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024);
    var sc = sonne.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 9; sc.bottom = -9; sc.near = 2; sc.far = 40; sonne.shadow.bias = -0.0015; sonne.shadow.normalBias = 0.02; sonne.target.position.set(0, 0, 5); scene.add(sonne); scene.add(sonne.target);
    scene.add(new T.HemisphereLight(0xfff4e0, 0x202040, 0.55));
    var warm = new T.PointLight(0xffc46b, 30, 30, 1.6); warm.position.set(0, 6.5, 9); scene.add(warm);

    var filz = new T.MeshStandardMaterial({ map: filzBild(), roughness: 0.95, metalness: 0 }); filzMat = filz;
    var holz = new T.MeshPhysicalMaterial({ color: 0x9b1224, roughness: 0.35, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });   // roter Lack
    var chrom = new T.MeshStandardMaterial({ color: 0xf1f4f8, roughness: 0.08, metalness: 1 });
    var brett = new T.MeshStandardMaterial({ map: rueckBild(), roughness: 0.45, metalness: 0.3 }); brettMat = brett; stufeAussehen();
    var messing = new T.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.18, metalness: 1 });
    var dunkel = new T.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.8 });   // Rand: helles Holz statt schwarz
    // Tisch
    fest(HB, 0.5, VORN / 2, 0, -0.5, VORN / 2, 0.42); kasten(HB, 0.5, VORN / 2, 0, -0.5, VORN / 2, filz);
    // Rückwand mit Nagelbrett (der Schieber fährt darunter hervor; die Wand streift Münzen vom Schieber)
    fest(HB, (WH - PH) / 2, 1.5, 0, PH + 0.02 + (WH - PH) / 2, WAND - 1.5, 0.2); kasten(HB + 0.5, (WH - PH) / 2, 1.5, 0, PH + 0.02 + (WH - PH) / 2, WAND - 1.5, brett);
    REIHEN.forEach(function (y, r) { for (var x = -4.5 + (r % 2) * 0.45; x <= 4.51; x += 0.9) { var p = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.35, 10), messing); p.rotation.x = Math.PI / 2; p.position.set(x, y, WAND + 0.17); scene.add(p); } });
    slotLicht = new T.MeshStandardMaterial({ color: 0xe8b84a, roughness: 0.3, metalness: 0.9, emissive: 0x16a34a, emissiveIntensity: 0 });
    SLOTS.forEach(function (x) { var rahmen = new T.Mesh(new T.BoxGeometry(1.62, 0.66, 0.1), slotLicht); rahmen.position.set(x, SLOT_Y, WAND + 0.02); scene.add(rahmen);
      var s = new T.Mesh(new T.BoxGeometry(1.36, 0.36, 0.14), new T.MeshBasicMaterial({ color: 0x000000 })); s.position.set(x, SLOT_Y, WAND + 0.04); scene.add(s);
      // Rinne vom Schlitz nach unten: zeigt, wo die Münze herauskommt
      var rinne = new T.Mesh(new T.BoxGeometry(0.05, SLOT_Y - REIHEN[0] - 0.5, 0.04), messing); rinne.position.set(x - 0.7, (SLOT_Y + REIHEN[0]) / 2, WAND + 0.02); scene.add(rinne); var r2_ = rinne.clone(); r2_.position.x = x + 0.7; scene.add(r2_); });
    // Seitenwände: hinten geschlossen, im vorderen Drittel offen (dort können Münzen seitlich verloren gehen)
    [-1, 1].forEach(function (s) { fest(0.3, 1.2, SEITE / 2, s * (HB + 0.3), 0.7, SEITE / 2, 0.2); kasten(0.3, 1.2, SEITE / 2, s * (HB + 0.3), 0.7, SEITE / 2, holz, true); kasten(0.3, WH / 2 + 0.3, 1.6, s * (HB + 0.8), WH / 2, WAND - 1.4, holz);
      var ablage = new T.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.75 }), lz = (VORN - SEITE) / 2 + 0.5, mz = SEITE + (VORN - SEITE) / 2 + 0.2;
      fest(0.62, 0.3, lz, s * (HB + 0.6), -0.9, mz, 0.9); kasten(0.62, 0.3, lz, s * (HB + 0.6), -0.9, mz, ablage);
      fest(0.06, 0.35, lz, s * (HB + 1.24), -0.3, mz, 0.4); kasten(0.06, 0.25, lz, s * (HB + 1.24), -0.4, mz, messing);
      fest(0.62, 0.35, 0.06, s * (HB + 0.6), -0.3, mz + lz, 0.4); kasten(0.62, 0.2, 0.06, s * (HB + 0.6), -0.45, mz + lz, messing); });
    // Schale vorne
    var samt = new T.MeshStandardMaterial({ color: 0x8a1024, roughness: 0.85 });
    fest(HB + 0.3, 0.25, 1.5, 0, -2.75, VORN + 1.45, 0.8); kasten(HB + 0.3, 0.25, 1.5, 0, -2.75, VORN + 1.45, samt);
    fest(HB + 0.3, 0.7, 0.12, 0, -2.0, VORN + 3.0, 0.4); kasten(HB + 0.3, 0.45, 0.12, 0, -2.2, VORN + 3.0, messing);
    [-1, 1].forEach(function (s) { fest(0.12, 0.9, 1.5, s * (HB + 0.3), -1.9, VORN + 1.45, 0.4); kasten(0.12, 0.6, 1.5, s * (HB + 0.3), -2.0, VORN + 1.45, messing); });
    kasten(HB + 0.3, 1.2, 0.1, 0, -1.3, VORN - 0.1, new T.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.8 }));
    // Seiten-Schächte: hier sind Münzen verloren (rot markiert)
    var rot = new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6, emissive: 0x7f1d1d, emissiveIntensity: 0.6 });
    [-1, 1].forEach(function (s) { kasten(0.06, 0.07, (VORN - SEITE) / 2, s * (HB + 0.02), 0.0, SEITE + (VORN - SEITE) / 2, rot); });
    kasten(HB + 0.02, 0.06, 0.06, 0, 0.0, VORN, messing);
    // ---- Prunk-Gehäuse: Lack-Säulen, Goldleisten, Lauflicht-Birnen, beleuchtetes Schild ----
    var RB = T.RoundedBoxGeometry;
    function rund(w, h, d, x, y, z, mat) { var m = new T.Mesh(RB ? new RB(w, h, d, 3, Math.min(w, h, d) * 0.3) : new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
    [-1, 1].forEach(function (s) { rund(0.9, WH + 1.6, 1.2, s * (HB + 1.0), WH / 2 - 0.3, WAND - 0.3, holz); rund(0.18, WH + 1.6, 0.18, s * (HB + 0.58), WH / 2 - 0.3, WAND + 0.32, messing); rund(0.18, 0.18, SEITE, s * (HB + 0.32), 1.95, SEITE / 2, messing); });
    rund(2 * HB + 2.9, 1.3, 1.3, 0, WH + 0.95, WAND - 0.35, holz);
    rund(2 * HB + 2.2, 0.14, 0.2, 0, WH + 0.3, WAND + 0.3, messing);
    var schild = new T.Mesh(new T.PlaneGeometry(7.2, 1.0), new T.MeshBasicMaterial({ map: schildBild(), transparent: true, toneMapped: false })); schild.position.set(0, WH + 1.02, WAND + 0.32); scene.add(schild);
    // Birnen rundherum (Lauflicht)
    var pos = [], i;
    for (i = 0; i <= 22; i++) pos.push([-HB - 1.55 + i * (2 * HB + 3.1) / 22, WH + 1.68, WAND + 0.1]);
    for (i = 0; i <= 9; i++) [-1, 1].forEach(function (s) { pos.push([s * (HB + 1.0), 0.1 + i * (WH + 1.2) / 9, WAND + 0.32]); });
    for (i = 0; i <= 18; i++) pos.push([-HB - 0.25 + i * (2 * HB + 0.5) / 18, -0.05, VORN + 0.12]);
    birnenN = pos.length; birnen = new T.InstancedMesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), birnenN);
    var M = new T.Matrix4(); pos.forEach(function (p, j) { M.makeTranslation(p[0], p[1], p[2]); birnen.setMatrixAt(j, M); birnen.setColorAt(j, new T.Color(0xffd27a)); }); birnen.userData.pos = pos; scene.add(birnen);
    // Kleine Sammler links und rechts: fällt eine Münze seitlich herunter, fängt einer sie im Korb und trägt sie weg
    [-1, 1].forEach(function (s) { sammler.push(maennchen(s)); });
    // Funken (beim Gewinnen)
    var fgg = new T.BufferGeometry(); fgg.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(160 * 3), 3)); fgg.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(160 * 3), 3));
    funken = new T.Points(fgg, new T.PointsMaterial({ size: 0.55, map: sternBild(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); funken.frustumCulled = false; scene.add(funken);
    // Schieber
    schieber = { b: welt.createRigidBody(RP.RigidBodyDesc.kinematicPositionBased().setTranslation(0, PH / 2 + 0.01, PMIN - 3)), m: null };
    welt.createCollider(RP.ColliderDesc.cuboid(HB - 0.02, PH / 2, 3).setFriction(0.5), schieber.b);
    var stc = document.createElement("canvas"); stc.width = 256; stc.height = 64; var sg = stc.getContext("2d"); sg.fillStyle = "#fff4dc"; sg.fillRect(0, 0, 256, 64);
    for (var si = 0; si < 9; si++) { sg.fillStyle = si % 2 ? "#c81e3a" : "#f2c14e"; sg.beginPath(); sg.moveTo(si * 32 - 16, 64); sg.lineTo(si * 32 + 8, 64); sg.lineTo(si * 32 + 40, 0); sg.lineTo(si * 32 + 16, 0); sg.closePath(); sg.fill(); }
    var stt = new T.CanvasTexture(stc); stt.colorSpace = T.SRGBColorSpace; stt.wrapS = T.RepeatWrapping; stt.repeat.set(3, 1);
    var schiebMat = new T.MeshStandardMaterial({ map: stt, color: 0xcccccc, roughness: 0.45, metalness: 0.1 }), schiebOben = new T.MeshStandardMaterial({ color: 0xb89a66, roughness: 0.7, metalness: 0.05 });
    schieber.m = new T.Mesh(new T.BoxGeometry((HB - 0.02) * 2, PH, 6), [schiebMat, schiebMat, schiebOben, schiebOben, schiebMat, schiebMat]); schieber.m.castShadow = true; schieber.m.receiveShadow = true; schieber.m.position.set(0, PH / 2 + 0.01, PMIN - 3); scene.add(schieber.m);
    var kante = new T.Mesh(new T.BoxGeometry((HB - 0.02) * 2, 0.08, 0.1), messing); schieber.m.add(kante); kante.position.set(0, PH / 2, 3);
    // Münzen (zwei Instanz-Netze: normal und Gold)
    var geo = new T.CylinderGeometry(R, R, HH * 2, 40, 1), geoG = new T.CylinderGeometry(R * GF, R * GF, HH * 2.6, 44, 1);
    function netz(gold) { var bild = muenzBild(gold), riffel = riffelBild(), seite = new T.MeshStandardMaterial({ color: gold ? 0xffa514 : 0xc4c9cf, roughness: gold ? 0.2 : 0.3, metalness: 1, bumpMap: riffel, bumpScale: 2, emissive: gold ? 0x7a3200 : 0x000000, emissiveIntensity: gold ? 0.5 : 0 }),
      deckel = new T.MeshStandardMaterial({ map: bild, color: gold ? 0xf0a018 : 0xcfd3d8, bumpMap: bild, bumpScale: 1.6, roughness: gold ? 0.36 : 0.4, metalness: gold ? 0.75 : 0.7, emissive: gold ? 0xd96a00 : 0x000000, emissiveIntensity: gold ? 0.45 : 0 });
      var im = new T.InstancedMesh(gold ? geoG : geo, [seite, deckel, deckel], 220); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.castShadow = true; im.receiveShadow = true; im.count = 0; im.frustumCulled = false; scene.add(im); return im; }
    meshN = netz(false); meshG = netz(true);
    for (var i = 0; i < 6; i++) { var pc = new T.Mesh(geo, meshN.material); pc.visible = false; pc.castShadow = true; scene.add(pc); pegCoins.push({ m: pc, an: false }); }
    // Glitzern an der Kante
    var fg = new T.BufferGeometry(); fg.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(60 * 3), 3)); fg.setAttribute("color", new T.Float32BufferAttribute(new Float32Array(60 * 3), 3));
    funkel = new T.Points(fg, new T.PointsMaterial({ size: 0.95, map: sternBild(), vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, sizeAttenuation: true })); funkel.frustumCulled = false; scene.add(funkel);
    // Münzen auf den Tisch
    if (S.coins && S.coins.length > 15) { S.coins.forEach(function (c) { neueMuenze(c[0], c[1], c[2], c[7] === 1, [c[3], c[4], c[5], c[6]], c[7] === 2 ? fotoMesh() : c[7] === 3 ? kisteMesh() : null); }); return; }
    { var n = 0; for (var lage = 0; lage < 3; lage++) for (var z = 4.6; z <= 8.25; z += 1.22) for (var x = -4.25 + ((n++ + lage) % 2) * 0.6; x <= 4.3; x += 1.26) { if (lage === 2 && Math.random() < 0.4) continue; neueMuenze(x + (Math.random() - .5) * 0.2, 0.15 + lage * 0.3, z + (Math.random() - .5) * 0.2 - lage * 0.25, Math.random() < 0.02); } }
    vorlaufen();
  }
  // Frischer Tisch: im Hintergrund „einspielen“, bis er voll ist und die ersten Münzen schon an der Kante liegen
  var stumm = false;
  function wurfDirekt(gold) { var x = SLOTS[Math.floor(Math.random() * 5)] + (Math.random() - .5) * 1.8; x = Math.max(-4.3, Math.min(4.3, x)); var c = neueMuenze(x, 2.5, 2.75, gold, [0.2, 0, 0, 0.98]); c.b.setLinvel({ x: (Math.random() - .5) * 1.5, y: -3, z: 1.6 + Math.random() * 0.5 }, true); return c; }
  function vorlaufen() { stumm = true; for (var i = 0; i < 1500; i++) { if (i % 28 === 0 && i < 1300) wurfDirekt(Math.random() < 0.02); schritt(1 / 60); } stumm = false; }
  /* Foto-Plättchen: ein kleines Bild aus der Familien-Galerie liegt zwischen den Münzen. Fällt es in die Schale, öffnet sich das Foto groß. */
  var fotos = [], FOTO_JEDE = 45, FB = 0.82;
  function fotoBild(bild) { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
    if (bild) { var s = Math.min(bild.width, bild.height); g.drawImage(bild, (bild.width - s) / 2, (bild.height - s) / 2, s, s, 16, 16, 224, 196); }
    else { g.fillStyle = "#38bdf8"; g.fillRect(16, 16, 224, 196); g.fillStyle = "#fff"; g.font = "120px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("📷", 128, 118); }
    g.fillStyle = "#0369a1"; g.font = "900 30px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FOTO", 128, 234); return c; }
  function fotoMesh() { if (!fotos.length) return null; S.fi = ((S.fi || 0) + 1) % fotos.length; var eintrag = fotos[S.fi];
    var tex = new T.CanvasTexture(fotoBild(null)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; var MATT = { roughness: 1, metalness: 0, envMapIntensity: 0.15 };
    var rand = new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9, envMapIntensity: 0.2, emissive: 0x0369a1, emissiveIntensity: 0.15 }), oben = new T.MeshStandardMaterial({ map: tex, color: 0xb8b8b8, roughness: 1, metalness: 0, envMapIntensity: 0.15, emissive: 0x000000, emissiveIntensity: 0, color: 0xd8d8d8 });
    var m = new T.Mesh(new T.BoxGeometry(FB * 2, HH * 3.2, FB * 2), [rand, rand, oben, oben, rand, rand]); m.castShadow = true; m.receiveShadow = true; m.userData.eintrag = eintrag; scene.add(m);
    try { imgUrl(eintrag.foto).then(function (u) { m.userData.url = u; var im = new Image(); im.onload = function () { try { tex.image = fotoBild(im); tex.needsUpdate = true; } catch (e) {} }; im.src = u; }).catch(function () {}); } catch (e) {}
    return m; }
  function fotoGewinn(c) { var e = c.m && c.m.userData.eintrag; if (!e) return; S.b += 3; fanfare();
    var zeig = function (u) { var wer = e.from ? String(e.from).charAt(0).toUpperCase() + String(e.from).slice(1) : "", p = panel("<h3 style=\"font-size:clamp(20px,3vw,28px)\">📷 Ein Foto gewonnen!  +3 Münzen</h3>" + (u ? '<img alt="" src="' + u + '" style="max-width:92%;max-height:48%;border:6px solid #fff;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.5)">' : "") +
        "<p>" + (e.text ? String(e.text).replace(/</g, "&lt;") : "") + (wer ? (e.text ? " – " : "Von ") + wer : "") + '</p><button class="zu" data-v="zu">Weiter spielen</button>'); p.onclick = function (ev) { if (ev.target.closest("button")) panelZu(); }; };
    try { if (window.verlauf) verlauf("spiel", "Münzschieber: Foto gewonnen" + (e.text ? " – " + e.text : "")); } catch (x) {}
    if (c.m.userData.url) zeig(c.m.userData.url); else try { imgUrl(e.foto).then(zeig, function () { zeig(""); }); } catch (x) { zeig(""); } }
  /* ---------- Wissensschatztruhen: fällt eine in die Schale, öffnet sich ein Wissensschatz (Wikipedia, auf Wunsch ein kurzes Video) ---------- */
  var KB = 0.95, KH = 0.5, KISTE_JEDE = 40, kisteMat = null, kistenLeuchten = [];
  function kisteMesh() {
    if (!kisteMat) { var holz = document.createElement("canvas"); holz.width = holz.height = 128; var g = holz.getContext("2d"); g.fillStyle = "#7c2d12"; g.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#6b230d" : "#8a3a16"; g.fillRect(0, i * 14.2, 128, 12); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, i * 14.2 + 12, 128, 2.2); }
      var ht = new T.CanvasTexture(holz); ht.colorSpace = T.SRGBColorSpace;
      kisteMat = { holz: new T.MeshStandardMaterial({ map: ht, roughness: 0.7, metalness: 0.05 }), gold: new T.MeshStandardMaterial({ color: 0xffc83d, roughness: 0.22, metalness: 1, emissive: 0xb86b00, emissiveIntensity: 0.55 }),
        glanz: new T.MeshBasicMaterial({ color: 0xfff3a3, transparent: true, opacity: 0.85 }) }; }
    var gr = new T.Group(), w = KB * 2, d = KB * 1.44, hu = KH * 1.25;
    var unten = new T.Mesh(new T.BoxGeometry(w, hu, d), kisteMat.holz); unten.position.y = -KH + hu / 2; gr.add(unten);
    var deckel = new T.Mesh(new T.CylinderGeometry(d / 2, d / 2, w, 20, 1, false, 0, Math.PI), kisteMat.holz); deckel.rotation.z = Math.PI / 2; deckel.rotation.y = Math.PI / 2; deckel.scale.set(1, 1, 0.62); deckel.position.y = -KH + hu; gr.add(deckel);
    [-0.62, 0, 0.62].forEach(function (x) { var b = new T.Mesh(new T.BoxGeometry(0.13, hu + 0.02, d + 0.04), kisteMat.gold); b.position.set(x * KB, -KH + hu / 2, 0); gr.add(b);
      var bo = new T.Mesh(new T.CylinderGeometry(d / 2 + 0.02, d / 2 + 0.02, 0.13, 20, 1, false, 0, Math.PI), kisteMat.gold); bo.rotation.z = Math.PI / 2; bo.rotation.y = Math.PI / 2; bo.scale.set(1, 1, 0.64); bo.position.set(x * KB, -KH + hu, 0); gr.add(bo); });
    var schloss = new T.Mesh(new T.BoxGeometry(0.3, 0.34, 0.08), kisteMat.gold); schloss.position.set(0, -KH + hu - 0.05, d / 2 + 0.04); gr.add(schloss);
    // Leuchten aus dem Deckelspalt – pulsiert
    var spalt = new T.Mesh(new T.BoxGeometry(w * 0.96, 0.05, d * 0.98), kisteMat.glanz.clone()); spalt.position.y = -KH + hu + 0.01; gr.add(spalt); kistenLeuchten.push(spalt);
    gr.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    gr.userData.kiste = true; scene.add(gr); return gr; }
  var WTHEMEN = ["Erfindung", "Entdeckung", "Komponist", "Maler", "Bildhauer", "Schlacht", "Kaiser", "König", "Planet", "Naturwissenschaftler", "Seefahrer", "Weltwunder", "Bauwerk", "Oper", "Dichter", "Vulkan", "Tierart", "Hanse", "Physiker", "Chemiker", "Expedition", "Pyramide", "Kathedrale", "Sinfonie", "Medizin"];
  var WVORRAT = ["Gutenberg-Bibel", "Kölner Dom", "Elbphilharmonie", "Mondlandung", "Penicillin", "Titanic", "Brandenburger Tor", "Hanse", "Michelangelo", "Johann Sebastian Bach", "Albert Einstein", "Marie Curie", "Wilhelm Conrad Röntgen", "Großer Brand von Hamburg", "Speicherstadt", "Rosetta-Stein", "Chinesische Mauer", "Kolosseum", "Leonardo da Vinci", "Alexander von Humboldt", "Gorch Fock (Schiff, 1958)", "Zugspitze", "Wattenmeer", "Halleyscher Komet", "Neuschwanstein", "Carl Friedrich Gauß", "Robert Koch", "Max Planck", "Ludwig van Beethoven", "Rembrandt van Rijn"];
  function wGesehen() { try { return JSON.parse(localStorage.getItem("mzWissen") || "[]"); } catch (e) { return []; } }
  function wMerk(t) { var l = wGesehen(); l.push(t); try { localStorage.setItem("mzWissen", JSON.stringify(l.slice(-300))); } catch (e) {} }
  function wSumm(titel) { return fetch("https://de.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(titel.replace(/ /g, "_"))).then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) { if (!d.extract || d.type === "disambiguation" || d.extract.length < 160) throw 0; return { titel: d.title, text: d.extract, bild: d.thumbnail && d.thumbnail.source, gross: d.originalimage && d.originalimage.source }; }); }
  function wKI() { var k = ""; try { k = localStorage.getItem("kiKey") || ""; } catch (e) {} if (!k || k === "DEMO") return Promise.reject(0);
    var m = ""; try { m = localStorage.getItem("mzModell") || ""; } catch (e) {} if (!m) return Promise.reject(0);
    var th = WTHEMEN[Math.floor(Math.random() * WTHEMEN.length)];
    return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(k), { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Nenne den genauen Titel EINES deutschen Wikipedia-Artikels für eine gebildete 95-jährige Dame: etwas Bekanntes und Erstaunliches aus dem Bereich „" + th + "“ (Geschichte, Naturwissenschaft, Kunst, Musik, große Ereignisse). Nichts Abseitiges, nichts Grausames, kein lebender Politiker. Nicht: " + wGesehen().slice(-60).join(" | ") + ". Zufall " + Math.floor(Math.random() * 1e6) + ". Antworte nur mit dem Artikeltitel." }] }], generationConfig: { temperature: 1.2 } }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { var t = String(d.candidates[0].content.parts[0].text || "").replace(/[„“"*\n]/g, "").trim(); if (!t || wGesehen().indexOf(t) > -1) throw 0; return wSumm(t); }); }
  function wSuche() { var th = WTHEMEN[Math.floor(Math.random() * WTHEMEN.length)];
    return fetch("https://de.wikipedia.org/w/api.php?format=json&origin=*&action=query&list=search&srnamespace=0&srlimit=20&srsort=random&srsearch=" + encodeURIComponent('incategory:"Wikipedia:Exzellent" ' + th))
      .then(function (r) { return r.json(); }).then(function (d) { var alt = wGesehen(), l = ((d.query && d.query.search) || []).filter(function (h) { return alt.indexOf(h.title) < 0 && h.wordcount > 4000 && !/^Liste/.test(h.title); }); if (!l.length) throw 0; return wSumm(l[0].title); }); }
  function wVorrat() { var alt = wGesehen(), l = WVORRAT.filter(function (t) { return alt.indexOf(t) < 0; }); if (!l.length) l = WVORRAT; return wSumm(l[Math.floor(Math.random() * l.length)]); }
  /* Der Wissensschatz öffnet sich als kleine Karte am Rand – sie fällt erst aus der Truhe und gleitet dann an die Seite; das Spiel läuft weiter */
  var karteOffen = false;
  function karte(html) { var k = wrap.querySelector(".mzkarte"); if (!k) { k = document.createElement("div"); k.className = "mzkarte"; wrap.appendChild(k); } if (!karteOffen) { karteOffen = true; groesse(); }
    k.innerHTML = '<button class="mzkzu" data-v="zu" aria-label="Schließen">✕</button>' + html; if (!k.classList.contains("auf")) { k.classList.remove("auf"); void k.offsetWidth; k.classList.add("auf"); } return k; }
  function karteZu() { var k = wrap && wrap.querySelector(".mzkarte"); if (!k) return; liesStop(); k.classList.add("weg"); setTimeout(function () { k.remove(); karteOffen = false; groesse(); }, 420); }
  function kisteGewinn() { S.b += 3; fanfare(); hud();
    karte('<small class="mzkk">🧰 Wissensschatz · +3 Münzen</small><p>Die Truhe geht auf …</p>').onclick = function (e) { if (e.target.closest("[data-v=zu]")) karteZu(); };
    wKI().catch(wSuche).catch(wVorrat).then(function (w) { wMerk(w.titel); try { if (window.verlauf) verlauf("spiel", "Münzschieber: Wissensschatz – " + w.titel); } catch (x) {}
      var satz = w.text.match(/[^.!?]+[.!?]+/g) || [w.text], kurz = satz.slice(0, 3).join(" ").trim();
      var k = karte('<small class="mzkk">🧰 Wissensschatz · +3 Münzen</small><h4>' + esc(w.titel) + "</h4>" + (w.bild ? '<img alt="" src="' + w.bild + '">' : "") + "<p>" + esc(kurz) + "</p>" +
        '<div class="mzkkn"><button data-v="lies">🔊 Vorlesen</button><button data-v="video">▶ Video</button></div>');
      k.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var v = b.getAttribute("data-v");
        if (v === "lies") { if (b.classList.contains("mzstopp")) liesStop(); else vorlesen(w.titel + ". " + kurz, function () {}); }
        else if (v === "video") { karteZu(); try { search(w.titel.replace(/\s*\(.*\)$/, "") + " Doku kurz erklärt", w.titel, 60, true); } catch (x) {} }
        else karteZu(); };
    }).catch(function () { karte('<small class="mzkk">🧰 Wissensschatz · +3 Münzen</small><p>Die Truhe klemmt gerade – beim nächsten Mal klappt es.</p>').onclick = karteZu; }); }
  function entfernen(i) { var c = muenzen[i]; if (c.m) { scene.remove(c.m); if (c.k) c.m.traverse(function (o) { var j = kistenLeuchten.indexOf(o); if (j > -1) kistenLeuchten.splice(j, 1); }); try { c.m.material[2].map.dispose(); c.m.geometry.dispose(); } catch (e) {} } welt.removeRigidBody(c.b); muenzen.splice(i, 1); }
  function neueMuenze(x, y, z, gold, q, foto) {
    var d = RP.RigidBodyDesc.dynamic().setTranslation(x, y, z).setLinearDamping(0.25).setAngularDamping(0.7); if (q) d.setRotation({ x: q[0], y: q[1], z: q[2], w: q[3] });
    var b = welt.createRigidBody(d); welt.createCollider((foto && foto.userData.kiste ? RP.ColliderDesc.cuboid(KB, KH, KB * 0.72) : foto ? RP.ColliderDesc.cuboid(FB, HH * 1.6, FB) : RP.ColliderDesc.cylinder(gold ? HH * 1.3 : HH, gold ? R * GF : R)).setFriction(0.36).setRestitution(0.12).setDensity(2), b);
    var c = { b: b, g: !!gold && !foto }; if (foto) { if (foto.userData.kiste) c.k = true; else c.f = true; c.m = foto; } muenzen.push(c); return c; }

  /* ---------- Einwerfen: durchs Nagelbrett ---------- */
  var letzterWurf = 0;
  function einwerfen(slot) {
    if (!welt || Date.now() - letzterWurf < 330) return; ctx();
    if (S.b <= 0) { verdienen(true); return; }
    letzterWurf = Date.now(); S.b--; S.wurf++; if (runde) { runde.w++; if (gruen()) runde.gr++; if (S.b <= 0) runde.leer++; tat(); } var gold = S.wurf % GOLD_JEDE === 0, fm = !gold && S.wurf % FOTO_JEDE === 22 && muenzen.filter(function (c) { return c.f; }).length < 2 ? fotoMesh() : null;
    if (!gold && !fm && S.wurf % KISTE_JEDE === 12 && muenzen.filter(function (c) { return c.k; }).length < 1) fm = kisteMesh();
    if (gruen()) ziel("takt", 1);
    var x = SLOTS[slot], weg = [[x, SLOT_Y]];
    REIHEN.forEach(function (y) { x += (Math.random() < 0.5 ? -1 : 1) * 0.45; x = Math.max(-4.3, Math.min(4.3, x)); weg.push([x, y]); });
    weg.push([x + (Math.random() - .5) * 0.3, 2.5]);
    var pc = pegCoins.filter(function (p) { return !p.an; })[0];
    if (!pc) { neueMuenze(x, 2.7, 2.75, gold, null, fm).b.setLinvel({ x: 0, y: -2, z: 1.3 }, true); }
    else { pc.an = true; pc.t = 0; pc.weg = weg; pc.gold = gold; pc.fm = fm; if (fm) fm.visible = true; pc.m.material = (gold ? meshG : meshN).material; pc.m.scale.setScalar(gold ? GF : 1); pc.m.visible = !fm; pc.schritt = -1; }
    klink(2700, 0.05, 0.2); hud(); knopfBlitz(slot);
  }
  function pegSchritt(dt) { pegCoins.forEach(function (p) { if (!p.an) return; p.t += dt / 0.19; var i = Math.floor(p.t), f = p.t - i;
    if (i >= p.weg.length - 1) { p.an = false; p.m.visible = false; var e = p.weg[p.weg.length - 1], c = neueMuenze(e[0], e[1], 2.75, p.gold, [0.2, 0, 0, 0.98], p.fm); p.fm = null;
      c.b.setLinvel({ x: (Math.random() - .5) * 1.5, y: -3, z: 1.6 + Math.random() * 0.5 }, true); c.b.setAngvel({ x: -1.5, y: (Math.random() - .5) * 6, z: (Math.random() - .5) * 1.5 }, true); c.neu = Date.now(); return; }
    if (i !== p.schritt) { p.schritt = i; if (i > 0) klink(3000 + Math.random() * 500, 0.035, 0.12); }
    var a = p.weg[i], b = p.weg[i + 1], pm = p.fm || p.m; pm.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f * f + Math.sin(f * Math.PI) * 0.12, WAND + 0.36); pm.rotation.set(Math.PI / 2, 0, p.fm ? Math.sin(p.t * 2) * 0.4 : p.t * 1.7); }); }

  /* ---------- Stufen: jede gewonnene Münze bringt Punkte; neue Stufe = neuer Saal (Tischfarbe) + Geschenk ---------- */
  var STUFEN = [[0, "Kleiner Saal", 0x1f7a4d, 0xffffff], [25, "Blauer Saal", 0x1d4ed8, 0xbcd0ff], [60, "Roter Salon", 0x9f1239, 0xffd0d8], [110, "Sternensaal", 0x1e1b4b, 0xd8c8ff], [180, "Smaragdsaal", 0x047857, 0xc8ffe4],
    [270, "Purpursaal", 0x6b21a8, 0xf0d0ff], [380, "Kupfersaal", 0x9a3412, 0xffd8b8], [520, "Silbersaal", 0x475569, 0xf0f4f8], [700, "Goldener Saal", 0x854d0e, 0xfff0b0], [950, "Königssaal", 0x7f1d1d, 0xffe08a]];
  function stufeVon(p) { var i = 0; while (i + 1 < STUFEN.length && p >= STUFEN[i + 1][0]) i++; if (p >= STUFEN[STUFEN.length - 1][0]) i = STUFEN.length - 1 + Math.floor((p - STUFEN[STUFEN.length - 1][0]) / 300); return i; }
  function stufeDaten(i) { var j = Math.min(i, STUFEN.length - 1), ab = i < STUFEN.length ? STUFEN[i][0] : STUFEN[STUFEN.length - 1][0] + (i - STUFEN.length + 1) * 300, nx = i + 1 < STUFEN.length ? STUFEN[i + 1][0] : ab + 300;
    return { nr: i + 1, name: STUFEN[j][1] + (i >= STUFEN.length ? " " + (i - STUFEN.length + 2) : ""), filz: STUFEN[j][2], wand: STUFEN[j][3], ab: ab, bis: nx }; }
  function stufeAussehen() { var d = stufeDaten(stufeVon(S.pkt || 0)); if (filzMat) filzMat.color.setHex(d.filz).lerp(new T.Color(0xffffff), 0.0).multiplyScalar(1.6); if (brettMat) brettMat.color.setHex(d.wand); }
  function stufeZeigen(d, gesch) { if (!wrap) return; var h = wrap.querySelector(".mzstufeneu"); if (!h) { h = document.createElement("div"); h.className = "mzstufeneu"; wrap.querySelector(".mzbuehne").appendChild(h); }
    h.innerHTML = "<small>⬆ Neue Stufe</small><b>Stufe " + d.nr + " · " + d.name + "</b><span>+" + gesch + " Münzen Geschenk</span>"; h.classList.remove("on"); void h.offsetWidth; h.classList.add("on");
  }
  function punkte(n) { var alt = stufeVon(S.pkt || 0); S.pkt = (S.pkt || 0) + n; var neu = stufeVon(S.pkt);
    if (neu > alt) { var d = stufeDaten(neu), gesch = 5 + neu * 3; S.b += gesch; stufeAussehen(); fanfare(); kamWackel = 1.6;
      for (var k = 0; k < 5; k++) funkenWurf(-4 + k * 2, 24, [1, 0.85, 0.4]);
      setTimeout(function () { stufeZeigen(d, gesch); }, 500);
      try { if (window.verlauf) verlauf("spiel", "Münzschieber: Stufe " + d.nr + " erreicht – " + d.name); } catch (x) {} if (runde) runde.st = d.nr; }
    hud(); }
  /* ---------- Gewinnen, Kombos, Ziele ---------- */
  var kette = 0, ketteZeit = 0, zaehl = { vorn: 0, seite: 0 }, ZIELE = [
    { t: "8 Münzen über die Kante schieben", a: "gewinn", n: 8, l: 2 }, { t: "10-mal im grünen Moment einwerfen", a: "takt", n: 10, l: 2 }, { t: "Eine Kombo schaffen (4 Münzen kurz nacheinander)", a: "kombo", n: 1, l: 2 },
    { t: "15 Münzen über die Kante schieben", a: "gewinn", n: 15, l: 3 }, { t: "Eine Goldmünze herunterschieben", a: "gold", n: 1, l: 3 }, { t: "15-mal im grünen Moment einwerfen", a: "takt", n: 15, l: 3 },
    { t: "25 Münzen über die Kante schieben", a: "gewinn", n: 25, l: 4 }, { t: "Zwei Kombos schaffen", a: "kombo", n: 2, l: 3 }];
  function ziel(art, n) { var z = ZIELE[S.ziel.i % ZIELE.length]; if (z.a !== art || !n) return; S.ziel.p += n;
    if (S.ziel.p >= z.n) { S.ziel.i++; S.ziel.p = 0; S.b += z.l; fanfare(); mitte("🎯 Ziel geschafft!  +" + z.l + " Münzen"); } hud(); }
  function gewonnen(c, p) {
    zaehl.vorn++; if (stumm) return;
    kette = sim - ketteZeit < 1.6 ? kette + 1 : 1; ketteZeit = sim; if (runde) { runde.g++; if (c.g) runde.go++; if (c.f) runde.fo++; if (c.k) runde.ki = (runde.ki || 0) + 1; }
    var bonus = kette === 4 ? 1 : kette === 8 ? 2 : 0, mal = bonus ? 2 : 1, w = (c.g ? GOLDWERT : 1) + bonus;   // Kombo: 4 Münzen kurz nacheinander = +1 dazu, 8 = +2
    if (bonus) { mitte(kette === 4 ? "Kombo!  +1 dazu" : "Riesen-Kombo!  +2 dazu"); ziel("kombo", kette === 4 ? 1 : 0); }
    S.b += w; S.heute += w; if (S.heute > S.rekord) S.rekord = S.heute; punkte(w);
    ziel("gewinn", 1); if (c.f) { mitte("📷 Foto gewonnen!"); fotoGewinn(c); } if (c.k) { mitte("🧰 Wissensschatz!"); kisteGewinn(); } if (c.g) { ziel("gold", 1); mitte("⭐ Goldmünze!  +" + w); }
    gewinnTon(c.g, Math.min(5, kette - 1)); plus(p, "+" + w, c.g || mal > 1); hud();
    funkenWurf(p.x, c.g || c.f || c.k ? 34 : 12, c.k ? [1, 0.75, 0.3] : c.f ? [0.5, 0.85, 1] : [1, 0.85, 0.4]); if (c.g || c.f || c.k || bonus) kamWackel = 1.1;
  }
  function verloren(p) { if (!wrap) return; var v = new T.Vector3(p.x > 0 ? HB + 0.4 : -HB - 0.4, 0.2, Math.min(VORN, Math.max(SEITE, p.z))).project(camera), e = document.createElement("div"); e.className = "mzplus weg"; e.textContent = "🧺";
    e.style.left = ((v.x + 1) / 2 * 100) + "%"; e.style.top = ((1 - v.y) / 2 * 100) + "%"; wrap.querySelector(".mzbuehne").appendChild(e); setTimeout(function () { e.remove(); }, 1200); }
  /* ---------- Sammler-Männchen ---------- */
  var sammler = [];
  function maennchen(seite) {
    var farben = seite < 0 ? [0x2563eb, 0xfacc15] : [0x16a34a, 0xdc2626], g = new T.Group(), haut = new T.MeshStandardMaterial({ color: 0xf2c6a0, roughness: 0.7 });
    var koerper = new T.Mesh(T.CapsuleGeometry ? new T.CapsuleGeometry(0.26, 0.42, 4, 10) : new T.CylinderGeometry(0.26, 0.26, 0.9, 10), new T.MeshStandardMaterial({ color: farben[0], roughness: 0.55 })); koerper.position.y = 0.55; g.add(koerper);
    var kopf = new T.Mesh(new T.SphereGeometry(0.22, 16, 12), haut); kopf.position.y = 1.18; g.add(kopf);
    var hut = new T.Mesh(new T.CylinderGeometry(0.13, 0.24, 0.22, 14), new T.MeshStandardMaterial({ color: farben[1], roughness: 0.5 })); hut.position.y = 1.42; g.add(hut);
    [-0.08, 0.08].forEach(function (x) { var a = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshBasicMaterial({ color: 0x111111 })); a.position.set(x, 1.22, 0.2); g.add(a); });
    var beine = new T.Mesh(new T.BoxGeometry(0.34, 0.24, 0.2), new T.MeshStandardMaterial({ color: 0x3f2a1d })); beine.position.y = 0.12; g.add(beine);
    var korb = new T.Group(), weide = new T.MeshStandardMaterial({ color: 0xb7793a, roughness: 0.9 });
    var kb = new T.Mesh(new T.CylinderGeometry(0.42, 0.3, 0.36, 16, 1, true), weide); kb.material.side = T.DoubleSide; korb.add(kb);
    var boden = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.04, 16), weide); boden.position.y = -0.17; korb.add(boden);
    var henkel = new T.Mesh(new T.TorusGeometry(0.36, 0.035, 6, 20, Math.PI), weide); henkel.position.y = 0.16; korb.add(henkel);
    var inhalt = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.05, 16), new T.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.35, metalness: 0.8 })); inhalt.visible = false; korb.add(inhalt);
    korb.position.set(0, 0.85, 0.42); g.add(korb);
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    var heim = { x: seite * (HB + 0.72), y: -0.6, z: VORN + 0.35 };
    g.position.set(heim.x, heim.y, heim.z); g.rotation.y = 0; g.scale.setScalar(1.05); scene.add(g);
    return { g: g, s: seite, heim: heim, korb: korb, inhalt: inhalt, n: 0, q: [], ziel: null, bueck: 0, ruhe: 0, weg: 0, t: Math.random() * 5 }; }
  function sammlerMelden(c, p) { var m = sammler.filter(function (x) { return x.s === (p.x > 0 ? 1 : -1); })[0]; if (m) m.q.push(c); }
  function sammlerSchritt(dt) { sammler.forEach(function (m) { m.t += dt; var g = m.g, zx = m.heim.x, zz = m.heim.z, laeuft = false;
      m.q = m.q.filter(function (c) { return muenzen.indexOf(c) > -1; });
      if (m.weg) { m.weg += dt; var ph = m.weg;   // voller Korb: nach vorn raus, kurz weg, leer zurück
        if (ph < 1.3) { zz = m.heim.z + ph * 2.4; laeuft = true; } else if (ph < 2.3) { zz = m.heim.z + 3.1; g.visible = false; m.n = 0; m.inhalt.visible = false; } else if (ph < 3.5) { g.visible = true; zz = m.heim.z + 3.1 - (ph - 2.3) * 2.6; laeuft = true; } else { m.weg = 0; m.ruhe = 0; } }
      else if (m.bueck > 0) { m.bueck += dt; zx = g.position.x; zz = g.position.z;   // bücken, aufheben, in den Korb
        if (m.bueck > 0.35 && m.ziel) { var k = muenzen.indexOf(m.ziel); if (k > -1) entfernen(k); m.ziel = null; m.n++; m.inhalt.visible = true; m.inhalt.position.y = Math.min(0.12, -0.12 + m.n * 0.05); klink(1500, 0.05, 0.25); }
        if (m.bueck > 0.75) { m.bueck = 0; if (m.n >= 3) m.weg = 0.01; } }
      else if (m.ziel || m.q.length) { if (!m.ziel) m.ziel = m.q.shift(); var p = m.ziel.b.translation();
        zx = Math.max(HB + 0.25, Math.min(HB + 1.05, Math.abs(p.x))) * m.s; zz = p.z - 0.45; laeuft = true;
        if (Math.abs(g.position.z - zz) < 0.12 && Math.abs(g.position.x - zx) < 0.15) { m.bueck = 0.01; laeuft = false; } m.ruhe = 0; }
      else { m.ruhe += dt; if (m.n > 0 && m.ruhe > 5) m.weg = 0.01; laeuft = Math.abs(g.position.z - zz) > 0.1; }
      var vz = zz - g.position.z, vx = zx - g.position.x, schritt = Math.min(1, dt * 2.6 / Math.max(0.001, Math.hypot(vx, vz)));
      g.position.x += vx * Math.min(1, schritt * 1.5); g.position.z += vz * schritt;
      var hops = laeuft ? Math.abs(Math.sin(m.t * 13)) * 0.1 : Math.abs(Math.sin(m.t * 2)) * 0.015;
      g.position.y = m.heim.y + hops; g.rotation.z = laeuft ? Math.sin(m.t * 13) * 0.1 : 0;
      g.rotation.x = m.bueck > 0 ? Math.sin(Math.min(1, m.bueck / 0.75) * Math.PI) * 0.7 : 0;
      var blick = Math.abs(vz) > 0.05 || Math.abs(vx) > 0.05 ? Math.atan2(vx, vz) : 0; g.rotation.y += (blick - g.rotation.y) * Math.min(1, dt * 8);
      m.korb.rotation.z = m.bueck > 0 ? 0.3 : 0; }); }
  function funkenWurf(x, n, farbe) { for (var i = 0; i < n; i++) funkenV.push({ p: [x + (Math.random() - .5) * 0.8, -0.6, VORN + 0.4], v: [(Math.random() - .5) * 0.12, 0.08 + Math.random() * 0.16, 0.02 + Math.random() * 0.06], l: 0.8 + Math.random() * 0.6, c: farbe }); }
  function plus(p, txt, gross) { if (!wrap) return; var v = new T.Vector3(p.x, -1.6, VORN + 1.4).project(camera), e = document.createElement("div"); e.className = "mzplus" + (gross ? " gr" : ""); e.textContent = txt;
    e.style.left = ((v.x + 1) / 2 * 100) + "%"; e.style.top = ((1 - v.y) / 2 * 100) + "%"; wrap.querySelector(".mzbuehne").appendChild(e); setTimeout(function () { e.remove(); }, 1200);
    var b = wrap.querySelector(".mzboerse"); if (b) { b.classList.remove("hops"); void b.offsetWidth; b.classList.add("hops"); } }
  function mitte(t) { if (!wrap) return; var h = wrap.querySelector(".mzmitte"); h.textContent = t; h.classList.remove("on"); void h.offsetWidth; h.classList.add("on"); }

  /* ---------- Schleife ---------- */
  var kipp = 0, M4 = null, P3 = null, Q4 = null, S3 = null;
  function schritt(dt) {
    sim += dt; kipp = (kipp + 1) % 20; var z = pz(sim); schieber.b.setNextKinematicTranslation({ x: 0, y: PH / 2 + 0.01, z: z - 3 }); welt.step();
    for (var i = muenzen.length - 1; i >= 0; i--) { var c = muenzen[i], p = c.b.translation();
      if (c.won) { if (sim - c.won > 1.7 || p.y < -6) entfernen(i); }
      else if (p.y < -1.2 && p.z > VORN - 0.2 && Math.abs(p.x) < HB + 0.3) { c.won = sim; gewonnen(c, p); }
      else if (!c.amRand && p.y < 0.35 && Math.abs(p.x) > HB + 0.15 && p.z > SEITE - 0.5) { c.amRand = 1; zaehl.seite++; if (stumm) { entfernen(i); continue; } sammlerMelden(c, p); }
      else if (p.y < -3.5) { if (!c.amRand) zaehl.seite++; entfernen(i); }
      else if (kipp === 0 && !c.neu) { var q = c.b.rotation(), uy = 1 - 2 * (q.x * q.x + q.z * q.z), v = c.b.linvel(); if (Math.abs(uy) < 0.8 && v.x * v.x + v.y * v.y + v.z * v.z < 0.6) { c.b.applyImpulse({ x: (Math.random() - .5) * 0.25, y: 0.05, z: 0.3 }, true); c.b.applyTorqueImpulse({ x: (Math.random() - .5) * 0.12, y: 0, z: (Math.random() - .5) * 0.12 }, true); } }
      else if (c.neu && Date.now() - c.neu > 260) { c.neu = 0; klink(2100 + Math.random() * 500, 0.06, 0.3); } }
  }
  function zeichnen() {
    if (!M4) { M4 = new T.Matrix4(); P3 = new T.Vector3(); Q4 = new T.Quaternion(); S3 = new T.Vector3(1, 1, 1); }
    var sp = schieber.b.translation(); schieber.m.position.set(sp.x, sp.y, sp.z);
    var n = 0, g = 0, fp = funkel.geometry.attributes.position.array, fc = funkel.geometry.attributes.color.array, k = 0, t = performance.now() / 1000;
    for (var i = 0; i < muenzen.length; i++) { var c = muenzen[i], p = c.b.translation(), q = c.b.rotation(); P3.set(p.x, p.y, p.z); Q4.set(q.x, q.y, q.z, q.w); M4.compose(P3, Q4, S3);
      if (c.m) { c.m.position.copy(P3); c.m.quaternion.copy(Q4); } else if (c.g) meshG.setMatrixAt(g++, M4); else meshN.setMatrixAt(n++, M4);
      // kurz vorm Fallen: funkeln (Münze ragt schon über die Kante)
      if (k < 60 && ((p.z > VORN - R * 0.55 && p.y > -0.3 && p.y < 1.2) || ((c.g || c.f || c.k) && Math.sin(t * 2.2 + i) > 0.2))) { var h = 0.35 + 0.2 * Math.sin(t * 2.5 + i * 1.7); fp[k * 3] = p.x + Math.sin(t * 3 + i) * 0.2; fp[k * 3 + 1] = p.y + 0.25; fp[k * 3 + 2] = p.z + 0.25; fc[k * 3] = h * 0.8; fc[k * 3 + 1] = h * 0.7; fc[k * 3 + 2] = h * 0.35; k++; } }
    var puls = 0.45 + 0.4 * Math.sin(t * 4); kistenLeuchten.forEach(function (sp) { sp.material.opacity = puls; });
    meshN.count = n; meshG.count = g; meshN.instanceMatrix.needsUpdate = true; meshG.instanceMatrix.needsUpdate = true;
    funkel.geometry.setDrawRange(0, k); funkel.geometry.attributes.position.needsUpdate = true; funkel.geometry.attributes.color.needsUpdate = true;
    // Lauflicht: läuft ruhig, bei Gewinn kurz schnell und bunt
    if (birnen) { var farbe = new T.Color(), pz_ = birnen.userData.pos; for (var b = 0; b < birnenN; b++) { var vorn = pz_[b][2] > VORN - 1, h;   // ruhig: vorn gleichmäßig, sonst ganz sanftes, langsames Wandern
        if (vorn) h = 1.0; else h = 1.0 + 0.45 * Math.sin(t * 1.2 - b * 0.35); if (kamWackel > 0) h += 0.5 * kamWackel; farbe.setHex(0xffd27a).multiplyScalar(h); birnen.setColorAt(b, farbe); } birnen.instanceColor.needsUpdate = true; }
    // Funken fliegen
    if (funken) { var fpp = funken.geometry.attributes.position.array, fcc = funken.geometry.attributes.color.array, nf = 0; funkenV = funkenV.filter(function (f) { f.l -= 1 / 60; return f.l > 0; });
      funkenV.forEach(function (f) { f.v[1] -= 0.012; f.p[0] += f.v[0]; f.p[1] += f.v[1]; f.p[2] += f.v[2]; if (nf < 160) { fpp[nf * 3] = f.p[0]; fpp[nf * 3 + 1] = f.p[1]; fpp[nf * 3 + 2] = f.p[2]; var h = Math.min(1, f.l * 1.5); fcc[nf * 3] = f.c[0] * h; fcc[nf * 3 + 1] = f.c[1] * h; fcc[nf * 3 + 2] = f.c[2] * h; nf++; } });
      funken.geometry.setDrawRange(0, nf); funken.geometry.attributes.position.needsUpdate = true; funken.geometry.attributes.color.needsUpdate = true; }
    // Kamera atmet ganz leicht; bei Gewinn ein sanftes Nicken zur Kante
    kamWackel = Math.max(0, kamWackel - 1 / 60); var nick = Math.sin(Math.min(1, kamWackel / 0.9) * Math.PI) * 0.45;
    camera.position.set(Math.sin(t * 0.25) * 0.22, 12.8 - nick, 22.5 - nick * 1.4); camera.lookAt(0, 1.35 - nick * 0.3, 5.9);
    if (composer && !sparsam) composer.render(); else renderer.render(scene, camera);
  }
  function aktiv() { return !!(wrap && document.body.contains(wrap) && wrap.offsetParent); }
  var gesichert = 0;
  function schleife(jetzt) {
    if (!aktiv()) { raf = 0; sichern(); rundeEnde(); return; }
    var dt = Math.min(0.1, (jetzt - (letzt || jetzt)) / 1000); letzt = jetzt; akku += dt; var n = 0;
    var pause = wrap.querySelector(".mzpanel").classList.contains("on");   // solange ein Fenster offen ist, steht der Tisch still
    while (!pause && akku >= 1 / 60 && n < 3) { schritt(1 / 60); akku -= 1 / 60; n++; } if (akku > 0.1) akku = 0;
    pegSchritt(dt); sammlerSchritt(dt); zeichnen(); ampel();
    // zu langsam? Dann ohne Schatten und in einfacher Auflösung (ältere iPads)
    if (!sparsam && dt > 0) { bildZeit.push(dt); if (bildZeit.length >= 120) { var m = bildZeit.reduce(function (a, b) { return a + b; }, 0) / bildZeit.length; bildZeit = []; if (m > 0.03 && composer) { composer = null; } else if (m > 0.03) { sparsam = true; renderer.shadowMap.enabled = false; scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (x) { x.needsUpdate = true; }); }); renderer.setPixelRatio(1); groesse(); } } }
    if (Date.now() - gesichert > 5000) { gesichert = Date.now(); sichern(); }
    raf = requestAnimationFrame(schleife);
  }

  /* ---------- Oberfläche ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".mz3{max-width:980px;margin:0 auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}" +
    ".mzkopf{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 2px 8px}.mzboerse{background:#fef3c7;border:2px solid #f59e0b;border-radius:16px;padding:4px 16px;font-size:24px;white-space:nowrap}.mzboerse b{font-size:36px}" +
    ".mzboerse.hops{animation:mzh .35s}@keyframes mzh{40%{transform:scale(1.18)}}.mzboerse.leer{background:#fee2e2;border-color:#dc2626}" +
    ".mzheute{font-size:20px;opacity:.85;flex:1;min-width:150px}.mzheute b{font-size:26px}" +
    ".mzklassik{border:0;border-radius:16px;background:#7c3aed;color:#fff;font:800 18px/1.1 system-ui,sans-serif;padding:12px 14px;cursor:pointer}.mzklassik.an{background:#fde047;color:#3b0764;box-shadow:0 0 0 3px #7c3aed inset}" +
    ".mzverd{border:0;border-radius:16px;background:#0f766e;color:#fff;font:800 22px/1.1 system-ui,sans-serif;padding:14px 18px;cursor:pointer}" +
    ".mzstufe{background:linear-gradient(135deg,#7c2d12,#b45309);color:#fff;border-radius:14px;padding:5px 12px 7px;min-width:118px;font:700 14px/1.1 system-ui,sans-serif}.mzstufe b{display:block;font-size:20px}.mzstufe small{display:block;opacity:.9}.mzstufe i{display:block;height:7px;border-radius:4px;background:rgba(255,255,255,.3);margin-top:4px;overflow:hidden}.mzstufe i u{display:block;height:100%;background:#fde047;border-radius:4px;transition:width .4s}" +
    ".mzziel{flex:1;min-width:150px;background:#eef2ff;border-radius:14px;padding:6px 12px 8px;font:700 clamp(14px,1.9vw,18px)/1.2 system-ui,sans-serif}.mzziel i{display:block;height:8px;border-radius:4px;background:#c7d2fe;margin-top:5px;overflow:hidden}.mzziel i u{display:block;height:100%;background:#4f46e5;border-radius:5px;transition:width .4s}" +
    ".mzbuehne{transition:margin .4s;position:relative;border-radius:24px;overflow:hidden;background:radial-gradient(ellipse at 50% 20%,#4a1530,#12060e 72%);box-shadow:0 12px 34px rgba(0,0,0,.35);min-height:240px}.mzbuehne canvas{display:block;width:100%;height:100%;cursor:pointer}" +
    ".mzslot{position:absolute;top:5px;transform:translate(-50%,-100%);border:2px solid #fff;border-radius:10px;background:rgba(71,85,105,.92);color:#fff;font:800 clamp(11px,1.5vw,14px)/1.05 system-ui,sans-serif;text-align:center;padding:4px 5px 2px;width:auto!important;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.4);transition:background .25s,transform .1s}" +
    ".mzslot small{display:block;font-size:1.1em;line-height:.9}.mzslot.jetzt{background:#16a34a;animation:mzp 1s ease-in-out infinite}.mzslot.blitz{transform:translate(-50%,-94%) scale(.92)}" +
    "@keyframes mzp{50%{box-shadow:0 0 0 7px rgba(34,197,94,.45),0 4px 12px rgba(0,0,0,.4)}}" +
    ".mzstufeneu{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.8);z-index:5;background:rgba(30,10,20,.82);border:3px solid #fde047;border-radius:20px;padding:12px 26px;color:#fff;text-align:center;opacity:0;pointer-events:none;font-family:system-ui,sans-serif;box-shadow:0 0 40px rgba(250,204,21,.45)}.mzstufeneu small{display:block;color:#fde047;font-weight:800;font-size:18px}.mzstufeneu b{display:block;font-size:clamp(24px,4vw,38px);font-weight:900;margin:2px 0}.mzstufeneu span{display:block;font-size:18px;opacity:.9}.mzstufeneu.on{animation:mzsn 4.2s ease-out}@keyframes mzsn{8%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}14%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}" +
    ".mz3{position:relative}.mzkarte{position:absolute;overflow:auto;z-index:4;background:linear-gradient(180deg,#fffaf0,#f6e7c8);color:#2b1a0d;border:4px solid #f2c14e;border-radius:18px;padding:12px 14px 12px;box-shadow:0 10px 30px rgba(0,0,0,.5);font-family:system-ui,sans-serif}" +
    ".mzkarte.auf{animation:mzka .9s cubic-bezier(.3,1.3,.5,1)}@keyframes mzka{0%{transform:translate(-80%,85%) scale(.15) rotate(-14deg);opacity:0}35%{transform:translate(-60%,25%) scale(.4) rotate(9deg);opacity:1}100%{transform:none}}.mzkarte.weg{transition:transform .4s,opacity .4s;transform:translateX(120%);opacity:0}" +
    ".mzkarte h4{margin:4px 30px 6px 0;font:900 clamp(18px,2.4vw,24px)/1.15 Georgia,serif}.mzkarte p{margin:6px 0;font-size:clamp(14px,1.8vw,17px);line-height:1.35}.mzkarte img{display:block;width:100%;max-height:130px;object-fit:cover;border-radius:10px;border:3px solid #f2c14e}" +
    ".mzkk{display:block;font-weight:800;color:#9a3412;font-size:14px;margin-right:30px}.mzkzu{position:absolute;top:6px;right:6px;width:36px;height:36px;border-radius:50%;border:0;background:#7c2d12;color:#fff;font:900 18px system-ui;cursor:pointer}" +
    ".mzkkn{display:flex;gap:8px;margin-top:8px}.mzkkn button{flex:1;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:800 clamp(14px,1.8vw,17px) system-ui;padding:10px 6px;cursor:pointer}.mzkkn button+button{background:#dc2626}.mzkkn button.mzstopp{background:#b91c1c;animation:mzst 1.6s ease-in-out infinite}@keyframes mzst{50%{opacity:.75}}" +
    ".mzinfo{position:absolute;transform:translate(-50%,-50%);font:800 clamp(11px,1.6vw,15px) system-ui,sans-serif;padding:3px 9px;border-radius:9px;pointer-events:none;white-space:nowrap}.mzinfo.gw{background:#fde047;color:#3b2a00}.mzinfo.vl{background:#dc2626;color:#fff}" +
    ".mzplus{position:absolute;transform:translate(-50%,-50%);font:900 34px system-ui;color:#fff;text-shadow:0 2px 6px #000;pointer-events:none;animation:mzpl 1.2s ease-out forwards}.mzplus.gr{font-size:52px;color:#fde047}.mzplus.weg{color:#f87171;font-size:30px}@keyframes mzpl{to{transform:translate(-50%,-260%);opacity:0}}" +
    ".mzmitte{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) scale(.7);font:900 clamp(26px,5vw,48px) system-ui;color:#fde047;text-shadow:0 3px 12px #000,0 0 30px rgba(250,204,21,.6);opacity:0;pointer-events:none;white-space:nowrap}.mzmitte.on{animation:mzm 1.8s ease-out}@keyframes mzm{12%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}70%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0}}" +
    ".mzlade{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:700 26px system-ui;text-align:center;padding:20px}" +
    ".mzpanel{position:absolute;inset:0;z-index:6;background:rgba(15,12,35,.93);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:safe center;gap:8px;padding:10px 14px;overflow:auto;text-align:center}.mzpanel.on{display:flex}" +
    ".mzpanel h3{font-size:clamp(24px,4vw,34px);margin:0}.mzpanel p{font-size:clamp(18px,2.6vw,24px);margin:0;opacity:.9;max-width:640px}" +
    ".mzpanel button{width:min(640px,100%);border:0;border-radius:18px;background:#fff;color:#111827;font:800 clamp(19px,2.8vw,26px)/1.15 system-ui;padding:12px 16px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:left}" +
    ".mzpanel button em{font-style:normal;background:#fde047;border-radius:12px;padding:4px 12px;white-space:nowrap}.mzpanel button:disabled{opacity:.45}.mzpanel button.zu{background:transparent;color:#fff;border:3px solid #fff;justify-content:center}.mzpanel button.gut{background:#bbf7d0}.mzpanel button.falsch{background:#fecaca}" +
    "#mzBanner{position:fixed;left:50%;bottom:24px;transform:translate(-50%,160%);z-index:9700;background:#111827;color:#fff;border:4px solid #fde047;border-radius:22px;padding:14px 22px;display:flex;flex-direction:column;gap:6px;align-items:center;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.45);transition:transform .4s;max-width:92vw}" +
    "#mzBanner.on{transform:translate(-50%,0)}#mzBanner b{font:900 30px system-ui;color:#fde047}#mzBanner span{font:600 20px system-ui}#mzBanner button{margin-top:6px;border:0;border-radius:16px;background:#fde047;color:#111;font:800 24px system-ui;padding:14px 22px;cursor:pointer}";
  css.textContent += "body:has(#game.active .mz3) #game .gtop{display:none}" +
    "@media (min-width:700px) and (min-aspect-ratio:11/10){body:has(#game.active .mz3){padding-bottom:0!important}body:has(#game.active .mz3) #dock{display:none!important}" +
    "#game .mz3{max-width:none}#game .mzkopf{position:absolute;left:0;top:0;width:222px;margin:0;flex-direction:column;align-items:stretch;flex-wrap:nowrap;gap:12px}" +
    "#game .mzboerse{text-align:center;padding:8px 6px;font-size:22px}#game .mzboerse b{font-size:44px}#game .mzziel{flex:none;font-size:18px}#game .mzklassik,#game .mzverd{font-size:22px;padding:15px 10px}#game .mzstufe{font-size:16px}#game .mzstufe b{font-size:24px}" +
    "body:has(#game.active .mz3) #kiFloat{left:14px!important;right:auto!important;max-width:222px!important;box-sizing:border-box;bottom:calc(env(safe-area-inset-bottom) + 100px)!important}}";
  document.head.appendChild(css);

  function klassikNr() { var R = window.RADIO || []; for (var i = 0; i < R.length; i++) if (/klassik radio/i.test(R[i][0])) return i; for (i = 0; i < R.length; i++) if (/kultur/i.test(R[i][0])) return i; return -1; }
  var klassikAn = false, klassikZeit = 0;
  function klassikKnopf() { if (!wrap) return; var k = wrap.querySelector(".mzklassik"), an = klassikAn; LEISE = an ? 0 : 0.35;
    k.classList.toggle("an", !!an); k.textContent = an ? "🔇 Musik aus" : "🎻 Klassik"; }
  function hud() { if (!wrap) return; klassikKnopf(); var b = wrap.querySelector(".mzboerse"); b.innerHTML = "🪙 <b>" + S.b + "</b> " + (S.b === 1 ? "Münze" : "Münzen"); b.classList.toggle("leer", S.b <= 0);
    var sd = stufeDaten(stufeVon(S.pkt || 0)), sp = Math.min(100, ((S.pkt || 0) - sd.ab) / (sd.bis - sd.ab) * 100); wrap.querySelector(".mzstufe").innerHTML = "<b>Stufe " + sd.nr + "</b><small>" + sd.name + "</small><i><u style=\"width:" + sp + "%\"></u></i>";
    var z = ZIELE[S.ziel.i % ZIELE.length]; wrap.querySelector(".mzziel").innerHTML = "🎯 " + z.t + " – " + Math.min(S.ziel.p, z.n) + " von " + z.n + ' <span style="opacity:.7">(+' + z.l + ')</span><i><u style="width:' + Math.min(100, S.ziel.p / z.n * 100) + '%"></u></i>'; }
  var ampelAlt = null;
  function ampel() { var g = gruen() && S.b > 0; if (g === ampelAlt) return; ampelAlt = g; [].forEach.call(wrap.querySelectorAll(".mzslot"), function (k) { k.classList.toggle("jetzt", g); k.firstChild.textContent = g ? "Jetzt!" : "Tippen"; }); if (slotLicht) slotLicht.emissiveIntensity = g ? 1.6 : 0; }
  function knopfBlitz(i) { var k = wrap.querySelectorAll(".mzslot")[i]; if (!k) return; k.classList.add("blitz"); setTimeout(function () { k.classList.remove("blitz"); }, 120); }
  /* Quer: Anzeigen und Knöpfe stehen links in einer Spalte, das Spielfeld bekommt die ganze Höhe. Hoch: Anzeigen oben, Spielfeld über die ganze Breite.
     Das Blickfeld der Kamera richtet sich nach der Breite, damit der Tisch immer den ganzen Rahmen füllt. */
  var SPALTE = 236, KW = 316;
  function quer() { return window.innerWidth > window.innerHeight * 1.1 && window.innerWidth >= 700; }
  function groesse() { if (!wrap || !renderer) return; var bu = wrap.querySelector(".mzbuehne"), kk = wrap.querySelector(".mzkarte"), q = quer(), w, h;
    wrap.style.paddingLeft = q ? (karteOffen ? KW : SPALTE) + "px" : "";
    var oben = wrap.getBoundingClientRect().top + bu.offsetTop + window.scrollY;
    if (q) { h = Math.max(240, window.innerHeight - oben - 10); w = Math.min(wrap.clientWidth - (karteOffen ? KW : SPALTE), h * 1.25); h = Math.min(h, w / 0.95);
      bu.style.margin = "0 auto"; if (kk) { kk.style.left = "0"; kk.style.top = "0"; kk.style.width = (KW - 14) + "px"; kk.style.maxHeight = Math.max(200, window.innerHeight - oben - 196) + "px"; } }
    else { var frei = wrap.clientWidth - (karteOffen ? KW : 0), platz = Math.max(240, window.innerHeight - oben - 116); w = Math.min(frei, platz * ASP); h = Math.min(platz, w / 0.95);
      bu.style.margin = karteOffen ? "0" : "0 auto"; if (kk) { kk.style.left = (w + 16) + "px"; kk.style.top = bu.offsetTop + "px"; kk.style.width = Math.min(360, wrap.clientWidth - w - 16) + "px"; kk.style.maxHeight = h + "px"; } }
    w = Math.floor(w); h = Math.floor(h); bu.style.width = w + "px"; bu.style.height = h + "px";
    camera.fov = 2 * Math.atan(Math.max(0.334, 0.334 * 1.11 / (w / h))) * 180 / Math.PI;
    // größeres Bild, aber höchstens rund 1 Million Bildpunkte – sonst ruckelt es auf dem iPad 8
    var pr = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(1.05e6 / (w * h))); renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(pr); composer.setSize(w, h); if (bloom) bloom.resolution.set(w / 2, h / 2); } camera.aspect = w / h; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    [[".mzinfo.gw", 0, -1.3, VORN + 3.05], ].forEach(function (q) { var e = wrap.querySelector(q[0]), u = new T.Vector3(q[1], q[2], q[3]).project(camera); e.style.left = Math.max(46, Math.min(w - 46, (u.x + 1) / 2 * w)) + "px"; e.style.top = Math.min(h - 14, (1 - u.y) / 2 * h) + "px"; });
    var ks = wrap.querySelectorAll(".mzslot"), v = new T.Vector3(), l = new T.Vector3(SLOTS[0], SLOT_Y, WAND).project(camera), r = new T.Vector3(SLOTS[1], SLOT_Y, WAND).project(camera), breit = (r.x - l.x) / 2 * w * 0.9;
    SLOTS.forEach(function (x, i) { v.set(x, SLOT_Y + 0.42, WAND).project(camera); ks[i].style.left = ((v.x + 1) / 2 * w) + "px"; ks[i].style.top = Math.max(ks[i].offsetHeight + 2, (1 - v.y) / 2 * h) + "px"; }); }

  /* ---------- Münzen verdienen ---------- */
  /* Wissensfakten: drei erstaunliche Fakten zum Anhören – jedes Mal neu.
     1. von der KI frisch ausgedacht-recherchiert (wenn auf dem Gerät ein KI-Schlüssel liegt), 2. sonst „Was geschah an einem zufälligen Tag“ aus Wikipedia, 3. sonst aus einem kleinen Vorrat. */
  var VORRAT = [
    ["Beethovens Neunte", "Als Beethoven 1824 seine neunte Sinfonie uraufführte, war er bereits fast völlig taub. Den tosenden Applaus bemerkte er erst, als ihn eine Sängerin zum Publikum umdrehte."],
    ["Honig verdirbt nicht", "In ägyptischen Gräbern fand man Töpfe mit Honig, der nach über dreitausend Jahren noch essbar war. Honig enthält so wenig Wasser, dass Bakterien darin nicht überleben."],
    ["Der kürzeste Krieg", "Der kürzeste Krieg der Geschichte fand 1896 zwischen Großbritannien und Sansibar statt. Er dauerte nicht einmal eine Dreiviertelstunde."],
    ["Bach zu Fuß", "Der junge Johann Sebastian Bach wanderte 1705 von Arnstadt nach Lübeck – gut vierhundert Kilometer zu Fuß –, nur um den berühmten Organisten Dietrich Buxtehude zu hören."],
    ["Van Goghs Verkäufe", "Vincent van Gogh hat zu Lebzeiten kaum Bilder verkauft – sicher belegt ist nur ein einziges. Heute gehören seine Gemälde zu den teuersten der Welt."],
    ["Licht von der Sonne", "Das Licht der Sonne braucht etwa acht Minuten bis zur Erde. Wir sehen die Sonne also immer so, wie sie vor acht Minuten war."],
    ["Die Schlacht im Teutoburger Wald", "Im Jahr 9 nach Christus vernichteten germanische Stämme unter Arminius drei römische Legionen. Kaiser Augustus soll danach gerufen haben: Varus, gib mir meine Legionen wieder!"],
    ["Mozarts Gedächtnis", "Der vierzehnjährige Mozart hörte in Rom ein streng gehütetes Chorwerk, das Miserere von Allegri, und schrieb es anschließend aus dem Gedächtnis nieder."],
    ["Oktopus-Herzen", "Ein Oktopus hat drei Herzen und blaues Blut. Zwei Herzen pumpen das Blut durch die Kiemen, das dritte durch den übrigen Körper."],
    ["Die Sixtinische Kapelle", "Michelangelo malte vier Jahre lang an der Decke der Sixtinischen Kapelle – im Stehen auf einem Gerüst, den Kopf in den Nacken gelegt. Er selbst sah sich eigentlich als Bildhauer."],
    ["Bäume und Blitze", "Jede Sekunde schlagen auf der Erde etwa hundert Blitze ein. Ein einzelner Blitz ist rund fünfmal heißer als die Oberfläche der Sonne."],
    ["Waterloo und das Wetter", "Vor der Schlacht bei Waterloo 1815 regnete es so stark, dass Napoleon den Angriff um Stunden verschob. Diese Verzögerung half den Preußen unter Blücher, rechtzeitig einzutreffen."]];
  function gehoert() { try { return JSON.parse(localStorage.getItem("mzFakten") || "[]"); } catch (e) { return []; } }
  function merkeFakt(t) { var l = gehoert(); l.push(t); try { localStorage.setItem("mzFakten", JSON.stringify(l.slice(-80))); } catch (e) {} }
  function faktenKI() { var k = ""; try { k = localStorage.getItem("kiKey") || ""; } catch (e) {} if (!k || k === "DEMO") return Promise.reject(0);
    var THEMEN = ["Geschichte der Antike", "Mittelalter", "deutsche Geschichte", "Entdeckungen und Seefahrt", "Astronomie", "Physik", "Chemie", "Biologie und Tiere", "Medizingeschichte", "Erfindungen", "klassische Komponisten", "Oper und Konzert", "berühmte Maler", "Bildhauer und Architekten", "Dichter und Schriftsteller", "berühmte Schlachten", "Kriege und Friedensschlüsse", "Könige und Kaiser", "Hamburg und Norddeutschland", "Geologie und Wetter"];
    var drei = THEMEN.sort(function () { return Math.random() - .5; }).slice(0, 3);
    var modell = function () { var m = ""; try { m = localStorage.getItem("mzModell") || ""; } catch (e) {} if (m) return Promise.resolve(m);
      return fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(k)).then(function (r) { return r.json(); }).then(function (d) {
        var l = (d.models || []).filter(function (x) { return /flash/i.test(x.name) && !/tts|live|image|audio|embed|lite|preview-0/i.test(x.name) && (x.supportedGenerationMethods || []).indexOf("generateContent") > -1; }).map(function (x) { return x.name.replace(/^models\//, ""); }).sort().reverse();
        if (!l.length) throw 0; try { localStorage.setItem("mzModell", l[0]); } catch (e) {} return l[0]; }); };
    return modell().then(function (m) { var ctl = window.AbortController ? new AbortController() : null; setTimeout(function () { if (ctl) ctl.abort(); }, 14000);
      return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(k), { method: "POST", signal: ctl ? ctl.signal : undefined, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Nenne drei erstaunliche, wahre und gut belegte Wissensfakten für eine gebildete, 95-jährige Dame aus Hamburg – je einen zu diesen Themen: " + drei.join("; ") + ". Nichts Erfundenes, keine Legenden als Tatsache, im Zweifel ein sichereres Thema wählen. Jeder Fakt: ein kurzer Titel (höchstens 5 Wörter) und ein Text zum Vorlesen aus 3 bis 4 lebendigen, einfachen Sätzen, der mit dem Erstaunlichen beginnt. Nicht diese schon gehörten Themen: " + gehoert().slice(-40).join(" | ") + ". Zufallszahl " + Math.floor(Math.random() * 1e6) + ". Antworte nur als JSON-Liste: [{\"titel\":\"…\",\"text\":\"…\"}]" }] }], generationConfig: { responseMimeType: "application/json", temperature: 1.1 } }) }); })
      .then(function (r) { if (!r.ok) { try { localStorage.removeItem("mzModell"); } catch (e) {} throw 0; } return r.json(); })
      .then(function (d) { var l = JSON.parse(d.candidates[0].content.parts[0].text).filter(function (x) { return x && x.titel && x.text; }).slice(0, 3).map(function (x) { return [String(x.titel).slice(0, 80), String(x.text).slice(0, 700)]; }); if (l.length < 3) throw 0; return l; }); }
  function faktenWiki() { var MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], m = 1 + Math.floor(Math.random() * 12), t = 1 + Math.floor(Math.random() * 28);
    return fetch("https://de.wikipedia.org/api/rest_v1/feed/onthisday/selected/" + ("0" + m).slice(-2) + "/" + ("0" + t).slice(-2)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      var alt = gehoert(), l = (d.selected || []).filter(function (e) { return e.text && e.year && alt.indexOf(e.year + " – " + t + ". " + MON[m - 1]) < 0; }).sort(function () { return Math.random() - .5; }).slice(0, 3)
        .map(function (e) { var seite = (e.pages || [])[0], mehr = seite && seite.extract ? " " + (seite.extract.match(/[^.!?]+[.!?]+/g) || [seite.extract]).slice(0, 2).join(" ").trim() : ""; return [e.year + " – " + t + ". " + MON[m - 1], "Am " + t + ". " + MON[m - 1] + " " + e.year + ": " + e.text.replace(/\.?$/, ".") + mehr.slice(0, 420)]; });
      if (l.length < 3) throw 0; return l; }); }
  function faktenVorrat() { var alt = gehoert(), l = VORRAT.filter(function (f) { return alt.indexOf(f[0]) < 0; }); if (l.length < 3) { try { localStorage.removeItem("mzFakten"); } catch (e) {} l = VORRAT.slice(); } return l.sort(function () { return Math.random() - .5; }).slice(0, 3); }
  var liesStop = function () {};
  /* Der Vorlese-Knopf auf der Karte wird während des Vorlesens zum roten Stopp-Knopf */
  function liest(an) { var b = wrap && wrap.querySelector('.mzkarte [data-v=lies]'); if (!b) return; b.textContent = an ? "⏹ Stopp" : "🔊 Vorlesen"; b.classList.toggle("mzstopp", !!an); }
  function vorlesen(text, ende) { liesStop(); var fertig = false, zu = function () { if (!fertig) { fertig = true; liest(false); ende(); } }, not = setTimeout(zu, Math.min(60000, 6000 + text.length * 75));
    liesStop = function () { clearTimeout(not); fertig = true; liest(false); try { if (window.ACT && ACT.kiStop) ACT.kiStop(); } catch (e) {} try { if (window.vorleseStop) vorleseStop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
    // zuerst die KI selbst (ihre Stimme, wie im Gespräch), sonst die KI-Vorlesestimme, nur notfalls die Computerstimme
    setTimeout(function () { if (!fertig) liest(true); }, 50);
    try { if (window.kiErzaehle && kiErzaehle("(Lies ihr jetzt diesen Wissensfakt mit deiner eigenen Stimme vor – warm, lebendig, ohne etwas hinzuzuerfinden und ohne Einleitung. Danach höchstens ein kurzer Satz, wie erstaunlich das ist. Dann still sein. Text: " + text + ")", true)) { clearTimeout(not); not = setTimeout(zu, Math.min(45000, 5000 + text.length * 70)); return; } } catch (e) {}
    try { if (window.kiVorlesen && kiVorlesen(text, zu)) return; } catch (e) {}
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = 0.88; u.onend = zu; speechSynthesis.speak(u); } catch (e) {} }
  function fakten() { panel("<h3>🎓 Drei erstaunliche Fakten</h3><p>Einen Moment, ich suche etwas Neues heraus …</p>");
    faktenKI().catch(faktenWiki).catch(faktenVorrat).then(function (l) { fakt(0, l); }); }
  function fakt(i, l) {
    if (i >= l.length) { liesStop(); gezaehlt("quiz"); panel('<h3>🎓 Das waren die drei!</h3><button class="zu" data-v="zu">Weiter spielen</button>').onclick = panelZu; gutschrift(LOHN.quiz, "für die drei Wissensfakten", "fakten"); return; }
    var f = l[i]; merkeFakt(f[0]);
    var p = panel("<p>Fakt " + (i + 1) + " von 3</p><h3>" + esc(f[0]) + '</h3><p style="font-size:clamp(17px,2.5vw,23px);line-height:1.35;opacity:1">' + esc(f[1]) + '</p><button data-v="nochmal" style="justify-content:center">🔊 Noch einmal anhören</button><button class="zu" data-v="weiter" disabled>' + (i < 2 ? "Weiter zum nächsten ▶" : "Fertig – Münzen abholen ▶") + "</button>");
    var frei = function () { var k = p.querySelector('[data-v="weiter"]'); if (k) k.disabled = false; };
    vorlesen(f[0] + ". " + f[1], frei); setTimeout(frei, 12000);
    p.onclick = function (e) { var k = e.target.closest("button"); if (!k || k.disabled) return; if (k.getAttribute("data-v") === "nochmal") vorlesen(f[0] + ". " + f[1], frei); else { liesStop(); fakt(i + 1, l); } }; }
  /* Vogelstimmen direkt hier im Spiel: drei richtig erraten = Münzen */
  var vAudio = null;
  function vStopp() { try { if (vAudio) { vAudio.pause(); vAudio = null; } } catch (e) {} }
  function vogelRunde(richtig) {
    if (richtig >= 3) { vStopp(); gezaehlt("vogel"); panel('<h3>🐦 Drei richtig!</h3><button class="zu" data-v="zu">Weiter spielen</button>').onclick = panelZu; gutschrift(LOHN.vogel, "für drei richtig erkannte Vogelstimmen", "vogel"); return; }
    panel("<h3>🐦 Welcher Vogel singt hier?</h3><p>Einen Moment, der Vogel wird geholt …</p>");
    if (!window.vogelStimmeFrage) { panel('<h3>Die Vogelstimmen sind gerade nicht da.</h3><button class="zu" data-v="zu">Zurück</button>').onclick = function () { verdienen(S.b <= 0); }; return; }
    vogelStimmeFrage().then(function (q) {
      var p = panel("<p>" + richtig + " von 3 richtig</p><h3>🐦 Welcher Vogel singt hier?</h3>" + '<button data-v="play" style="justify-content:center;background:#fde047">🔊 Stimme abspielen</button>' +
        q.opts.map(function (o) { return '<button data-o="' + esc(o).replace(/"/g, "&quot;") + '" style="justify-content:center">' + esc(o) + "</button>"; }).join("") + '<button class="zu" data-v="ende">Aufhören</button>');
      var spiel = function () { vStopp(); try { vAudio = new Audio(q.snd); vAudio.play().catch(function () {}); } catch (e) {} }, fertig = false; spiel();
      p.onclick = function (e) { var k = e.target.closest("button"); if (!k) return; var v = k.getAttribute("data-v");
        if (v === "play") { spiel(); return; } if (v === "ende") { vStopp(); verdienen(S.b <= 0); return; } if (fertig) return; fertig = true;
        var ok = k.getAttribute("data-o") === q.a; [].forEach.call(p.querySelectorAll("button[data-o]"), function (b) { if (b.getAttribute("data-o") === q.a) b.classList.add("gut"); else if (b === k) b.classList.add("falsch"); });
        if (ok) klink(2000, 0.07, 0.5); setTimeout(function () { vStopp(); vogelRunde(richtig + (ok ? 1 : 0)); }, ok ? 1300 : 2600); };
    }).catch(function () { panel('<h3>Die Vogelstimmen sind gerade nicht erreichbar.</h3><button class="zu" data-v="zu">Zurück</button>').onclick = function () { verdienen(S.b <= 0); }; });
  }
  function esc(t) { return String(t).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  /* Vogelstimmen: drei richtig erraten = Münzen */
  window.muenzenVogel = function () { if (!welt) S = lies(); if (!S.vz) return; S.vz.n++; if (S.vz.n >= 3) { S.vz = null; gezaehlt("vogel"); gutschrift(LOHN.vogel, "für drei richtig erkannte Vogelstimmen", "vogel"); } else { sichern(); banner("🐦 " + S.vz.n + " von 3 richtig", "Noch " + (3 - S.vz.n) + ", dann gibt es " + LOHN.vogel + " Münzen"); } };
  function panel(html) { var p = wrap.querySelector(".mzpanel"); p.innerHTML = html; p.classList.add("on"); return p; }
  function panelZu() { liesStop(); vStopp(); if (wrap) wrap.querySelector(".mzpanel").classList.remove("on"); }
  function verdienen(leer) { if (runde) { runde.vo++; tat(); }
    var p = panel("<h3>" + (leer ? "Die Börse ist leer" : "Münzen verdienen") + "</h3><p>" + A("So bekommen Sie neue Münzen:", "So bekommst du neue Münzen:") + "</p>" +
      '<button data-v="buch">📖 Etwas für mein Buch erzählen <em>+' + LOHN.buch + "</em></button>" +
      '<button data-v="akt"' + (darf("akt") ? "" : " disabled") + ">🏠 Ich war heute bei etwas im Haus dabei <em>+" + LOHN.akt + "</em></button>" +
      '<button data-v="quiz"' + (darf("quiz") ? "" : " disabled") + ">🎓 Drei erstaunliche Fakten anhören <em>+" + LOHN.quiz + "</em></button>" +
      '<button data-v="vogel"' + (darf("vogel") ? "" : " disabled") + ">🐦 Drei Vogelstimmen richtig erraten <em>+" + LOHN.vogel + "</em></button>" +
      '<button data-v="gedicht"' + (darf("gedicht") ? "" : " disabled") + ">📜 Ein Gedicht vorlesen lassen <em>+" + LOHN.gedicht + "</em></button>" +
      (S.b > 0 ? '<button class="zu" data-v="zu">Zurück zum Spiel</button>' : ""));
    p.onclick = function (e) { var k = e.target.closest("button"); if (!k || k.disabled) return; var v = k.getAttribute("data-v");
      if (runde && v !== "zu") runde.vw[v] = (runde.vw[v] || 0) + 1;
      if (v === "zu") panelZu();
      else if (v === "quiz") fakten();
      else if (v === "vogel") vogelRunde(0);
      else if (v === "akt") aktFrage();
      else if (v === "gedicht") { panelZu(); try { ACT.gedOpen(Math.floor(Math.random() * GEDICHTE.length)); ACT.gedSay(); } catch (x) { try { show("hoeren"); } catch (y) {} } }
      else if (v === "buch") { panelZu(); try { show("buch"); if (localStorage.getItem("kiKey") && ACT.buchSchreiben) ACT.buchSchreiben(); } catch (x) {} } };
  }
  function aktFrage() { var was = ""; try { was = window.heimText ? (heimText(new Date(), true) || "").split("Essen:")[0].trim() : ""; } catch (e) {}
    var p = panel("<h3>🏠 Heute im Haus</h3><p>" + (was ? was.slice(0, 260) + "<br><br>" : "") + A("Waren Sie heute bei einer Veranstaltung dabei?", "Warst du heute bei einer Veranstaltung dabei?") + '</p><button data-v="ja">Ja, ich war dabei <em>+' + LOHN.akt + '</em></button><button class="zu" data-v="nein">Nein, heute nicht</button>');
    p.onclick = function (e) { var k = e.target.closest("button"); if (!k) return; if (k.getAttribute("data-v") === "ja") { gezaehlt("akt"); panelZu(); gutschrift(LOHN.akt, "fürs Mitmachen im Haus", "haus");
        try { if (window.kiErzaehle) kiErzaehle("(Sie hat gerade im Münzspiel angegeben, dass sie heute bei einer Veranstaltung im Haus dabei war. Freu dich kurz mit ihr und frag in einem Satz, wobei sie war und wie es ihr gefallen hat.)"); } catch (x) {} }
      else verdienen(S.b <= 0); }; }

  window.MUENZ_SPIEL = {
    name: "Münzschieber", icon: "🪙",
    start: function () {
      var a = document.getElementById("gameArea"); if (wrap && a.contains(wrap)) { hud(); return; }
      if (!welt) S = lies();
      if (!wrap) { wrap = document.createElement("div"); wrap.className = "mz3";
        wrap.innerHTML = '<div class="mzkopf"><span class="mzboerse"></span><span class="mzstufe"></span><span class="mzziel"></span><button type="button" class="mzklassik">🎻 Klassik</button><button type="button" class="mzverd">＋ Münzen</button></div>' +
          '<div class="mzbuehne"><div class="mzlade">Der Münzschieber wird aufgebaut …<br>(beim ersten Mal dauert es einen Moment)</div>' + SLOTS.map(function (x, i) { return '<button type="button" class="mzslot" data-s="' + i + '">Tippen<small>▼</small></button>'; }).join("") + '<div class="mzinfo gw">★ Gewinn – hier fallen sie hinein</div><div class="mzmitte"></div><div class="mzpanel"></div></div>';
        wrap.querySelector(".mzverd").onclick = function () { verdienen(false); };
        wrap.querySelector(".mzklassik").onclick = function () { var kr = klassikNr();   // ein Tipp: Spielton aus + Klassik Radio; noch ein Tipp: Radio aus, Spielton wieder an
          if (klassikAn) { klassikAn = false; if (window.radioAus) radioAus(); LEISE = 0.35; } else { klassikAn = true; klassikZeit = Date.now(); LEISE = 0; if (kr > -1 && window.radioAn) radioAn(kr); } klassikKnopf(); };
        [].forEach.call(wrap.querySelectorAll(".mzslot"), function (k) { k.style.visibility = "hidden"; k.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); einwerfen(+k.getAttribute("data-s")); }); }); }
      a.innerHTML = ""; a.appendChild(wrap); hud();
      laden().then(function () { var bu = wrap.querySelector(".mzbuehne"), l = bu.querySelector(".mzlade"); if (l) l.remove();
        if (!bu.contains(renderer.domElement)) { bu.insertBefore(renderer.domElement, bu.firstChild);
          renderer.domElement.addEventListener("pointerdown", function (e) { e.preventDefault(); var r = renderer.domElement.getBoundingClientRect(), x = e.clientX - r.left, best = 0, d = 1e9; [].forEach.call(wrap.querySelectorAll(".mzslot"), function (k, i) { var dx = Math.abs(parseFloat(k.style.left) - x); if (dx < d) { d = dx; best = i; } }); einwerfen(best); }); }
        [].forEach.call(wrap.querySelectorAll(".mzslot"), function (k) { k.style.visibility = ""; });
        groesse(); letzt = 0; ampelAlt = null; rundeStart(); if (!raf) raf = requestAnimationFrame(schleife); if (S.b <= 0) verdienen(true);
      }).catch(function (e) { var l = wrap.querySelector(".mzlade"); if (l) l.innerHTML = "Der Münzschieber konnte gerade nicht geladen werden.<br>Bitte später noch einmal versuchen."; try { console.error(e); } catch (x) {} });
    },
    tap: function () {}
  };
  window.addEventListener("resize", function () { if (aktiv()) groesse(); });
  window.addEventListener("pagehide", function () { if (welt) sichern(); rundeEnde(); });
  window.__mz = { rd: function () { return muenzen.filter(function (c) { return Math.abs(c.b.translation().x) > HB - 0.3; }).map(function (c) { var p = c.b.translation(); return [Math.round(p.x * 10) / 10, Math.round(p.y * 100) / 100, Math.round(p.z * 10) / 10, c.amRand || 0]; }); }, sam: function () { return sammler.map(function (m) { return [m.s, Math.round(m.g.position.z * 10) / 10, m.n, m.q.length, !!m.ziel, Math.round(m.bueck * 10) / 10, Math.round(m.weg * 10) / 10]; }); }, rand: function (s, z) { var c = neueMuenze(s * (HB + 0.6), 0.2, z || 6.5, false); return 1; }, punkte: function (n) { punkte(n); return stufeVon(S.pkt) + 1; }, seite: function (s) { var c = muenzen.filter(function (c) { return !c.k && !c.f && !c.won; })[0]; c.b.setTranslation({ x: s * (HB + 0.6), y: 0.4, z: 7.5 }, true); c.b.setLinvel({ x: s * 2, y: 0, z: 0 }, true); return 1; }, kiste: function () { var c = muenzen.filter(function (c) { return c.k && !c.won; })[0]; if (!c) return 0; c.b.setTranslation({ x: 0, y: 0.6, z: VORN + 0.9 }, true); return "ok"; }, foto: function () { var c = muenzen.filter(function (c) { return c.f && !c.won; })[0]; if (!c) return fotos.length; c.b.setTranslation({ x: 0, y: 0.6, z: VORN + 0.8 }, true); return "ok"; }, test: function (n) { var v0 = zaehl.vorn, s0 = zaehl.seite, b0 = S.b, old = klink; S.b += n; for (var i = 0; i < n; i++) { S.b--; S.wurf++; wurfDirekt(S.wurf % GOLD_JEDE === 0); for (var k = 0; k < 70; k++) schritt(1 / 60); } var gold = muenzen.filter(function (c) { return c.g; }).length; return { vorn: zaehl.vorn - v0, seite: zaehl.seite - s0, netto: S.b - b0, liegen: muenzen.length, gold: gold, ziel: S.ziel.i }; }, cam: function (a, b, c, d, e, f, fov, asp) { camera.position.set(a, b, c); camera.fov = fov; if (asp) ASP = asp; camera.lookAt(d, e, f); groesse(); }, zustand: function () { return { n: muenzen.length, w: S.wurf, b: S.b, heute: S.heute, sparsam: sparsam, gruen: welt ? gruen() : null }; } };
})();
