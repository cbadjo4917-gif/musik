/* ---------- Beschriftungen für VoiceOver ----------
   Alle Knöpfe der App sind einfache Felder mit data-act; VoiceOver erkennt sie nicht als Knopf und liest bei reinen
   Zeichen (Pfeile, Mikrofon, Löschen) nichts Brauchbares vor. Hier bekommen sie Rolle, Namen und Auswahl-Zustand.
   Das ist unsichtbar: kein Aussehen, kein Tippen und keine Ansage ändert sich. Vorhandene Angaben bleiben, wie sie sind. */
(function () {
  if (!window.MutationObserver) return;
  // Knöpfe, die nur ein Zeichen zeigen: [Auswahl, Name]
  var NAMEN = [
    ['[data-act="voice"]', "Suche sprechen"], ['.cback[data-act="go"]', "Zurück"], ["#kiOrb", "Mit der Künstlichen Intelligenz sprechen"],
    ['[data-act="kaZoom"][data-a="1"], [data-act="hiZoom"][data-a="1"]', "Karte größer"], ['[data-act="kaZoom"][data-a="-1"], [data-act="hiZoom"][data-a="-1"]', "Karte kleiner"],
    ['[data-act="heimTag"][data-a="-1"]', "Einen Tag zurück"], ['[data-act="heimTag"][data-a="1"]', "Einen Tag weiter"],
    ['[data-act="buchBl"][data-b="-1"]', "Vorige Seite"], ['[data-act="buchBl"][data-b="1"]', "Nächste Seite"],
    ['[data-act="pinTaste"][data-a="x"], [data-act="key"][data-a="DEL"]', "Letztes Zeichen löschen"], ['[data-act="key"][data-a="CLR"]', "Alles löschen"],
    ['[data-act="key"][data-a="."]', "Punkt"], ['[data-act="key"][data-a=","]', "Komma"], ['[data-act="key"][data-a="!"]', "Ausrufezeichen"], ['[data-act="key"][data-a="?"]', "Fragezeichen"],
    ["#setupToken", "Zugangscode"], ["#kiKey", "Schlüssel für die Künstliche Intelligenz"], ["#kiAnrede", "Anrede"], ["#kiModel", "Modell"]
  ];
  // Bilder: "" heißt schmückend (der Name steht als Text daneben)
  var BILDER = [["#chatList [data-act=\"photo\"] img, #fotoGrid img", "Foto ansehen"], ["#bigphoto img", "Foto in groß"], ["#confirmText img", "Dieses Foto wird verschickt"], ["img", ""]];
  // Auswahl-Knöpfe: der gewählte trägt die Klasse on oder an
  var WAHL = '.gtabs [data-act], [data-act="lexTopic"], [data-act="lesenArt"], [data-act="lesenOrd"], [data-act="kaArt"], .rat[data-act]:not(.aus)';

  function alle(s, f) { [].forEach.call(document.querySelectorAll(s), f); }
  function setze(e, n, w) { if (e.getAttribute(n) !== w) e.setAttribute(n, w); }
  function beschriften() {
    // ohne Rolle: das Laufband (liest sich selbst vor) und Felder, in denen weitere Knöpfe stecken
    alle("[data-act]:not([role]):not(button):not(a):not(input), label.cb:not([role])", function (e) { if (e.id === "ticker" || e.id === "ver" || e.querySelector("[data-act], button, a, input")) return; e.setAttribute("role", "button"); });
    NAMEN.forEach(function (n) { alle(n[0], function (e) { if (!e.hasAttribute("aria-label")) e.setAttribute("aria-label", n[1]); }); });
    alle('[data-act="openDoor"]:not([aria-label])', function (e) { var k = e.classList;
      e.setAttribute("aria-label", "Türchen " + e.getAttribute("data-a") + (k.contains("locked") ? ", noch zu" : k.contains("today") ? ", heute" : k.contains("opened") ? ", schon geöffnet" : "")); });
    BILDER.forEach(function (b) { alle(b[0], function (e) { if (!e.hasAttribute("alt")) e.alt = b[1]; }); });
    alle(WAHL, function (e) { setze(e, "aria-pressed", e.classList.contains("on") || e.classList.contains("an") ? "true" : "false"); });
    // Geheimzahl: Punkte lesbar, aber bewusst ohne selbsttätige Ansage
    alle("#kPin .kpp", function (e) { setze(e, "role", "img"); setze(e, "aria-label", e.querySelectorAll("i.v").length + " von 4 Ziffern eingegeben"); });
    alle("#ver", function (e) { setze(e, "aria-hidden", "true"); });   // unsichtbare Versionsnummer
  }
  var geplant = null;
  function bald() { if (!geplant) geplant = setTimeout(function () { geplant = null; try { beschriften(); } catch (e) {} }, 250); }
  new MutationObserver(bald).observe(document.body, { childList: true, subtree: true });
  ["touchend", "click"].forEach(function (e) { document.addEventListener(e, bald, { passive: true, capture: true }); });   // Auswahl kann sich ohne neuen Inhalt ändern
  beschriften();
})();
