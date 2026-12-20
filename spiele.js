/* Spiele für Muttis App – große Felder, einfache Regeln, unbegrenzt neue Runden */
(function () {
  var css = document.createElement("style");
  css.textContent = [
    ".gmsg{font-size:24px;font-weight:800;text-align:center;margin:10px 0;min-height:32px}",
    ".gwin{background:#fff3b0;border:3px solid #e0c200;border-radius:16px;padding:14px;font-size:26px;font-weight:800;text-align:center;margin:10px 0}",
    ".gq{font-size:30px;font-weight:800;text-align:center;margin:16px 0;line-height:1.3}",
    ".gopts{display:grid;gap:12px}",
    ".gopt{background:#fff;border:3px solid #0f766e;border-radius:16px;padding:18px;font-size:25px;font-weight:800;text-align:center;box-shadow:0 3px 0 #0f766e}",
    ".gopt.right{background:#bbf7d0;border-color:#15803d}.gopt.wrong{background:#fecaca;border-color:#b91c1c}",
    ".sud{display:grid;grid-template-columns:repeat(9,1fr);border:3px solid #000;background:#000;gap:1px;margin:0 auto 10px;max-width:420px}",
    ".sud div{min-height:36px;background:#fff;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:700;color:#1d4f91}",
    ".sud div.fix{color:#111;font-weight:900;background:#f3f0ea}.sud div.sel{background:#fde68a!important}.sud div.bad{color:#b91c1c;background:#fee2e2}",
    ".sud div.same{background:#e0f2fe}",
    ".sud div.br{border-right:2px solid #000}.sud div.bb{border-bottom:2px solid #000}",
    ".pad{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:420px;margin:0 auto}",
    ".pad div{background:#fff;border:2px solid #999;border-radius:12px;font-size:28px;font-weight:800;text-align:center;padding:12px 0;box-shadow:0 2px 0 #999}",
    ".mem{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:0 auto}",
    ".mem div{min-height:36px;aspect-ratio:1;border-radius:16px;background:#0f766e;display:flex;align-items:center;justify-content:center;font-size:48px;box-shadow:0 3px 0 #0a4f4a}",
    ".mem div.up{background:#fff;border:3px solid #0f766e}.mem div.done{background:#d1fae5;border:3px solid #15803d;opacity:.8}",
    ".tiles2{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}",
    ".tiles2 div{min-width:52px;padding:12px 10px;background:#fff;border:3px solid #0f766e;border-radius:12px;font-size:28px;font-weight:900;text-align:center;box-shadow:0 3px 0 #0f766e}",
    ".tiles2 div.used{opacity:.25}",
    ".built{min-height:64px;background:#fff;border:4px solid #1f7a3a;border-radius:14px;font-size:32px;font-weight:900;letter-spacing:4px;text-align:center;padding:10px}",
    ".slide{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;margin:10px auto}",
    ".slide div{aspect-ratio:1;background:#1d4f91;color:#fff;border-radius:14px;font-size:44px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 #123366}",
    ".slide div.empty{background:transparent;box-shadow:none}",
    ".c4{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;background:#1d4f91;padding:6px;border-radius:14px}",
    ".c4 div{min-height:36px;aspect-ratio:1;border-radius:50%;background:#fff}.c4 div.p1{background:#dc2626}.c4 div.p2{background:#facc15}",
    ".ttt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;margin:10px auto}",
    ".ttt div{aspect-ratio:1;background:#fff;border:3px solid #0f766e;border-radius:14px;font-size:60px;font-weight:900;display:flex;align-items:center;justify-content:center}",
    ".ghint{font-size:20px;color:#555;text-align:center;margin:6px 0}",
    ".lvl{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px}",
    ".lvl div{background:#e5e7eb;border-radius:12px;padding:12px 4px;font-size:19px;font-weight:800;text-align:center}.lvl div.on{background:#0f766e;color:#fff}",
    ".hang{font-size:40px;font-weight:900;letter-spacing:8px;text-align:center;margin:14px 0}",
    ".kb6{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.kb6 div{background:#fff;border:2px solid #999;border-radius:10px;font-size:24px;font-weight:800;text-align:center;padding:10px 0}",
    ".kb6 div.used{opacity:.2}"
  ].join("");
  document.head.appendChild(css);

  function $(id) { return document.getElementById(id); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function area() { return $("gameArea"); }
  function g(a, b, label, cls) { return '<div class="' + (cls || "") + '" data-act="g" data-a="' + a + '"' + (b !== undefined ? ' data-b="' + b + '"' : "") + ">" + label + "</div>"; }
  var score = 0;

  /* ---------- 1. Sudoku ---------- */
  var sud = { level: 0 };
  function sudSolve(b, count) {
    for (var i = 0; i < 81; i++) if (!b[i]) {
      var r = Math.floor(i / 9), c = i % 9, nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), found = 0;
      for (var k = 0; k < 9; k++) { var n = nums[k]; if (sudOk(b, r, c, n)) { b[i] = n; var res = sudSolve(b, count); if (count) { found += res; if (found > 1) { b[i] = 0; return found; } } else if (res) return 1; b[i] = 0; } }
      return found;
    }
    return 1;
  }
  function sudOk(b, r, c, n) {
    for (var x = 0; x < 9; x++) if (b[r * 9 + x] === n || b[x * 9 + c] === n) return false;
    var br = r - r % 3, bc = c - c % 3;
    for (var y = 0; y < 3; y++) for (var z = 0; z < 3; z++) if (b[(br + y) * 9 + bc + z] === n) return false;
    return true;
  }
  var SUDOKU = {
    name: "Sudoku", icon: "🔢",
    start: function () {
      var full = []; for (var i = 0; i < 81; i++) full.push(0); sudSolve(full, false);
      var puzzle = full.slice(), holes = [36, 46, 52][sud.level], order = shuffle(Array.from({ length: 81 }, function (_, i) { return i; })), removed = 0;
      for (var k = 0; k < 81 && removed < holes; k++) {
        var p = order[k], keep = puzzle[p]; puzzle[p] = 0;
        var test = puzzle.slice(); if (sudSolve(test, true) !== 1) puzzle[p] = keep; else removed++;
      }
      sud.sol = full; sud.cur = puzzle.slice(); sud.fix = puzzle.map(function (v) { return v > 0; }); sud.sel = -1;
      this.draw();
    },
    draw: function () {
      var h = '<div class="lvl">' + ["Leicht", "Mittel", "Schwer"].map(function (l, i) { return g("lvl", i, l, i === sud.level ? "on" : ""); }).join("") + "</div>";
      var selVal = sud.sel >= 0 ? sud.cur[sud.sel] : 0;
      h += '<div class="sud">';
      for (var i = 0; i < 81; i++) {
        var r = Math.floor(i / 9), c = i % 9, v = sud.cur[i], cls = [];
        if (sud.fix[i]) cls.push("fix"); if (i === sud.sel) cls.push("sel");
        else if (selVal && v === selVal) cls.push("same");
        if (v && !sud.fix[i] && v !== sud.sol[i]) cls.push("bad");
        if (c === 2 || c === 5) cls.push("br"); if (r === 2 || r === 5) cls.push("bb");
        h += g("cell", i, v || "", cls.join(" "));
      }
      h += "</div>";
      var done = sud.cur.every(function (v, i) { return v === sud.sol[i]; });
      if (done) h += '<div class="gwin">🎉 Geschafft! Wunderbar!</div>';
      else {
        h += '<div class="ghint">Erst ein Feld antippen, dann die Zahl</div><div class="pad">';
        for (var n = 1; n <= 9; n++) h += g("num", n, n);
        h += g("num", 0, "⌫") + "</div>";
      }
      area().innerHTML = h;
    },
    tap: function (a, b) {
      b = +b;
      if (a === "lvl") { sud.level = b; this.start(); return; }
      if (a === "cell") { if (!sud.fix[b]) sud.sel = b; this.draw(); return; }
      if (a === "num" && sud.sel >= 0) { sud.cur[sud.sel] = b; this.draw(); }
    }
  };

  /* ---------- 2. Memory ---------- */
  var EMO = ["🌹", "🍎", "🐱", "🐶", "⭐", "🎄", "🌻", "🦋", "🍒", "⚓", "🎈", "🐟", "🍰", "☕", "🌙", "🎵", "🐦", "🍋"];
  var mem = {};
  var MEMORY = {
    name: "Memory", icon: "🃏",
    start: function () {
      var pick = shuffle(EMO.slice()).slice(0, 6);
      mem.cards = shuffle(pick.concat(pick)); mem.up = []; mem.done = []; mem.moves = 0; mem.lock = false; this.draw();
    },
    draw: function () {
      var h = '<div class="gmsg">' + (mem.done.length === 12 ? "" : "Zwei gleiche Bilder finden") + "</div><div class=\"mem\">";
      mem.cards.forEach(function (e, i) {
        var show = mem.up.indexOf(i) > -1 || mem.done.indexOf(i) > -1;
        h += g("c", i, show ? e : "", show ? (mem.done.indexOf(i) > -1 ? "done" : "up") : "");
      });
      h += "</div>";
      if (mem.done.length === 12) h += '<div class="gwin">🎉 Alle gefunden! In ' + mem.moves + " Zügen.</div>";
      area().innerHTML = h;
      // alle 12 Karten passen ohne Rollen auf den Bildschirm: 4 nebeneinander, 3 Reihen, Größe nach dem freien Platz
      try { var m = area().querySelector(".mem"), oben = m.getBoundingClientRect().top + (window.scrollY || 0), breit = m.parentNode.clientWidth;
        var frei = window.innerHeight - oben - 130 - (mem.done.length === 12 ? 70 : 0), k = Math.floor(Math.max(48, Math.min((breit - 30) / 4, (frei - 20) / 3)));
        m.style.width = (k * 4 + 30) + "px"; m.style.fontSize = "0"; var d = m.children; for (var i = 0; i < d.length; i++) { d[i].style.fontSize = Math.round(k * 0.52) + "px"; d[i].style.minHeight = "0"; } } catch (e) {}
    },
    tap: function (a, b) {
      b = +b; if (mem.lock || mem.up.indexOf(b) > -1 || mem.done.indexOf(b) > -1) return;
      mem.up.push(b); this.draw();
      if (mem.up.length === 2) {
        mem.moves++; var self = this, x = mem.up[0], y = mem.up[1];
        if (mem.cards[x] === mem.cards[y]) { mem.done.push(x, y); mem.up = []; setTimeout(function () { self.draw(); }, 300); }
        else { mem.lock = true; setTimeout(function () { mem.up = []; mem.lock = false; self.draw(); }, 1300); }
      }
    }
  };

  /* ---------- Quiz-Baukasten (Sprichwörter, Rechnen, Hauptstädte) ---------- */
  function quizGame(name, icon, makeQ) {
    var q = null, answered = false, right = 0, total = 0;
    return {
      name: name, icon: icon,
      start: function () { right = 0; total = 0; this.next(); },
      next: function () { q = makeQ(); answered = false; this.draw(); },
      draw: function (picked) {
        var h = '<div class="ghint">Richtig: ' + right + " von " + total + '</div><div class="gq">' + esc(q.q) + '</div><div class="gopts">';
        q.opts.forEach(function (o, i) {
          var cls = "gopt";
          if (answered) { if (o === q.a) cls += " right"; else if (i === picked) cls += " wrong"; }
          h += g("o", i, esc(o), cls);
        });
        h += "</div>";
        if (answered) h += '<div class="gmsg">' + (q.opts[picked] === q.a ? "✅ Richtig!" : "Die richtige Antwort ist grün.") + "</div>" + g("next", 0, "➡ Weiter", "gopt");
        area().innerHTML = h;
      },
      tap: function (a, b) {
        if (a === "next") { this.next(); return; }
        if (answered) return;
        answered = true; total++; if (q.opts[+b] === q.a) { right++; xpAdd(10); try { if (window.muenzenVogel) muenzenVogel(); } catch (e) {} }
        this.draw(+b);
      }
    };
  }
  function opts(right, wrongs) { return shuffle([right].concat(shuffle(wrongs.filter(function (w) { return w !== right; })).slice(0, 2))); }

  var PROV = [
    ["Morgenstund hat …", "Gold im Mund"], ["Wer zuletzt lacht, …", "lacht am besten"], ["Übung macht …", "den Meister"],
    ["Was du heute kannst besorgen, …", "das verschiebe nicht auf morgen"], ["Ende gut, …", "alles gut"], ["Der Apfel fällt nicht weit …", "vom Stamm"],
    ["Wer A sagt, …", "muss auch B sagen"], ["Reden ist Silber, …", "Schweigen ist Gold"], ["Lügen haben …", "kurze Beine"],
    ["Wer anderen eine Grube gräbt, …", "fällt selbst hinein"], ["Aller Anfang …", "ist schwer"], ["Kleider machen …", "Leute"],
    ["Ohne Fleiß …", "kein Preis"], ["Wo ein Wille ist, …", "ist auch ein Weg"], ["Eile mit …", "Weile"],
    ["Hunde, die bellen, …", "beißen nicht"], ["Viele Köche …", "verderben den Brei"], ["Die Katze lässt das Mausen …", "nicht"],
    ["Wer nicht wagt, …", "der nicht gewinnt"], ["In der Kürze …", "liegt die Würze"], ["Ein Unglück kommt …", "selten allein"],
    ["Steter Tropfen …", "höhlt den Stein"], ["Wer im Glashaus sitzt, …", "sollte nicht mit Steinen werfen"], ["Not macht …", "erfinderisch"],
    ["Hochmut kommt …", "vor dem Fall"], ["Gut Ding will …", "Weile haben"], ["Was Hänschen nicht lernt, …", "lernt Hans nimmermehr"],
    ["Wie man in den Wald hineinruft, …", "so schallt es heraus"], ["Der frühe Vogel …", "fängt den Wurm"], ["Geteiltes Leid …", "ist halbes Leid"],
    ["Wer rastet, …", "der rostet"], ["Andere Länder, …", "andere Sitten"], ["Besser spät …", "als nie"], ["Einem geschenkten Gaul …", "schaut man nicht ins Maul"],
    ["Wer den Pfennig nicht ehrt, …", "ist des Talers nicht wert"], ["Keine Rose …", "ohne Dornen"], ["Der Ton macht …", "die Musik"],
    ["Liebe geht …", "durch den Magen"], ["Scherben bringen …", "Glück"], ["Wenn zwei sich streiten, …", "freut sich der Dritte"],
    ["Stille Wasser …", "sind tief"], ["Zeit ist …", "Geld"], ["Ordnung ist …", "das halbe Leben"], ["Doppelt genäht …", "hält besser"],
    ["Wer schön sein will, …", "muss leiden"], ["Mit vollem Mund …", "spricht man nicht"], ["Auf Regen folgt …", "Sonnenschein"],
    ["Man soll den Tag nicht …", "vor dem Abend loben"], ["Wer sucht, …", "der findet"], ["Probieren geht über …", "Studieren"]
  ];
  var ENDS = PROV.map(function (p) { return p[1]; });
  var SPRICH = quizGame("Sprichwörter", "💬", function () { var p = PROV[rnd(PROV.length)]; return { q: p[0], a: p[1], opts: opts(p[1], ENDS) }; });

  var RECHNEN = quizGame("Kopfrechnen", "➕", function () {
    var t = rnd(4), a, b, r, s;
    if (t === 0) { a = rnd(50) + 5; b = rnd(50) + 5; r = a + b; s = a + " + " + b; }
    else if (t === 1) { a = rnd(60) + 20; b = rnd(a - 5) + 3; r = a - b; s = a + " − " + b; }
    else if (t === 2) { a = rnd(9) + 2; b = rnd(9) + 2; r = a * b; s = a + " × " + b; }
    else { b = rnd(8) + 2; r = rnd(9) + 2; a = b * r; s = a + " : " + b; }
    var w = [r + 1, r - 1, r + 10, r - 10, r + 2, r + 5].filter(function (x) { return x > 0; });
    return { q: s + " = ?", a: String(r), opts: opts(String(r), w.map(String)) };
  });

  var CAPS = [["Frankreich", "Paris"], ["Italien", "Rom"], ["Spanien", "Madrid"], ["Österreich", "Wien"], ["Schweiz", "Bern"], ["Dänemark", "Kopenhagen"],
    ["Schweden", "Stockholm"], ["Norwegen", "Oslo"], ["Finnland", "Helsinki"], ["Polen", "Warschau"], ["Tschechien", "Prag"], ["Ungarn", "Budapest"],
    ["Griechenland", "Athen"], ["Portugal", "Lissabon"], ["Niederlande", "Amsterdam"], ["Belgien", "Brüssel"], ["England", "London"], ["Irland", "Dublin"],
    ["Russland", "Moskau"], ["Türkei", "Ankara"], ["Ägypten", "Kairo"], ["Japan", "Tokio"], ["China", "Peking"], ["USA", "Washington"],
    ["Kanada", "Ottawa"], ["Australien", "Canberra"], ["Brasilien", "Brasília"], ["Argentinien", "Buenos Aires"], ["Indien", "Neu-Delhi"], ["Mexiko", "Mexiko-Stadt"],
    ["Rumänien", "Bukarest"], ["Bulgarien", "Sofia"], ["Kroatien", "Zagreb"], ["Island", "Reykjavík"], ["Luxemburg", "Luxemburg"], ["Estland", "Tallinn"]];
  var CAPN = CAPS.map(function (c) { return c[1]; });
  var STAEDTE = quizGame("Hauptstädte", "🌍", function () { var c = CAPS[rnd(CAPS.length)]; return { q: "Hauptstadt von " + c[0] + "?", a: c[1], opts: opts(c[1], CAPN) }; });

  /* ---------- Wörter für Buchstabensalat und Wort raten ---------- */
  var WORDS = ("APFEL BIRNE BLUME GARTEN SONNE MOND STERN WOLKE REGEN SCHNEE WINTER SOMMER HERBST FRUEHLING KUCHEN KAFFEE TASSE TELLER LOEFFEL GABEL " +
    "MESSER FENSTER TUERE STUHL TISCH SOFA LAMPE BUCH ZEITUNG BRIEF KERZE ENGEL KRIPPE GESCHENK TANNE PLAETZCHEN NUSS ZIMT GLOCKE SCHLITTEN " +
    "HAFEN SCHIFF ANKER ELBE MOEWE STRAND DÜNE WELLE INSEL LEUCHTTURM KIRCHE ORGEL GEIGE KLAVIER FLOETE TROMPETE CHOR KONZERT OPER WALZER " +
    "ROSE TULPE NELKE VEILCHEN LILIE GERANIE HUND KATZE VOGEL PFERD SCHAF ZIEGE HUHN ENTE FUCHS IGEL EICHHORN HASE REH BIENE " +
    "BROT BUTTER HONIG MARMELADE KAESE MILCH SUPPE KARTOFFEL GURKE TOMATE ERDBEERE KIRSCHE PFLAUME TRAUBE ZITRONE ORANGE BANANE " +
    "FAMILIE ENKEL TOCHTER SOHN BRUDER SCHWESTER FREUND NACHBAR HOCHZEIT GEBURTSTAG URLAUB REISE KOFFER BAHNHOF ZUGFAHRT POSTKARTE " +
    "STRICKEN HAEKELN NADEL FADEN WOLLE KNOPF SCHERE SPIEGEL KAMM BRILLE UHRZEIT WECKER KALENDER SONNTAG MONTAG FREITAG").split(" ")
    .map(function (w) { return w.replace(/AE/g, "Ä").replace(/OE/g, "Ö").replace(/UE/g, "Ü"); })
    .filter(function (w) { return w.length >= 4 && w.length <= 9; });

  var sal = {};
  var SALAT = {
    name: "Buchstabensalat", icon: "🔤",
    start: function () {
      sal.word = WORDS[rnd(WORDS.length)];
      do { sal.mix = shuffle(sal.word.split("")); } while (sal.mix.join("") === sal.word);
      sal.used = []; sal.built = ""; sal.hint = false; this.draw();
    },
    draw: function () {
      var won = sal.built === sal.word;
      var h = '<div class="gmsg">' + (won ? "" : "Welches Wort ist das? Buchstaben der Reihe nach antippen") + "</div>";
      h += '<div class="built">' + (sal.built || "&nbsp;") + "</div><div class=\"tiles2\">";
      sal.mix.forEach(function (l, i) { h += g("l", i, l, sal.used.indexOf(i) > -1 ? "used" : ""); });
      h += "</div>";
      if (won) h += '<div class="gwin">🎉 Richtig: ' + sal.word + "</div>" + g("again", 0, "➡ Nächstes Wort", "gopt");
      else {
        if (sal.built.length === sal.word.length) h += '<div class="gmsg">Noch nicht ganz – mit ⌫ korrigieren</div>';
        h += '<div class="gopts" style="grid-template-columns:1fr 1fr">' + g("del", 0, "⌫ Zurück", "gopt") + g("hint", 0, "💡 Tipp", "gopt") + "</div>";
        if (sal.hint) h += '<div class="ghint">Das Wort fängt mit <b>' + sal.word.charAt(0) + "</b> an und endet mit <b>" + sal.word.slice(-1) + "</b>.</div>";
      }
      area().innerHTML = h;
    },
    tap: function (a, b) {
      b = +b;
      if (a === "again") { this.start(); return; }
      if (a === "hint") { sal.hint = true; }
      else if (a === "del") { if (sal.used.length) { sal.used.pop(); sal.built = sal.built.slice(0, -1); } }
      else if (a === "l" && sal.used.indexOf(b) < 0 && sal.built.length < sal.word.length) { sal.used.push(b); sal.built += sal.mix[b]; }
      this.draw();
    }
  };

  var hg = {};
  var RATEN = {
    name: "Wort raten", icon: "❓",
    start: function () { hg.word = WORDS[rnd(WORDS.length)]; hg.tried = []; hg.left = 8; this.draw(); },
    draw: function () {
      var shown = hg.word.split("").map(function (c) { return hg.tried.indexOf(c) > -1 ? c : "_"; }).join("");
      var won = shown === hg.word, lost = hg.left <= 0;
      var h = '<div class="ghint">Noch ' + hg.left + " Fehlversuche erlaubt</div><div class=\"hang\">" + (lost ? hg.word : shown) + "</div>";
      if (won) h += '<div class="gwin">🎉 Erraten!</div>' + g("again", 0, "➡ Nächstes Wort", "gopt");
      else if (lost) h += '<div class="gwin">Schade! Das Wort war ' + hg.word + "</div>" + g("again", 0, "➡ Nächstes Wort", "gopt");
      else {
        h += '<div class="kb6">';
        "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ".split("").forEach(function (c) { h += g("k", c, c, hg.tried.indexOf(c) > -1 ? "used" : ""); });
        h += "</div>";
      }
      area().innerHTML = h;
    },
    tap: function (a, b) {
      if (a === "again") { this.start(); return; }
      if (a === "k" && hg.tried.indexOf(b) < 0 && hg.left > 0) { hg.tried.push(b); if (hg.word.indexOf(b) < 0) hg.left--; this.draw(); }
    }
  };

  /* ---------- Schiebepuzzle ---------- */
  var sp = {};
  function spNb(i) { var r = Math.floor(i / 3), c = i % 3, n = []; if (r > 0) n.push(i - 3); if (r < 2) n.push(i + 3); if (c > 0) n.push(i - 1); if (c < 2) n.push(i + 1); return n; }
  var SCHIEBE = {
    name: "Schiebepuzzle", icon: "🧱",
    start: function () {
      sp.b = [1, 2, 3, 4, 5, 6, 7, 8, 0]; var e = 8, last = -1;
      for (var k = 0; k < 150; k++) { var n = spNb(e).filter(function (x) { return x !== last; }), m = n[rnd(n.length)]; sp.b[e] = sp.b[m]; sp.b[m] = 0; last = e; e = m; }
      sp.moves = 0; this.draw();
    },
    draw: function () {
      var won = sp.b.join() === "1,2,3,4,5,6,7,8,0";
      var h = '<div class="gmsg">' + (won ? "" : "Zahlen 1–8 der Reihe nach ordnen. Zahl neben dem Loch antippen.") + '</div><div class="slide">';
      sp.b.forEach(function (v, i) { h += g("s", i, v || "", v ? "" : "empty"); });
      h += "</div>" + (won ? '<div class="gwin">🎉 Geschafft in ' + sp.moves + " Zügen!</div>" : "");
      area().innerHTML = h;
    },
    tap: function (a, b) {
      b = +b; var e = sp.b.indexOf(0);
      if (spNb(e).indexOf(b) > -1) { sp.b[e] = sp.b[b]; sp.b[b] = 0; sp.moves++; this.draw(); }
    }
  };

  /* ---------- Vier gewinnt ---------- */
  var c4 = {};
  function c4Win(b, p) {
    var d = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < 6; r++) for (var c = 0; c < 7; c++) for (var k = 0; k < 4; k++) {
      var ok = true; for (var s = 0; s < 4; s++) { var rr = r + d[k][0] * s, cc = c + d[k][1] * s;
        if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || b[rr][cc] !== p) { ok = false; break; } }
      if (ok) return true;
    }
    return false;
  }
  function c4Drop(b, c, p) { for (var r = 5; r >= 0; r--) if (!b[r][c]) { b[r][c] = p; return r; } return -1; }
  function c4Copy(b) { return b.map(function (r) { return r.slice(); }); }
  // Computerzug: schaut 5 Züge voraus (Alpha-Beta) und bewertet offene Dreier/Zweier – erkennt Doppel-Drohungen, ist aber nicht unschlagbar
  function c4Wert(b) {
    var w = 0, d = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < 6; r++) if (b[r][3] === 2) w += 3; else if (b[r][3] === 1) w -= 3;
    for (r = 0; r < 6; r++) for (var c = 0; c < 7; c++) for (var k = 0; k < 4; k++) {
      var er = r + d[k][0] * 3, ec = c + d[k][1] * 3; if (er < 0 || er > 5 || ec < 0 || ec > 6) continue;
      var n2 = 0, n1 = 0; for (var s = 0; s < 4; s++) { var v = b[r + d[k][0] * s][c + d[k][1] * s]; if (v === 2) n2++; else if (v === 1) n1++; }
      if (n2 && n1) continue;
      if (n2 === 3) w += 50; else if (n2 === 2) w += 6; if (n1 === 3) w -= 60; else if (n1 === 2) w -= 7;
    }
    return w;
  }
  function c4Such(b, tiefe, al, be, comp) {
    var frei = [3, 2, 4, 1, 5, 0, 6].filter(function (c) { return !b[0][c]; });
    if (!frei.length || !tiefe) return c4Wert(b);
    var best = comp ? -1e9 : 1e9;
    for (var i = 0; i < frei.length; i++) { var t = c4Copy(b); c4Drop(t, frei[i], comp ? 2 : 1);
      var v = c4Win(t, comp ? 2 : 1) ? (comp ? 1e6 + tiefe : -1e6 - tiefe) : c4Such(t, tiefe - 1, al, be, !comp);
      if (comp) { if (v > best) best = v; if (best > al) al = best; } else { if (v < best) best = v; if (best < be) be = best; }
      if (al >= be) break; }
    return best;
  }
  function c4Zug(b, free) {
    var werte = free.map(function (c) { var t = c4Copy(b); c4Drop(t, c, 2); return { c: c, v: c4Win(t, 2) ? 1e7 : c4Such(t, 4, -1e9, 1e9, false) }; });
    var top = Math.max.apply(null, werte.map(function (x) { return x.v; }));
    var gut = werte.filter(function (x) { return x.v >= top - (Math.abs(top) > 1e5 ? 0 : 4); });   // bei fast gleich guten Zügen etwas Abwechslung
    return gut[Math.floor(Math.random() * gut.length)].c;
  }
  var VIER = {
    name: "Vier gewinnt", icon: "🔴",
    start: function () { c4.b = []; for (var r = 0; r < 6; r++) c4.b.push([0, 0, 0, 0, 0, 0, 0]); c4.over = ""; c4.busy = false; this.draw(); },
    draw: function () {
      var h = '<div class="gmsg">' + (c4.over || (window.anr ? anr("Sie sind 🔴 – Spalte antippen", "Du bist 🔴 – Spalte antippen") : "Spalte antippen")) + '</div><div class="c4">';
      for (var r = 0; r < 6; r++) for (var c = 0; c < 7; c++) h += g("c", c, "", c4.b[r][c] === 1 ? "p1" : c4.b[r][c] === 2 ? "p2" : "");
      h += "</div>";
      if (c4.over) h += g("again", 0, "➡ Nochmal spielen", "gopt");
      area().innerHTML = h;
    },
    tap: function (a, b) {
      if (a === "again") { this.start(); return; }
      if (c4.over || c4.busy) return;
      if (c4Drop(c4.b, +b, 1) < 0) return;
      if (c4Win(c4.b, 1)) { c4.over = (window.anr ? anr("🎉 Sie haben gewonnen!", "🎉 Du hast gewonnen!") : "🎉 Gewonnen!"); this.draw(); return; }
      c4.busy = true; this.draw(); var self = this;
      setTimeout(function () {
        var free = [0, 1, 2, 3, 4, 5, 6].filter(function (c) { return !c4.b[0][c]; });
        if (!free.length) { c4.over = "Unentschieden!"; c4.busy = false; self.draw(); return; }
        var pick = c4Zug(c4.b, free);
        c4Drop(c4.b, pick, 2);
        if (c4Win(c4.b, 2)) c4.over = "Der Computer hat gewonnen.";
        else if (c4.b[0].every(function (x) { return x; })) c4.over = "Unentschieden!";
        c4.busy = false; self.draw();
      }, 500);
    }
  };

  /* ---------- Tic-Tac-Toe ---------- */
  var tt = {};
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function ttWin(b, p) { return LINES.some(function (l) { return b[l[0]] === p && b[l[1]] === p && b[l[2]] === p; }); }
  var TTT = {
    name: "Drei gewinnt", icon: "⭕",
    start: function () { tt.b = ["", "", "", "", "", "", "", "", ""]; tt.over = ""; this.draw(); },
    draw: function () {
      var h = '<div class="gmsg">' + (tt.over || (window.anr ? anr("Sie sind ❌ – ein Feld antippen", "Du bist ❌ – ein Feld antippen") : "Ein Feld antippen")) + '</div><div class="ttt">';
      tt.b.forEach(function (v, i) { h += g("t", i, v === "X" ? "❌" : v === "O" ? "⭕" : ""); });
      h += "</div>" + (tt.over ? g("again", 0, "➡ Nochmal spielen", "gopt") : "");
      area().innerHTML = h;
    },
    tap: function (a, b) {
      if (a === "again") { this.start(); return; }
      b = +b; if (tt.over || tt.b[b]) return;
      tt.b[b] = "X";
      if (ttWin(tt.b, "X")) { tt.over = (window.anr ? anr("🎉 Sie haben gewonnen!", "🎉 Du hast gewonnen!") : "🎉 Gewonnen!"); this.draw(); return; }
      var free = tt.b.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; });
      if (!free.length) { tt.over = "Unentschieden!"; this.draw(); return; }
      var pick = -1;
      ["O", "X"].forEach(function (p) { if (pick < 0) free.forEach(function (i) { if (pick < 0) { var t = tt.b.slice(); t[i] = p; if (ttWin(t, p)) pick = i; } }); });
      if (pick < 0 && Math.random() < .7 && !tt.b[4]) pick = 4;
      if (pick < 0) pick = free[rnd(free.length)];
      tt.b[pick] = "O";
      if (ttWin(tt.b, "O")) tt.over = "Der Computer hat gewonnen.";
      else if (tt.b.every(function (v) { return v; })) tt.over = "Unentschieden!";
      this.draw();
    }
  };


  /* ---------- Vogelquiz ---------- */
  var BIRDS_PIC = [["🦉", "Eule"], ["🦢", "Schwan"], ["🦆", "Ente"], ["🐧", "Pinguin"], ["🦜", "Papagei"], ["🦅", "Adler"],
    ["🦩", "Flamingo"], ["🕊️", "Taube"], ["🦚", "Pfau"], ["🐓", "Hahn"], ["🦃", "Truthahn"]];
  var BIRDS_FACT = [
    ["Welcher Vogel hat eine rote Brust und singt auch im Winter?", "Rotkehlchen"],
    ["Welcher Vogel klopft Löcher in Baumstämme?", "Specht"],
    ["Welcher Vogel legt seine Eier in fremde Nester?", "Kuckuck"],
    ["Welcher Vogel soll glänzende Dinge stehlen?", "Elster"],
    ["Welcher Vogel bringt der Sage nach die Babys?", "Storch"],
    ["Welcher Vogel singt besonders schön in der Nacht?", "Nachtigall"],
    ["Schwarzer Vogel mit gelbem Schnabel, singt abends vom Dach – wer ist das?", "Amsel"],
    ["Welcher Vogel kreischt am Hafen und am Strand?", "Möwe"],
    ["Welcher kleine braune Vogel tschilpt in der Stadt?", "Spatz"],
    ["Welcher blau-orange Vogel taucht nach kleinen Fischen?", "Eisvogel"],
    ["Welcher große graue Vogel zieht im Herbst trompetend in Keilform nach Süden?", "Kranich"],
    ["Welcher winzige Vogel trägt sein Schwänzchen immer aufgestellt?", "Zaunkönig"],
    ["Welcher Vogel mit blauer Kappe hängt gern am Meisenknödel?", "Blaumeise"],
    ["Welcher Vogel ist ein Zeichen des Friedens?", "Taube"],
    ["Welcher Vogel schlägt ein Rad mit bunten Federn?", "Pfau"],
    ["Welcher Vogel kräht morgens auf dem Bauernhof?", "Hahn"],
    ["Welcher Vogel kann rückwärts fliegen?", "Kolibri"],
    ["Welcher ist der größte Vogel der Welt?", "Strauß"],
    ["Welcher Vogel kann nicht fliegen, aber toll schwimmen und lebt im Eis?", "Pinguin"],
    ["Welcher bunte Vogel kann Wörter nachsprechen?", "Papagei"],
    ["Welcher Vogel wird „König der Lüfte“ genannt?", "Adler"],
    ["Welcher weiße Wasservogel hat einen langen, gebogenen Hals?", "Schwan"],
    ["Welcher Vogel jagt nachts und kann den Kopf weit herumdrehen?", "Eule"],
    ["Welcher Vogel steht oft auf einem Bein und ist rosa?", "Flamingo"]];
  var BIRDN = BIRDS_FACT.map(function (b) { return b[1]; }).concat(BIRDS_PIC.map(function (b) { return b[1]; }))
    .filter(function (v, i, a) { return a.indexOf(v) === i; });
  /* ---------- Punkte und Stufen für alle Spiele ---------- */
  var XP_STUFEN = [0, 60, 150, 280, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000, 5000, 6200, 7600, 9200, 11000];
  function xpGet() { try { return +localStorage.getItem("spielXP") || 0; } catch (e) { return 0; } }
  function stufeVon(xp) { var s = 1; for (var i = 1; i < XP_STUFEN.length; i++) if (xp >= XP_STUFEN[i]) s = i + 1; if (xp >= XP_STUFEN[XP_STUFEN.length - 1]) s += Math.floor((xp - XP_STUFEN[XP_STUFEN.length - 1]) / 2000); return s; }
  function stufeGrenzen(s) { var a = s - 1 < XP_STUFEN.length ? XP_STUFEN[s - 1] : XP_STUFEN[XP_STUFEN.length - 1] + (s - XP_STUFEN.length) * 2000;
    var b = s < XP_STUFEN.length ? XP_STUFEN[s] : XP_STUFEN[XP_STUFEN.length - 1] + (s - XP_STUFEN.length + 1) * 2000; return [a, b]; }
  function xpBar() {
    var xp = xpGet(), s = stufeVon(xp), gr = stufeGrenzen(s), p = Math.max(0, Math.min(100, Math.round((xp - gr[0]) / (gr[1] - gr[0]) * 100)));
    return '<div class="xpbar"><div class="xpst">Stufe ' + s + '</div><div class="xpline"><i style="width:' + p + '%"></i></div><div class="xpnum">' + xp + " Punkte · noch " + (gr[1] - xp) + " bis Stufe " + (s + 1) + "</div></div>";
  }
  function xpShow() { var el = $("xpBox"); if (el) el.innerHTML = xpBar(); }
  function xpAdd(n) {
    var vor = stufeVon(xpGet()), xp = xpGet() + n; try { localStorage.setItem("spielXP", xp); } catch (e) {}
    var t = document.createElement("div"); t.className = "xptoast"; t.textContent = "+" + n; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1300);
    if (stufeVon(xp) > vor) { var u = document.createElement("div"); u.className = "xpup"; u.innerHTML = "Neue Stufe!<b>" + stufeVon(xp) + "</b>"; document.body.appendChild(u); setTimeout(function () { u.remove(); }, 2800);
      try { if (window.gong) window.gong(); if (window.sag) setTimeout(function () { window.sag((window.anr ? anr("Glückwunsch! Sie haben Stufe ", "Glückwunsch! Du hast Stufe ") : "Glückwunsch! Stufe ") + stufeVon(xp) + " erreicht."); }, 1200); } catch (e) {} }
    xpShow();
  }
  window.spielXP = xpAdd; window.xpNeuZeigen = xpShow;
  css.textContent += ".xpbar{background:#fff;border:3px solid #0f766e;border-radius:16px;padding:10px 14px;margin:0 0 14px}.xpst{font-size:24px;font-weight:900;color:#0f766e}" +
    ".xpline{height:14px;background:#e5e7eb;border-radius:99px;overflow:hidden;margin:6px 0}.xpline i{display:block;height:100%;background:linear-gradient(90deg,#0f766e,#22c55e);border-radius:99px;transition:width .6s}" +
    ".xpnum{font-size:17px;color:#555;font-weight:600}.xptoast{position:fixed;right:20px;top:90px;background:#16a34a;color:#fff;font-size:30px;font-weight:900;border-radius:16px;padding:8px 16px;z-index:40;animation:xpt 1.3s ease-out forwards}" +
    "@keyframes xpt{0%{opacity:0;transform:translateY(10px)}20%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-40px)}}" +
    ".xpup{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);background:#ffd400;border:5px solid #17201d;color:#17201d;font-size:30px;font-weight:900;border-radius:26px;padding:20px 34px;text-align:center;z-index:41;box-shadow:0 20px 60px rgba(0,0,0,.4);animation:xpu 2.8s ease forwards}" +
    ".xpup b{display:block;font-size:76px;line-height:1}@keyframes xpu{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}20%{transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{opacity:0}}" +
    ".vimg{display:block;width:100%;max-height:44vh;object-fit:cover;border-radius:18px;background:#e5e7eb;min-height:200px;margin-bottom:12px}" +
    ".tet{display:block;margin:0 auto 10px;background:#17201d;border-radius:12px;touch-action:none}.tetpad{display:grid;grid-template-columns:88px repeat(4,1fr);gap:8px}.tetpad div{background:#0f766e;color:#fff;border-radius:16px;font-size:34px;font-weight:900;text-align:center;padding:16px 0;box-shadow:0 4px 0 #0b4f4a}";

  /* ---------- Vogelquiz: Rätsel, Bilder, Stimmen, Fakten ---------- */
  var VOEGEL = [["Amsel", "Turdus merula", "Amsel"], ["Rotkehlchen", "Erithacus rubecula", "Rotkehlchen"], ["Kohlmeise", "Parus major", "Kohlmeise"],
    ["Blaumeise", "Cyanistes caeruleus", "Blaumeise"], ["Buchfink", "Fringilla coelebs", "Buchfink"], ["Spatz", "Passer domesticus", "Haussperling"],
    ["Star", "Sturnus vulgaris", "Star (Vogel)"], ["Kuckuck", "Cuculus canorus", "Kuckuck"], ["Zaunkönig", "Troglodytes troglodytes", "Zaunkönig"],
    ["Elster", "Pica pica", "Elster (Vogel)"], ["Ringeltaube", "Columba palumbus", "Ringeltaube"], ["Buntspecht", "Dendrocopos major", "Buntspecht"],
    ["Storch", "Ciconia ciconia", "Weißstorch"], ["Schwan", "Cygnus olor", "Höckerschwan"], ["Stockente", "Anas platyrhynchos", "Stockente"],
    ["Nachtigall", "Luscinia megarhynchos", "Nachtigall"], ["Feldlerche", "Alauda arvensis", "Feldlerche"], ["Eichelhäher", "Garrulus glandarius", "Eichelhäher"],
    ["Grünfink", "Chloris chloris", "Grünfink"], ["Stieglitz", "Carduelis carduelis", "Stieglitz"], ["Mauersegler", "Apus apus", "Mauersegler"],
    ["Rauchschwalbe", "Hirundo rustica", "Rauchschwalbe"], ["Kranich", "Grus grus", "Kranich"], ["Waldkauz", "Strix aluco", "Waldkauz"],
    ["Eisvogel", "Alcedo atthis", "Eisvogel"], ["Graureiher", "Ardea cinerea", "Graureiher"], ["Silbermöwe", "Larus argentatus", "Silbermöwe"],
    ["Kolkrabe", "Corvus corax", "Kolkrabe"], ["Gimpel", "Pyrrhula pyrrhula", "Gimpel"], ["Bachstelze", "Motacilla alba", "Bachstelze"]];
  var V_L = [["Bekannte Vögel", 15], ["Alle Vögel", VOEGEL.length]];
  var V_M = [["Rätselfragen", "raetsel"], ["Bilder erraten", "bild"], ["Stimmen erraten", "stimme"], ["Gemischt", "mix"], ["Vogel-Fakten", "fakt"]];
  var WAPI = "https://de.wikipedia.org/w/api.php?format=json&origin=*&", CAPI = "https://commons.wikimedia.org/w/api.php?format=json&origin=*&";
  function jget(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function vCache(k, make) { var c = null; try { c = localStorage.getItem(k); } catch (e) {} if (c) return Promise.resolve(c);
    return make().then(function (v) { if (v) { try { localStorage.setItem(k, v); } catch (e) {} } return v; }); }
  function vBild(v) { return vCache("vb_" + v[1], function () { return jget(WAPI + "action=query&prop=pageimages&piprop=thumbnail&pithumbsize=800&redirects=1&titles=" + encodeURIComponent(v[2]))
    .then(function (d) { var p = d.query.pages, k = Object.keys(p)[0]; return p[k].thumbnail ? p[k].thumbnail.source : ""; }); }); }
  // Vogelstimme: nur Aufnahmen aus der Kategorie der Art mit dem lateinischen Namen im Dateinamen, keine Musik oder Chöre
  var V_SCHLECHT = /chor|choir|choral|lied|song by|music|musik|orchest|piano|klavier|gedicht|poem|vortrag|lesung|spoken|interview|radio|hörspiel|composition|komposition|messiaen|sinfon|symphon|\.mid$/i;
  function vStimme(v) { return vCache("vs2_" + v[1], function () {
    var lat = v[1].toLowerCase(), gen = lat.split(" ")[0];
    var such = function (q) { return jget(CAPI + "action=query&list=search&srnamespace=6&srlimit=25&srsearch=" + encodeURIComponent(q)).then(function (d) { return (d.query.search || []).map(function (h) { return h.title; }); }, function () { return []; }); };
    return Promise.all([such('intitle:"' + v[1] + '" filetype:audio'), such('deepcat:"' + v[1] + '" filetype:audio')]).then(function (r) {
      var hits = r[0].concat(r[1]).filter(function (t, i, a) { return a.indexOf(t) === i; })
        .filter(function (t) { var x = t.toLowerCase().replace(/_/g, " "); return x.indexOf(lat) > -1 && !V_SCHLECHT.test(t); });
      // Xeno-canto-Aufnahmen und "song/Gesang" zuerst, Rufe danach
      hits.sort(function (a, b) { var s = function (t) { return (/xc\d|xeno/i.test(t) ? 0 : 2) + (/song|gesang|singing/i.test(t) ? 0 : 1); }; return s(a) - s(b); });
      if (!hits.length) return "";
      return jget(CAPI + "action=query&prop=videoinfo&viprop=url|derivatives|size|mime&titles=" + encodeURIComponent(hits.slice(0, 10).join("|"))).then(function (e) {
        var p = e.query.pages, liste = [];
        Object.keys(p).forEach(function (k) { var vi = p[k].videoinfo && p[k].videoinfo[0]; if (!vi) return;
          if (vi.duration && (vi.duration < 3 || vi.duration > 120)) return;   // zu kurz oder lange Tonaufnahme
          var u = /\.mp3$/i.test(vi.url) ? vi.url : "";
          (vi.derivatives || []).forEach(function (dv) { if (!u && (/mpeg|mp3/i.test(dv.type || "") || /\.mp3$/i.test(dv.src || ""))) u = dv.src; });
          if (u) liste.push({ u: u, r: hits.indexOf(p[k].title) }); });
        liste.sort(function (a, b) { return a.r - b.r; });
        return liste.length ? liste[0].u : "-";   // "-" = für diese Art nichts Gutes, nicht dauernd neu suchen
      }); }); }).then(function (u) { return u === "-" ? "" : u; }); }
  function vFakt(v) { return jget(WAPI + "action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=" + encodeURIComponent(v[2])).then(function (d) {
    var p = d.query.pages, t = (p[Object.keys(p)[0]].extract || "").replace(/\s*\([^)]*\)/g, "").trim(); var s = (t.match(/[^.!?]+[.!?]+/g) || [t]).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 30; });
    if (s.length < 2) return t.slice(0, 400); var i = 1 + rnd(Math.max(1, s.length - 1)); return s[0] + " " + (s[i] || ""); }); }
  /* Vogelstimmen für den Münzschieber: 54 Arten, bis zu 5 verschiedene Aufnahmen je Art.
     Jede Art kommt erst wieder dran, wenn alle anderen dran waren (Reihenfolge wird gemerkt). */
  var VOEGEL_MEHR = [["Singdrossel", "Turdus philomelos", "Singdrossel"], ["Mönchsgrasmücke", "Sylvia atricapilla", "Mönchsgrasmücke"], ["Zilpzalp", "Phylloscopus collybita", "Zilpzalp"], ["Fitis", "Phylloscopus trochilus", "Fitis"],
    ["Goldammer", "Emberiza citrinella", "Goldammer"], ["Kleiber", "Sitta europaea", "Kleiber"], ["Heckenbraunelle", "Prunella modularis", "Heckenbraunelle"], ["Hausrotschwanz", "Phoenicurus ochruros", "Hausrotschwanz"],
    ["Gartenrotschwanz", "Phoenicurus phoenicurus", "Gartenrotschwanz"], ["Pirol", "Oriolus oriolus", "Pirol"], ["Grünspecht", "Picus viridis", "Grünspecht"], ["Schwarzspecht", "Dryocopus martius", "Schwarzspecht"],
    ["Mäusebussard", "Buteo buteo", "Mäusebussard"], ["Turmfalke", "Falco tinnunculus", "Turmfalke"], ["Uhu", "Bubo bubo", "Uhu"], ["Waldohreule", "Asio otus", "Waldohreule"],
    ["Rabenkrähe", "Corvus corone", "Rabenkrähe"], ["Dohle", "Coloeus monedula", "Dohle"], ["Türkentaube", "Streptopelia decaocto", "Türkentaube"], ["Kiebitz", "Vanellus vanellus", "Kiebitz"],
    ["Austernfischer", "Haematopus ostralegus", "Austernfischer"], ["Lachmöwe", "Chroicocephalus ridibundus", "Lachmöwe"], ["Graugans", "Anser anser", "Graugans"], ["Blässhuhn", "Fulica atra", "Blässhuhn"]];
  function vStimmen(v) {   // Liste von Aufnahmen (als JSON gemerkt)
    return vCache("vs3_" + v[1], function () {
      var lat = v[1].toLowerCase();
      var such = function (q) { return jget(CAPI + "action=query&list=search&srnamespace=6&srlimit=30&srsearch=" + encodeURIComponent(q)).then(function (d) { return (d.query.search || []).map(function (h) { return h.title; }); }, function () { return []; }); };
      return Promise.all([such('intitle:"' + v[1] + '" filetype:audio'), such('deepcat:"' + v[1] + '" filetype:audio')]).then(function (r) {
        var hits = r[0].concat(r[1]).filter(function (t, i, a) { return a.indexOf(t) === i; }).filter(function (t) { var x = t.toLowerCase().replace(/_/g, " "); return x.indexOf(lat) > -1 && !V_SCHLECHT.test(t); });
        hits.sort(function (a, b) { var s = function (t) { return (/xc\d|xeno/i.test(t) ? 0 : 2) + (/song|gesang|singing/i.test(t) ? 0 : 1); }; return s(a) - s(b); });
        if (!hits.length) return "[]";
        return jget(CAPI + "action=query&prop=videoinfo&viprop=url|derivatives|size|mime&titles=" + encodeURIComponent(hits.slice(0, 14).join("|"))).then(function (e) {
          var p = e.query.pages, liste = [];
          Object.keys(p).forEach(function (k) { var vi = p[k].videoinfo && p[k].videoinfo[0]; if (!vi) return; if (vi.duration && (vi.duration < 3 || vi.duration > 120)) return;
            var u = /\.mp3$/i.test(vi.url) ? vi.url : ""; (vi.derivatives || []).forEach(function (dv) { if (!u && (/mpeg|mp3/i.test(dv.type || "") || /\.mp3$/i.test(dv.src || ""))) u = dv.src; });
            if (u) liste.push({ u: u, r: hits.indexOf(p[k].title) }); });
          liste.sort(function (a, b) { return a.r - b.r; });
          return JSON.stringify(liste.slice(0, 5).map(function (x) { return x.u; })); }); });
    }).then(function (t) { try { return JSON.parse(t) || []; } catch (e) { return []; } }); }
  function vBeutel() { var alle = VOEGEL.concat(VOEGEL_MEHR), b = []; try { b = JSON.parse(localStorage.getItem("vgBeutel") || "[]"); } catch (e) {}
    b = b.filter(function (n) { return alle.some(function (x) { return x[0] === n; }); });
    if (!b.length) b = alle.map(function (x) { return x[0]; }).sort(function () { return Math.random() - .5; });
    var name = b.shift(); try { localStorage.setItem("vgBeutel", JSON.stringify(b)); } catch (e) {}
    return alle.filter(function (x) { return x[0] === name; })[0]; }
  window.vogelStimmenZahl = function () { return VOEGEL.length + VOEGEL_MEHR.length; };
  // Eine Vogelstimmen-Frage für andere Stellen (z. B. Münzschieber): { snd, a, opts }
  window.vogelStimmeFrage = function (versuch) { var alle = VOEGEL.concat(VOEGEL_MEHR), names = alle.map(function (x) { return x[0]; }), v = vBeutel();
    return vStimmen(v).then(function (l) { if (!l.length) throw 0; var nr = 0; try { nr = (+localStorage.getItem("vgNr_" + v[1]) || 0) % l.length; localStorage.setItem("vgNr_" + v[1], nr + 1); } catch (e) {}
      return { snd: l[nr], a: v[0], opts: opts(v[0], names) }; }).catch(function () { if ((versuch || 0) < 6) return window.vogelStimmeFrage((versuch || 0) + 1); throw 0; }); };
  var VOGEL = (function () {
    var lv = 0, md = 3, menu = true, q = null, answered = false, right = 0, total = 0, loading = false, audio = null, zuletzt = [], vor = null, vorM = -1;
    try { lv = +localStorage.getItem("vgLv") || 0; md = localStorage.getItem("vgMd"); md = md === null ? 3 : +md; if (md >= V_M.length) md = 3; if (lv >= V_L.length) lv = 0; } catch (e) {}
    function pool() { return VOEGEL.slice(0, V_L[lv][1]); }
    function stopA() { try { if (audio) { audio.pause(); audio = null; } } catch (e) {} }
    function raetsel() { var f = BIRDS_FACT[rnd(BIRDS_FACT.length)]; return Promise.resolve({ q: f[0], a: f[1], opts: opts(f[1], BIRDN) }); }
    function makeQ() {
      var m = V_M[md][1], P = pool(), names = P.map(function (x) { return x[0]; });
      var frei = P.filter(function (x) { return zuletzt.indexOf(x[0]) < 0; }); if (!frei.length) frei = P;
      var v = frei[rnd(frei.length)]; zuletzt.push(v[0]); if (zuletzt.length > Math.min(6, P.length - 2)) zuletzt.shift();
      if (m === "mix") m = ["raetsel", "bild", "stimme"][rnd(3)];
      if (m === "raetsel") return raetsel();
      if (m === "fakt") return vFakt(v).then(function (t) { return { fakt: t || "Dazu wurde gerade nichts gefunden.", a: v[0], v: v }; });
      if (m === "bild") return vBild(v).then(function (u) { if (!u) throw 0; return { q: "Welcher Vogel ist das?", img: u, a: v[0], opts: opts(v[0], names) }; });
      return vStimme(v).then(function (u) { if (!u) throw 0; return { q: "Welcher Vogel singt hier?", snd: u, a: v[0], opts: opts(v[0], names) }; });
    }
    return {
      name: "Vogelquiz", icon: "🐦",
      start: function () { stopA(); menu = true; this.draw(); },
      draw: function (picked) {
        var h = "";
        if (menu) {
          h += '<style>.gmenu .gopt{padding:11px 6px;font-size:20px}</style><div class="gmenu"><div class="gq" style="font-size:22px;margin:4px 0 8px">Welche Vögel?</div><div class="gopts" style="grid-template-columns:1fr 1fr">';
          V_L.forEach(function (l, i) { h += g("lv", i, esc(l[0]), "gopt" + (i === lv ? " right" : "")); });
          h += '</div><div class="gq" style="font-size:22px;margin:12px 0 8px">Welches Spiel?</div><div class="gopts" style="grid-template-columns:1fr 1fr">';
          V_M.forEach(function (m, i) { h += g("md", i, esc(m[0]), "gopt" + (i === md ? " right" : "")); });
          h += '</div></div><div style="margin-top:14px">' + g("go", 0, "▶ Los geht’s", "gopt") + "</div>";
          area().innerHTML = h; return;
        }
        if (loading) { area().innerHTML = '<div class="gq">Einen Moment …</div>'; return; }
        if (q.fakt) {
          area().innerHTML = '<div class="ghint">Vogel-Fakten</div><div class="gq" style="font-size:30px">' + esc(q.a) + "</div>" + (q.img ? '<img class="vimg" alt="" src="' + q.img + '">' : "") +
            '<div class="gopt" style="text-align:left;font-weight:600;line-height:1.45;margin-bottom:12px">' + esc(q.fakt) + "</div>" + g("next", 0, "➡ Noch ein Fakt", "gopt") +
            '<div style="margin-top:12px">' + g("menu", 0, "Spiel wechseln", "gopt") + "</div>"; return;
        }
        h += '<div class="ghint">' + esc(V_L[lv][0]) + " · Richtig: " + right + " von " + total + "</div>";
        if (q.img) h += '<img class="vimg" alt="Vogel" src="' + q.img + '">';
        h += '<div class="gq">' + esc(q.q) + "</div>";
        if (q.snd) h += '<div style="margin-bottom:12px">' + g("play", 0, "🔊 Stimme abspielen", "gopt") + "</div>";
        h += '<div class="gopts">';
        q.opts.forEach(function (o, i) { var cls = "gopt"; if (answered) { if (o === q.a) cls += " right"; else if (i === picked) cls += " wrong"; } h += g("o", i, esc(o), cls); });
        h += "</div>";
        if (answered) h += '<div class="gmsg">' + (q.opts[picked] === q.a ? "✅ Richtig! +10" : "Das war die " + esc(q.a) + ".") + "</div>" + g("next", 0, "➡ Weiter", "gopt") +
          '<div style="margin-top:12px">' + g("menu", 0, "Spiel wechseln", "gopt") + "</div>";
        area().innerHTML = h;
      },
      next: function (tries) {
        var self = this; stopA(); answered = false;
        // schon vorbereitete Frage sofort zeigen: dann spielt die Stimme direkt beim Tippen auf "Weiter" (iPhone erlaubt Ton nur beim Tippen)
        if (vor && vorM === md && !tries) { q = vor; vor = null; loading = false; this.draw(); if (q.snd) this.tap("play"); this.vorbereiten(); return; }
        vor = null; loading = true; this.draw();
        makeQ().then(function (x) {
          q = x; loading = false;
          if (q.fakt) return vBild(q.v).then(function (u) { q.img = u; self.draw(); self.vorbereiten(); }, function () { self.draw(); });
          self.draw(); if (q.snd) self.tap("play"); self.vorbereiten();
        }).catch(function () {
          if ((tries || 0) < 6) return self.next((tries || 0) + 1);   // anderer Vogel, nicht auf Rätsel ausweichen
          loading = false; q = null; area().innerHTML = '<div class="gq">Die Vogelstimmen sind gerade nicht erreichbar.</div>' + g("next", 0, "Nochmal versuchen", "gopt") + '<div style="margin-top:12px">' + g("menu", 0, "Spiel wechseln", "gopt") + "</div>";
        });
      },
      vorbereiten: function (n) {
        var m = md; vorM = md;
        makeQ().then(function (x) { if (m !== md) return;
          if (x.fakt) return vBild(x.v).then(function (u) { x.img = u; vor = x; }, function () { vor = x; });
          if (x.img) { var im = new Image(); im.src = x.img; }   // Bild schon laden
          vor = x; }).catch(function () { if ((n || 0) < 4) VOGEL.vorbereiten((n || 0) + 1); });
      },
      tap: function (a, b) {
        if (a === "lv") { lv = +b; try { localStorage.setItem("vgLv", lv); } catch (e) {} this.draw(); return; }
        if (a === "md") { md = +b; try { localStorage.setItem("vgMd", md); } catch (e) {} this.draw(); return; }
        if (a === "go") { menu = false; right = 0; total = 0; vor = null; this.next(); return; }
        if (a === "menu") { vor = null; this.start(); return; }
        if (a === "next") { this.next(); return; }
        if (a === "play") { if (!q || !q.snd) return; stopA(); audio = new Audio(q.snd); audio.play().catch(function () {}); return; }
        if (answered || !q || q.fakt) return;
        answered = true; total++; stopA(); if (q.opts[+b] === q.a) { right++; xpAdd(10); }
        this.draw(+b);
      }
    };
  })();

  /* ---------- Tetris (ruhig, mit großen Tasten) ---------- */
  var TET = (function () {
    var W = 10, H = 18, S = 26, grid, piece, px, py, timer = null, lines = 0, pts = 0, over = false, lvl = 1;
    var SH = [[[1, 1, 1, 1]], [[1, 1], [1, 1]], [[0, 1, 0], [1, 1, 1]], [[1, 0, 0], [1, 1, 1]], [[0, 0, 1], [1, 1, 1]], [[1, 1, 0], [0, 1, 1]], [[0, 1, 1], [1, 1, 0]]];
    var COL = ["#38bdf8", "#facc15", "#a78bfa", "#60a5fa", "#fb923c", "#f87171", "#4ade80"];
    function neu() { var i = rnd(SH.length); piece = { m: SH[i].map(function (r) { return r.slice(); }), c: i + 1 }; px = Math.floor((W - piece.m[0].length) / 2); py = 0; if (hit(px, py, piece.m)) { over = true; stop(); } }
    function hit(x, y, m) { for (var r = 0; r < m.length; r++) for (var c = 0; c < m[r].length; c++) if (m[r][c]) { var gx = x + c, gy = y + r; if (gx < 0 || gx >= W || gy >= H || (gy >= 0 && grid[gy][gx])) return true; } return false; }
    function rot(m) { return m[0].map(function (_, c) { return m.map(function (r) { return r[c]; }).reverse(); }); }
    function fest() { piece.m.forEach(function (r, ry) { r.forEach(function (v, rx) { if (v && py + ry >= 0) grid[py + ry][px + rx] = piece.c; }); });
      var weg = 0; for (var y = H - 1; y >= 0; y--) if (grid[y].every(Boolean)) { grid.splice(y, 1); grid.unshift(new Array(W).fill(0)); weg++; y++; }
      if (weg) { lines += weg; var add = [0, 10, 25, 45, 70][weg]; pts += add; xpAdd(add); var nl = 1 + Math.floor(lines / 6); if (nl > lvl) { lvl = nl; restart(); } }
      neu(); }
    function fall() { if (!$("tetC") || cur_screen() !== "game") { stop(); return; } if (over) return; if (!hit(px, py + 1, piece.m)) py++; else fest(); draw(); }
    function cur_screen() { var s = document.querySelector(".screen.active"); return s ? s.id : ""; }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function restart() { stop(); timer = setInterval(fall, Math.max(220, 1100 - (lvl - 1) * 110)); }
    function draw() {
      var c = $("tetC"); if (!c) return; var x = c.getContext("2d"); x.fillStyle = "#17201d"; x.fillRect(0, 0, c.width, c.height);
      function box(gx, gy, k) { x.fillStyle = COL[k - 1]; x.fillRect(gx * S + 1, gy * S + 1, S - 2, S - 2); x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(gx * S + 1, gy * S + 1, S - 2, 5); }
      for (var y = 0; y < H; y++) for (var xx = 0; xx < W; xx++) if (grid[y][xx]) box(xx, y, grid[y][xx]);
      if (piece && !over) { var gy = py; while (!hit(px, gy + 1, piece.m)) gy++;
        piece.m.forEach(function (r, ry) { r.forEach(function (v, rx) { if (v) { x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 2; x.strokeRect((px + rx) * S + 3, (gy + ry) * S + 3, S - 6, S - 6); } }); });
        piece.m.forEach(function (r, ry) { r.forEach(function (v, rx) { if (v && py + ry >= 0) box(px + rx, py + ry, piece.c); }); }); }
      $("tetInfo").textContent = "Reihen: " + lines + " · Tempo " + lvl + (over ? " · Spiel vorbei!" : "");
      if (over) $("tetOver").style.display = "";
    }
    return {
      name: "Tetris", icon: "🧱",
      start: function () { grid = []; for (var y = 0; y < H; y++) grid.push(new Array(W).fill(0)); lines = 0; pts = 0; over = false; lvl = 1;
        area().innerHTML = '<div class="ghint" id="tetInfo"></div><canvas id="tetC" class="tet" width="' + W * S + '" height="' + H * S + '" style="width:min(100%,' + W * S + 'px)"></canvas>' +
          '<div id="tetOver" style="display:none;margin-bottom:10px">' + g("again", 0, "Noch einmal spielen", "gopt") + '</div><div class="tetpad"><div style="background:none;box-shadow:none"></div>' +
          g("l", 0, "←") + g("r", 0, "⟳") + g("d", 0, "↓") + g("rr", 0, "→") + "</div>";
        neu(); draw(); restart(); },
      tap: function (a) {
        if (a === "again") { this.start(); return; }
        if (over || !piece) return;
        if (a === "l" && !hit(px - 1, py, piece.m)) px--;
        else if (a === "rr" && !hit(px + 1, py, piece.m)) px++;
        else if (a === "r") { var m = rot(piece.m); if (!hit(px, py, m)) piece.m = m; else if (!hit(px - 1, py, m)) { px--; piece.m = m; } else if (!hit(px + 1, py, m)) { px++; piece.m = m; } }
        else if (a === "d") { while (!hit(px, py + 1, piece.m)) py++; fest(); }
        draw();
      }
    };
  })();

  /* ---------- Englische Vokabeln ---------- */
  var VOK = ("Apfel=apple|Haus=house|Hund=dog|Katze=cat|Baum=tree|Blume=flower|Sonne=sun|Mond=moon|Stern=star|Wasser=water|" +
    "Brot=bread|Milch=milk|Käse=cheese|Butter=butter|Ei=egg|Kaffee=coffee|Tee=tea|Zucker=sugar|Salz=salt|Fisch=fish|" +
    "Tisch=table|Stuhl=chair|Bett=bed|Fenster=window|Tür=door|Garten=garden|Küche=kitchen|Buch=book|Zeitung=newspaper|Brief=letter|" +
    "Mutter=mother|Vater=father|Bruder=brother|Schwester=sister|Tochter=daughter|Sohn=son|Großmutter=grandmother|Enkel=grandson|Freund=friend|Kind=child|" +
    "rot=red|blau=blue|grün=green|gelb=yellow|schwarz=black|weiß=white|groß=big|klein=small|alt=old|neu=new|" +
    "warm=warm|kalt=cold|schön=beautiful|glücklich=happy|müde=tired|schnell=fast|langsam=slow|gut=good|schlecht=bad|teuer=expensive|" +
    "Montag=Monday|Dienstag=Tuesday|Mittwoch=Wednesday|Donnerstag=Thursday|Freitag=Friday|Samstag=Saturday|Sonntag=Sunday|" +
    "Januar=January|März=March|Mai=May|Juni=June|Dezember=December|Winter=winter|Sommer=summer|Frühling=spring|Herbst=autumn|" +
    "eins=one|zwei=two|drei=three|vier=four|fünf=five|sechs=six|sieben=seven|acht=eight|neun=nine|zehn=ten|" +
    "Schiff=ship|Auto=car|Zug=train|Flugzeug=airplane|Straße=street|Stadt=city|Meer=sea|Strand=beach|Berg=mountain|Fluss=river|" +
    "Kirche=church|Schule=school|Arzt=doctor|Geld=money|Uhr=clock|Schlüssel=key|Hut=hat|Schuh=shoe|Kleid=dress|Regenschirm=umbrella|" +
    "Hallo=hello|Danke=thank you|Bitte=please|Ja=yes|Nein=no|Guten Morgen=good morning|Gute Nacht=good night|Auf Wiedersehen=goodbye|" +
    "Weihnachten=Christmas|Geschenk=present|Kerze=candle|Schnee=snow|Kuchen=cake|Vogel=bird|Pferd=horse|Kuh=cow|Schaf=sheep|Maus=mouse").split("|")
    .map(function (x) { return x.split("="); });
  function vok(t) { return t.split("|").map(function (x) { return x.split("="); }); }
  var VOK2 = vok("Frühstück=breakfast|Abendessen=dinner|Gemüse=vegetables|Kartoffel=potato|Erdbeere=strawberry|Zwiebel=onion|Löffel=spoon|Gabel=fork|Messer=knife|Teller=plate|" +
    "Wohnzimmer=living room|Schlafzimmer=bedroom|Treppe=stairs|Dach=roof|Nachbar=neighbour|Spiegel=mirror|Kissen=pillow|Decke=blanket|Schrank=cupboard|Schublade=drawer|" +
    "Wetter=weather|Regen=rain|Wolke=cloud|Gewitter=thunderstorm|Nebel=fog|Jahreszeit=season|Wald=forest|Wiese=meadow|Insel=island|Brücke=bridge|" +
    "Krankenhaus=hospital|Apotheke=pharmacy|Bahnhof=station|Flughafen=airport|Bäckerei=bakery|Bibliothek=library|Rathaus=town hall|Markt=market|Hafen=harbour|Leuchtturm=lighthouse|" +
    "Gesundheit=health|Kopfschmerzen=headache|Schulter=shoulder|Knie=knee|Finger=finger|Herz=heart|Brille=glasses|Zahn=tooth|Gesicht=face|Stimme=voice|" +
    "Hochzeit=wedding|Geburtstag=birthday|Urlaub=holiday|Reise=journey|Koffer=suitcase|Fahrkarte=ticket|Gepäck=luggage|Geschichte=story|Lied=song|Erinnerung=memory|" +
    "fröhlich=cheerful|traurig=sad|ruhig=quiet|laut=loud|hungrig=hungry|durstig=thirsty|freundlich=friendly|wichtig=important|schwierig=difficult|einfach=easy|" +
    "kochen=to cook|lesen=to read|schreiben=to write|singen=to sing|tanzen=to dance|schwimmen=to swim|lachen=to laugh|schlafen=to sleep|träumen=to dream|helfen=to help|" +
    "gestern=yesterday|heute=today|morgen=tomorrow|immer=always|manchmal=sometimes|niemals=never|vielleicht=maybe|zusammen=together|draußen=outside|früh=early");
  var VOK3 = vok("Sehnsucht=longing|Geduld=patience|Gewohnheit=habit|Vergangenheit=past|Zukunft=future|Gegenwart=present|Wahrheit=truth|Zufall=coincidence|Geheimnis=secret|Überraschung=surprise|" +
    "Mut=courage|Zweifel=doubt|Stolz=pride|Neid=envy|Dankbarkeit=gratitude|Freiheit=freedom|Gerechtigkeit=justice|Verantwortung=responsibility|Erfahrung=experience|Entscheidung=decision|" +
    "Schmetterling=butterfly|Eichhörnchen=squirrel|Igel=hedgehog|Möwe=seagull|Schildkröte=tortoise|Libelle=dragonfly|Eule=owl|Storch=stork|Hirsch=stag|Dachs=badger|" +
    "Gänseblümchen=daisy|Löwenzahn=dandelion|Sonnenblume=sunflower|Eiche=oak|Birke=birch|Kastanie=chestnut|Ernte=harvest|Ebbe=low tide|Flut=high tide|Deich=dike|" +
    "Regenbogen=rainbow|Sonnenaufgang=sunrise|Dämmerung=dusk|Schatten=shadow|Horizont=horizon|Brise=breeze|Tau=dew|Frost=frost|Hagel=hail|Dürre=drought|" +
    "Handwerk=craft|Schneider=tailor|Zimmermann=carpenter|Kaufmann=merchant|Seemann=sailor|Werft=shipyard|Anker=anchor|Segel=sail|Kompass=compass|Fracht=cargo|" +
    "großzügig=generous|geizig=stingy|neugierig=curious|schüchtern=shy|zuverlässig=reliable|gemütlich=cosy|seltsam=strange|köstlich=delicious|erschöpft=exhausted|erstaunlich=amazing|" +
    "sich erinnern=to remember|vergessen=to forget|versprechen=to promise|sich wundern=to wonder|flüstern=to whisper|seufzen=to sigh|stricken=to knit|backen=to bake|ernten=to harvest|verzeihen=to forgive|" +
    "trotzdem=nevertheless|allmählich=gradually|plötzlich=suddenly|eigentlich=actually|ungefähr=approximately|inzwischen=meanwhile|außerdem=besides|sofort=immediately|selten=rarely|überall=everywhere");
  var ENG_L = [["Leicht", VOK], ["Mittel", VOK2], ["Schwer", VOK3], ["Alle Stufen", VOK.concat(VOK2, VOK3)]];
  var ENG_M = [["Auf Englisch?", "de"], ["Auf Deutsch?", "en"], ["Gemischt", "mix"], ["Hören und raten", "hear"], ["Stimmt das?", "tf"], ["Zehn am Stück", "ten"]];
  function sayEn(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t.replace(/^to /, "")); u.lang = "en-GB"; u.rate = 0.8; speechSynthesis.speak(u); } catch (e) {} }
  var ENGLISCH = (function () {
    var lv = 0, md = 2, q = null, answered = false, right = 0, total = 0, menu = true, streak = 0, best = 0;
    try { lv = +localStorage.getItem("engLv") || 0; md = +localStorage.getItem("engMd"); if (isNaN(md) || md < 0 || md >= ENG_M.length) md = 2; if (lv >= ENG_L.length) lv = 0; } catch (e) {}
    function makeQ() {
      var L = ENG_L[lv][1], v = L[rnd(L.length)], m = ENG_M[md][1];
      var de = L.map(function (x) { return x[0]; }), en = L.map(function (x) { return x[1]; });
      if (m === "mix" || m === "ten") m = Math.random() < .5 ? "de" : "en";
      if (m === "de") return { q: "Was heißt „" + v[0] + "“ auf Englisch?", a: v[1], opts: opts(v[1], en), say: v[1] };
      if (m === "en") return { q: "Was heißt „" + v[1] + "“ auf Deutsch?", a: v[0], opts: opts(v[0], de), say: v[1] };
      if (m === "hear") return { q: "Welches Wort hören Sie?", a: v[0], opts: opts(v[0], de), say: v[1], hear: true };
      var ok = Math.random() < .5, w = ok ? v : L[rnd(L.length)]; if (w[1] === v[1]) ok = true;
      return { q: "„" + v[0] + "“ heißt auf Englisch „" + w[1] + "“.", a: ok ? "Stimmt" : "Stimmt nicht", opts: ["Stimmt", "Stimmt nicht"], say: v[1], sol: ok ? "" : "Richtig ist: " + v[1] };
    }
    return {
      name: "Englisch", icon: "🇬🇧",
      start: function () { menu = true; this.draw(); },
      go: function () { right = 0; total = 0; streak = 0; menu = false; this.next(); },
      next: function () { q = makeQ(); answered = false; this.draw(); if (q.hear) sayEn(q.say); },
      draw: function (picked) {
        var h = "";
        if (menu) {
          h += '<style>.gmenu .gopt{padding:11px 6px;font-size:20px}</style><div class="gmenu"><div class="gq" style="font-size:22px;margin:4px 0 8px">Wie schwer?</div><div class="gopts" style="grid-template-columns:1fr 1fr">';
          ENG_L.forEach(function (l, i) { h += g("lv", i, esc(l[0]), "gopt" + (i === lv ? " right" : "")); });
          h += '</div><div class="gq" style="font-size:22px;margin:12px 0 8px">Welches Spiel?</div><div class="gopts" style="grid-template-columns:1fr 1fr">';
          ENG_M.forEach(function (m, i) { h += g("md", i, esc(m[0]), "gopt" + (i === md ? " right" : "")); });
          h += "</div></div>" + '<div style="margin-top:14px">' + g("go", 0, "▶ Los geht’s", "gopt") + "</div>";
          area().innerHTML = h; return;
        }
        var ten = ENG_M[md][1] === "ten";
        if (ten && total >= 10 && !answered) {
          area().innerHTML = '<div class="gwin">' + right + " von 10 richtig" + (right >= 8 ? " – wunderbar!" : right >= 5 ? " – gut gemacht!" : ". Gleich noch einmal?") + "</div>" + g("go", 0, "Noch eine Runde", "gopt") + '<div style="margin-top:12px">' + g("menu", 0, "Stufe oder Spiel ändern", "gopt") + "</div>"; return;
        }
        h += '<div class="ghint">' + esc(ENG_L[lv][0]) + " · " + (ten ? "Frage " + Math.min(total + (answered ? 0 : 1), 10) + " von 10 · " : "") + "Richtig: " + right + " von " + total + (best > 2 ? " · Beste Serie: " + best : "") + "</div>";
        h += '<div class="gq">' + esc(q.q) + "</div>";
        if (q.hear) h += '<div style="margin-bottom:12px">' + g("say", 0, "🔊 Noch einmal hören", "gopt") + "</div>";
        h += '<div class="gopts">';
        q.opts.forEach(function (o, i) { var cls = "gopt"; if (answered) { if (o === q.a) cls += " right"; else if (i === picked) cls += " wrong"; } h += g("o", i, esc(o), cls); });
        h += "</div>";
        if (answered) h += '<div class="gmsg">' + (q.opts[picked] === q.a ? "✅ Richtig!" : (q.sol || "Die richtige Antwort ist grün.")) + "</div>" +
          (q.hear ? "" : '<div style="margin-bottom:12px">' + g("say", 0, "🔊 Englisch anhören", "gopt") + "</div>") + g("next", 0, "➡ Weiter", "gopt") +
          '<div style="margin-top:12px">' + g("menu", 0, "Stufe oder Spiel ändern", "gopt") + "</div>";
        area().innerHTML = h;
      },
      tap: function (a, b) {
        if (a === "lv") { lv = +b; try { localStorage.setItem("engLv", lv); } catch (e) {} this.draw(); return; }
        if (a === "md") { md = +b; try { localStorage.setItem("engMd", md); } catch (e) {} this.draw(); return; }
        if (a === "go") { this.go(); return; }
        if (a === "menu") { this.start(); return; }
        if (a === "say") { sayEn(q.say); return; }
        if (a === "next") { this.next(); return; }
        if (answered) return;
        answered = true; total++;
        if (q.opts[+b] === q.a) { right++; streak++; if (streak > best) best = streak; xpAdd(streak >= 5 ? 15 : 10); } else streak = 0;
        this.draw(+b);
      }
    };
  })();

  var MUSIKQ = quizGame("Musik-Quiz", "🎼", function () { var m = MQ[rnd(MQ.length)]; return { q: "Wer komponierte " + m[0].replace(/^(Die|Den|Das|Eine) /, function (s) { return s.toLowerCase(); }) + "?", a: m[1], opts: opts(m[1], MQN) }; });

  /* ---------- Einbindung ---------- */
  var GAMES = [window.MUENZ_SPIEL, SUDOKU, MEMORY, VOGEL, TET, ENGLISCH, MUSIKQ, SPRICH, SALAT, RECHNEN, SCHIEBE, VIER, TTT, STAEDTE, RATEN].filter(Boolean);
  var cur = null;
  var tiles = ""; GAMES.forEach(function (gm, i) { tiles += '<div class="tile" data-act="openGame" data-a="' + i + '"><span>' + gm.icon + "</span>" + gm.name + "</div>"; });
  $("gameTiles").innerHTML = tiles;
  var xb = document.createElement("div"); xb.id = "xpBox"; $("gameTiles").parentNode.insertBefore(xb, $("gameTiles")); xpShow();
  // Gewinne in allen anderen Spielen: sobald eine Gewinn-Meldung erscheint, gibt es 30 Punkte
  var winSeen = false; new MutationObserver(function () { var w = area().querySelector(".gwin"); if (w && !winSeen) { winSeen = true; if (cur !== ENGLISCH && cur !== VOGEL) xpAdd(30); } if (!w) winSeen = false; }).observe(area(), { childList: true });
  window.SPIEL_NR = function (teil) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].name.indexOf(teil) > -1) return i; return 0; }; window.MUENZ_NR = window.SPIEL_NR("Münzschieber");
  ACT.openGame = function (i) { cur = GAMES[+i]; xpShow(); $("gameName").textContent = cur.icon + " " + cur.name; show("game"); cur.start(); };
  ACT.gNew = function () { if (cur) cur.start(); };
  ACT.g = function (a, b) { if (cur) cur.tap(a, b); };
})();
