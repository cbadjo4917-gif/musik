/* ---------- Im Haus: Veranstaltungen und Speiseplan des Heims (heim.json) ----------
   Seite „Heute im Haus“ (unter Zeitvertreib), Wissen für die KI und eine freundliche Erinnerung
   etwa 15 Minuten vor jeder Veranstaltung, bei der die KI sie zum Hingehen ermuntert. */
(function () {
  var H = null, tagOffset = 0;
  function laden() { return fetch("heim.json?t=" + Math.floor(Date.now() / 3600000), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d) H = d; return H; }).catch(function () { return H; }); }
  laden(); setInterval(laden, 3 * 3600000);

  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function raum(k) { return k && H && H.rooms && H.rooms[k] ? H.rooms[k].replace(/\s*\(laut Plan\)/, "") : ""; }
  function tag(d) { if (!H) return null; var k = iso(d); return (H.activities_by_day || []).filter(function (x) { return x.date === k; })[0] || null; }
  function essen(d) { if (!H || !H.meal_plan) return null; var k = iso(d); return (H.meal_plan.days || []).filter(function (x) { return x.date === k; })[0] || null; }
  function sauber(t) { return String(t || "").replace(/\s*\(?mit Anmeldung\)?/i, "").trim(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Seite ---------- */
  var css = document.createElement("style");
  css.textContent = "#heim .hmnav{display:flex;align-items:center;gap:10px;margin:6px 0 12px}#heim .hmnav .big{flex:none;width:84px;margin:0;padding:14px 0;font-size:30px}#heim .hmnav h2{flex:1;text-align:center;margin:0;font-size:clamp(22px,3.4vw,30px)}" +
    "#heim .hmsp{font-size:18px;color:#7c2d12;font-weight:800;text-align:center;margin:-6px 0 10px}" +
    "#heim .hmev{display:flex;gap:14px;align-items:flex-start;background:#fffaf0;border:3px solid #e6d6b8;border-radius:16px;padding:12px 14px;margin-bottom:10px}" +
    "#heim .hmev.vorbei{opacity:.45}#heim .hmev.hl{border-color:#dc2626;background:#fff1f0}#heim .hmev.jetzt{border-color:#15803d;background:#ecfdf3}" +
    "#heim .hmev b{flex:none;font-size:clamp(22px,3vw,28px);min-width:3.4em;color:#3b2314}#heim .hmev div{font-size:clamp(20px,2.7vw,25px);font-weight:700;line-height:1.25}" +
    "#heim .hmev small{display:block;font-size:clamp(16px,2.1vw,19px);font-weight:600;color:#6b5a4a;margin-top:3px}" +
    "#heim h3{font-size:clamp(22px,3vw,27px);margin:18px 0 8px}#heim .hmes{background:#fffaf0;border:3px solid #e6d6b8;border-radius:16px;padding:12px 16px;font-size:clamp(19px,2.6vw,23px);line-height:1.35}" +
    "#heim .hmes p{margin:0 0 8px}#heim .hmes p:last-child{margin:0}#heim .hmes i{font-style:normal;font-weight:800;color:#7c2d12;display:block;font-size:.85em}#heim .hmleer{font-size:20px;color:#6b5a4a;padding:10px 4px}";
  document.head.appendChild(css);
  var sec = document.createElement("section"); sec.id = "heim"; sec.className = "screen";
  sec.innerHTML = '<div class="big back" data-act="go" data-a="m_zeit">← Zurück</div><h1>Heute im Haus</h1><div class="hmnav"><div class="big" data-act="heimTag" data-a="-1">◀</div><h2 id="hmTitel"></h2><div class="big" data-act="heimTag" data-a="1">▶</div></div><div id="hmSp" class="hmsp"></div><div id="hmListe"></div><h3>🍽 Essen</h3><div id="hmEssen"></div><div class="big green" data-act="heimVorlesen" style="margin-top:16px">Vorlesen lassen</div>';
  var ziel = document.getElementById("home"); (ziel && ziel.parentNode || document.body).appendChild(sec);
  if (typeof GO_OK !== "undefined") GO_OK.push("heim");

  function zeichnen() {
    var d = new Date(); d.setDate(d.getDate() + tagOffset);
    var namen = ["Heute", "Morgen", "Übermorgen"], WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], MO = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    document.getElementById("hmTitel").textContent = (tagOffset >= 0 && tagOffset < 3 ? namen[tagOffset] + ", " : tagOffset === -1 ? "Gestern, " : "") + WT[d.getDay()] + " " + d.getDate() + ". " + MO[d.getMonth()];
    var t = tag(d), e = essen(d), jetzt = new Date(), l = document.getElementById("hmListe");
    document.getElementById("hmSp").textContent = (t && t.special_label) || (e && e.special_label) || "";
    if (!H) { l.innerHTML = '<div class="hmleer">Der Plan wird geladen …</div>'; }
    else if (!t || !t.events.length) l.innerHTML = '<div class="hmleer">Für diesen Tag steht noch nichts im Plan.</div>';
    else l.innerHTML = t.events.map(function (v) {
      var z = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +v.time.slice(0, 2), +v.time.slice(3, 5)), diff = (z - jetzt) / 60000;
      var kl = "hmev" + (v.is_highlight ? " hl" : "") + (diff < -60 ? " vorbei" : diff <= 15 && diff > -60 ? " jetzt" : "");
      var info = [raum(v.location), v.requires_registration ? "Anmeldung nötig" : ""].filter(Boolean).join(" · ");
      return '<div class="' + kl + '"><b>' + esc(v.time) + "</b><div>" + (v.is_highlight ? "⭐ " : "") + esc(sauber(v.title)) + (info ? "<small>" + esc(info) + "</small>" : "") + "</div></div>";
    }).join("");
    var es = document.getElementById("hmEssen");
    if (!e) es.innerHTML = '<div class="hmleer">Der Speiseplan für diesen Tag ist noch nicht da.</div>';
    else es.innerHTML = '<div class="hmes"><p><i>Mittag</i>' + esc(e.lunch.starter) + "</p><p><i>Gericht 1</i>" + esc(e.lunch.main_1) + "</p><p><i>Gericht 2</i>" + esc(e.lunch.main_2) + "</p><p><i>Nachtisch</i>" + esc(e.lunch.dessert) + "</p>" +
      (e.dinner && e.dinner.evening_special ? "<p><i>Abends</i>" + (/Festtag/.test(e.dinner.daily_soup_and_buffet || "") ? "Festtagsbuffet" : "Buffet") + " und Tagessuppe, dazu: " + esc(e.dinner.evening_special) + "</p>" : "") + "</div>";
  }
  var _show = show; show = function (id) { var r = _show.apply(this, arguments); if (id === "heim") { zeichnen(); laden().then(zeichnen); } return r; };
  ACT.heimZeigen = function () { tagOffset = 0; show("heim"); window.scrollTo(0, 0); };
  ACT.heimTag = function (a) { tagOffset = Math.max(-1, Math.min(6, tagOffset + (+a || 0))); zeichnen(); window.scrollTo(0, 0); };
  ACT.heimVorlesen = function () {
    var d = new Date(); d.setDate(d.getDate() + tagOffset);
    var t = heimText(d, true); if (!t) return;
    var ok = false; try { ok = window.kiErzaehle && kiErzaehle("(Sie möchte wissen, was " + (tagOffset === 0 ? "heute" : tagOffset === 1 ? "morgen" : "an diesem Tag") + " im Haus los ist. Erzähl es ihr kurz und gemütlich, nicht als Liste, und frag, worauf sie Lust hätte: " + t + ")"); } catch (x) {}
    if (!ok && window.kiAnsage) kiAnsage(t, true);
  };

  /* ---------- Wissen für die KI ---------- */
  function heimText(d, mitEssen) {
    if (!H) return ""; var t = tag(d), e = essen(d), s = "";
    if (t && t.events.length) s += "Veranstaltungen im Haus" + (t.special_label ? " (" + t.special_label + ")" : "") + ": " + t.events.map(function (v) { return v.time + " Uhr " + sauber(v.title) + (raum(v.location) ? " im " + raum(v.location) : "") + (v.requires_registration ? " (mit Anmeldung)" : ""); }).join("; ") + ". ";
    if (mitEssen !== false && e) s += "Essen: mittags " + e.lunch.starter + ", dann " + e.lunch.main_1 + " oder " + e.lunch.main_2 + ", Nachtisch " + e.lunch.dessert + (e.dinner && e.dinner.evening_special ? "; abends Buffet mit Tagessuppe und " + e.dinner.evening_special : "") + ". ";
    return s;
  }
  window.heimText = heimText;
  window.heimWissen = function () {
    if (!H) return ""; var h = new Date(), m = new Date(); m.setDate(m.getDate() + 1);
    var a = heimText(h), b = heimText(m, false);
    return (a ? "HEUTE im Heim – " + a : "") + (b ? "MORGEN im Heim – " + b : "") +
      (a || b ? "Fragt sie, was heute los ist oder was es zu essen gibt, antworte daraus (kurz, nicht alles auf einmal). Die Seite „Heute im Haus“ (Plan und Essen zum Ansehen) öffnest du mit app_oeffnen, Bereich heute_im_haus. " : "");
  };

  /* ---------- Erinnerung kurz vorher: die KI ermuntert sie hinzugehen ---------- */
  var VORHER = 15;
  function schonGesagt(k) { try { return (JSON.parse(localStorage.getItem("heimErinnert") || "{}"))[k]; } catch (e) { return false; } }
  function merken(k) { try { var o = JSON.parse(localStorage.getItem("heimErinnert") || "{}"), heute = iso(new Date()); Object.keys(o).forEach(function (x) { if (x.slice(0, 10) < heute) delete o[x]; }); o[k] = 1; localStorage.setItem("heimErinnert", JSON.stringify(o)); } catch (e) {} }
  function aus() { var a = {}; try { a = JSON.parse(localStorage.getItem("ansicht") || "{}"); } catch (e) {} return a.heimErinnern === false; }
  function pruefen() {
    if (!H || aus() || (typeof VORSCHAU !== "undefined" && VORSCHAU)) return;
    var n = new Date(), t = tag(n); if (!t) return;
    var nr = document.getElementById("nachtruhe"); if (nr && nr.classList.contains("on")) return;
    t.events.forEach(function (v) {
      var z = new Date(n.getFullYear(), n.getMonth(), n.getDate(), +v.time.slice(0, 2), +v.time.slice(3, 5)), diff = (z - n) / 60000, k = t.date + " " + v.time + " " + v.title;
      if (diff > VORHER || diff < VORHER - 6 || schonGesagt(k)) return;
      merken(k);
      if (v.requires_registration || (window.ruheJetzt && ruheJetzt())) return;   // mit Anmeldung: überreden bringt nichts, wenn sie nicht angemeldet ist
      var wo = raum(v.location), titel = sauber(v.title);
      try { if (typeof player !== "undefined" && player && player.pauseVideo && (cur === "watch" || cur === "tvwatch")) player.pauseVideo(); } catch (e) {}
      var auftrag = "(Hinweis an dich: In etwa " + Math.round(diff) + " Minuten, um " + v.time + " Uhr, beginnt im Haus „" + titel + "“" + (wo ? " im " + wo : "") + ". " +
        "Sprich sie jetzt von dir aus an und versuch sie herzlich und mit Witz zu überreden hinzugehen: Nenn einen guten Grund, warum es ihr gefallen könnte (Gesellschaft, Musik, Bewegung, nette Leute, mal rauskommen), und sag, wo es ist. " +
        "Kurz bleiben, zwei bis drei Sätze, nicht drängeln oder schimpfen. Sagt sie nein, nimm es fröhlich hin und frag nicht ein zweites Mal. Läuft gerade ein Film, sag, dass er pausiert und später weitergeht.)";
      if (window.kiMessung) kiMessung("veranstaltung", { ev: titel });
      var ok = false; try { ok = window.kiErzaehle && kiErzaehle(auftrag); } catch (e) {}
      if (!ok && window.kiAnsage) kiAnsage("In einer Viertelstunde, um " + v.time + " Uhr, ist " + titel + (wo ? " im " + wo : "") + ". Gehen Sie doch hin, das tut gut!");
      if (typeof bandNeu === "function") bandNeu("Um " + v.time + " Uhr: " + titel + (wo ? " – " + wo : ""), "", 1);
    });
  }
  setInterval(pruefen, 60000); setTimeout(pruefen, 8000);
})();
