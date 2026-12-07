/* ---------- Aufgeräumte Unterseiten ----------
   Oben sofort Inhalt statt Kopf-Stapel: Zurück-Knopf und Überschrift in einer Zeile, KI-Hinweis schmal,
   doppelte „Antippen“-Hinweise weg. Radio steckt jetzt in Musik statt als eigene Kachel auf dem Start. */
(function () {
  var css = document.createElement("style");
  css.textContent =
    ".kopf{display:flex;align-items:center;gap:12px;margin:0 0 12px}" +
    ".kopf > .big.back{flex:none;width:auto!important;margin:0!important;padding:12px 18px!important;font-size:21px!important;min-height:0!important;display:flex;align-items:center;gap:8px;white-space:nowrap}" +
    ".kopf > .big.back svg,.kopf > .big.back .rpfeil{width:30px!important;height:30px!important}" +
    ".kopf > h1{flex:1;margin:0!important;text-align:left!important;font-size:clamp(26px,6vw,36px)!important;line-height:1.1;padding:0!important}" +
    "body.retro .kopf > h1{background:none!important;border:0!important}body.retro .kopf > h1:after,body.retro .kopf > h1:before{display:none!important}" +
    ".kihier{padding:4px 14px 4px 4px!important;margin:0 0 12px!important;border-radius:16px!important}.kihier canvas{width:46px!important;height:46px!important}" +
    ".kihier .bl{font-size:16px!important;display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px}.kihier .bl small{display:inline!important;font-size:19px!important;margin:0!important}" +
    ".tvknoepfe{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}.tvknoepfe .big{margin:0!important;font-size:21px!important;padding:14px 10px!important;display:flex;flex-direction:column;justify-content:center}" +
    ".tvknoepfe .big small{font-size:15px!important}" +
    "#musikRadio h2{margin-top:4px}.sbar{display:flex!important;gap:10px}.sbar .field{flex:1 1 auto;min-width:0}.sbar .mic{flex:none!important;width:76px!important}";
  document.head.appendChild(css);

  /* Radio in Musik: die beliebtesten Sender gleich oben, „Alle Sender“ führt zur Radio-Seite */
  var mt = document.getElementById("musikTiles");
  if (mt && window.RADIO) {
    var r = document.createElement("div"); r.id = "musikRadio";
    var h = "<h2>Radio – live</h2><div class=\"tiles\">";
    [0, 1, 2, 3].forEach(function (i) { if (RADIO[i]) h += '<div class="tile" data-act="radioAn" data-a="' + i + '"><span>📻</span>' + RADIO[i][0] + "</div>"; });
    h += '<div class="tile" data-act="go" data-a="radio"><span>📻</span>Alle Sender</div></div>';
    r.innerHTML = h; mt.parentNode.insertBefore(r, mt);
  }
  // Radio-Seite führt zurück zur Musik, nicht zum Start
  var rs = document.getElementById("radio");
  if (rs) [].forEach.call(rs.querySelectorAll(".big.back"), function (b) { b.setAttribute("data-a", "musik"); b.innerHTML = b.innerHTML.replace(/Zurück zum Start/, "Zurück zur Musik"); });
  // Kachel „Radio“ auf dem Startbildschirm entfällt
  var rt = document.querySelector('#home .ht[data-a="radio"]'); if (rt) rt.parentNode.removeChild(rt);

  /* Fernsehen: die zwei großen Knöpfe nebeneinander */
  var tv = document.getElementById("tv");
  if (tv) { var g1 = tv.querySelector('.big[data-act="guide"][data-a="jetzt"]'), g2 = tv.querySelector('.big[data-act="guide"][data-a="krimi"]');
    if (g1 && g2) { var w = document.createElement("div"); w.className = "tvknoepfe"; g1.parentNode.insertBefore(w, g1); w.appendChild(g1); w.appendChild(g2); } }

  /* Kopfzeile: Zurück + Überschrift in einer Zeile, doppelte Hinweise weg */
  function aufraeumen() {
    [].forEach.call(document.querySelectorAll("section.screen"), function (s) {
      if (s.id === "home" || s.querySelector(":scope > .kopf")) return;
      var b = s.firstElementChild, t = b && b.nextElementSibling;
      if (!b || !t || !b.classList.contains("back") || t.tagName !== "H1") return;
      var k = document.createElement("div"); k.className = "kopf"; s.insertBefore(k, b); k.appendChild(b); k.appendChild(t);
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null, false), n;
      while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/Zurück zu(m|r)? [^\n]+/, "Zurück").replace(/Zurück zur Musik/, "Zurück");
    });
    [].forEach.call(document.querySelectorAll("section.screen .hint.center"), function (x) {
      if (/antippen/i.test(x.textContent) && x.textContent.length < 60) x.style.display = "none"; });
    // Mikrofon-Knopf: im 70er-Design wurde das Emoji entfernt, dann ein gezeichnetes Mikrofon
    [].forEach.call(document.querySelectorAll(".sbar .mic"), function (m) { if (!m.textContent.trim() && !m.querySelector("svg"))
      m.innerHTML = '<svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto"><rect x="17" y="6" width="14" height="24" rx="7"/><path d="M11 23a13 13 0 0 0 26 0M24 36v6M17 42h14"/></svg>'; });
    [].forEach.call(document.querySelectorAll(".kihier .bl"), function (bl) { var f = bl.firstChild; if (f && f.nodeType === 3 && /Einfach fragen/.test(f.nodeValue)) f.nodeValue = "Frag mich:"; });
  }
  aufraeumen(); setTimeout(aufraeumen, 600); setTimeout(aufraeumen, 2500);
  if (typeof GO_OK !== "undefined" && GO_OK.indexOf("radio") < 0) GO_OK.push("radio");
})();
