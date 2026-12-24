/* ---------- Spulen: unter jedem Video eine große Leiste zum Vor- und Zurückspulen ----------
   YouTube (Musik, Filme, Familienvideos) über die Player-Schnittstelle, Fernsehen über das Video-Element.
   Live-Fernsehen lässt sich nur spulen, wenn der Sender eine Zeitversetzung anbietet – sonst steht dort „Live“. */
(function () {
  var css = document.createElement("style");
  css.textContent =
    ".spul{margin:10px 0 12px;padding:12px 14px 14px;background:#fff;border:2px solid #e5dccb;border-radius:18px;box-shadow:0 2px 8px rgba(0,0,0,.08);user-select:none;-webkit-user-select:none;touch-action:none}" +
    ".spul .sz{display:flex;justify-content:space-between;align-items:baseline;font-size:20px;font-weight:800;color:#17201d;font-variant-numeric:tabular-nums;margin:0 4px 6px}" +
    ".spul .sz small{font-size:17px;font-weight:700;color:#6b7280}.spul .sz .live{color:#b91c1c}" +
    ".spul .sbahn{position:relative;height:56px;cursor:pointer}" +
    ".spul .sbahn:before{content:'';position:absolute;left:0;right:0;top:50%;height:14px;margin-top:-7px;border-radius:8px;background:#e8e2d4}" +
    ".spul .sbahn i{position:absolute;left:0;top:50%;height:14px;margin-top:-7px;border-radius:8px;background:#0f766e;pointer-events:none}" +
    ".spul .sbahn b{position:absolute;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#ffd400;border:4px solid #17201d;box-shadow:0 3px 8px rgba(0,0,0,.3);pointer-events:none}" +
    ".spul.zieht .sbahn b{transform:scale(1.15)}" +
    ".spul .sk{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}" +
    ".spul .sk div{display:flex;align-items:center;justify-content:center;gap:8px;min-height:62px;border-radius:14px;background:#f3efe6;border:2px solid #d9cfbb;font-size:22px;font-weight:800;color:#17201d}" +
    ".spul .sk div:active{background:#e8e2d4}.spul.aus .sbahn,.spul.aus .sk{opacity:.35;pointer-events:none}" +
    "body.fsan .spul{display:none}@media (max-width:520px){.spul .sw{display:none}}";
  document.head.appendChild(css);

  function zeit(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (h ? h + ":" + ("0" + m).slice(-2) : m) + ":" + ("0" + x).slice(-2); }

  // Quellen: einheitlich {jetzt, start, ende, gehe(t)}; null, wenn (noch) nichts läuft
  function quelleYT() {
    try { if (typeof player === "undefined" || !player || !player.getCurrentTime) return null; var d = player.getDuration();
      return d > 0 ? { jetzt: player.getCurrentTime(), start: 0, ende: d, gehe: function (t) { player.seekTo(t, true); } } : null; } catch (e) { return null; } }
  function quelleTV() {
    var v = document.getElementById("tvvideo"); if (!v || !v.src && !v.currentSrc && !v.srcObject) return null;
    if (isFinite(v.duration) && v.duration > 0) return { jetzt: v.currentTime, start: 0, ende: v.duration, gehe: function (t) { v.currentTime = t; } };
    var s = v.seekable; if (s && s.length && s.end(s.length - 1) - s.start(0) > 90)
      return { jetzt: v.currentTime, start: s.start(0), ende: s.end(s.length - 1), live: true, gehe: function (t) { v.currentTime = t; } };
    return { live: true, fest: true };
  }

  var leisten = [];
  function bauen(secId, quelle) {
    var sec = document.getElementById(secId); if (!sec) return;
    var pb = sec.querySelector(".playerbox"); if (!pb) return;
    var l = document.createElement("div"); l.className = "spul aus";
    l.innerHTML = '<div class="sz"><span class="sj">0:00</span><small class="sg"></small></div><div class="sbahn"><i></i><b></b></div>' +
      '<div class="sk"><div class="szur">⏪ 30 Sek.<span class="sw"> zurück</span></div><div class="svor">30 Sek.<span class="sw"> vor</span> ⏩</div></div>';
    pb.parentNode.insertBefore(l, pb.nextSibling);
    var bahn = l.querySelector(".sbahn"), fill = l.querySelector("i"), knopf = l.querySelector("b"), zieh = null;
    function anteil(e) { var r = bahn.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
    function malen(p, q) { fill.style.width = (p * 100) + "%"; knopf.style.left = (p * 100) + "%";
      var z = q.start + p * (q.ende - q.start); l.querySelector(".sj").textContent = q.live ? zeit(q.ende - z) + " zurück" : zeit(z); }
    bahn.addEventListener("pointerdown", function (e) { var q = quelle(); if (!q || q.fest) return; zieh = q; l.classList.add("zieht"); try { bahn.setPointerCapture(e.pointerId); } catch (x) {} malen(anteil(e), q); e.preventDefault(); });
    bahn.addEventListener("pointermove", function (e) { if (zieh) malen(anteil(e), zieh); });
    function los(e) { if (!zieh) return; var q = zieh; zieh = null; l.classList.remove("zieht"); q.gehe(q.start + anteil(e) * (q.ende - q.start)); }
    bahn.addEventListener("pointerup", los); bahn.addEventListener("pointercancel", function () { zieh = null; l.classList.remove("zieht"); });
    function spring(d) { var q = quelle(); if (!q || q.fest) return; q.gehe(Math.max(q.start, Math.min(q.ende - 2, q.jetzt + d))); setTimeout(aktual, 150); }
    l.querySelector(".szur").addEventListener("click", function () { spring(-30); });
    l.querySelector(".svor").addEventListener("click", function () { spring(30); });
    function aktual() {
      if (zieh) return; var q = quelle();
      if (!q || q.fest) { l.classList.add("aus"); l.querySelector(".sj").innerHTML = q && q.live ? '<span class="live">● Live</span>' : "0:00";
        l.querySelector(".sg").textContent = q && q.live ? "Bei diesem Sender geht Spulen nicht" : ""; fill.style.width = "0"; knopf.style.left = "0"; return; }
      l.classList.remove("aus"); var p = (q.jetzt - q.start) / Math.max(1, q.ende - q.start);
      fill.style.width = (p * 100) + "%"; knopf.style.left = (p * 100) + "%";
      if (q.live) { var zur = q.ende - q.jetzt; l.querySelector(".sj").innerHTML = zur < 20 ? '<span class="live">● Live</span>' : zeit(zur) + " zurück"; l.querySelector(".sg").textContent = "bis " + zeit(q.ende - q.start) + " zurück möglich"; }
      else { l.querySelector(".sj").textContent = zeit(q.jetzt); l.querySelector(".sg").textContent = "von " + zeit(q.ende); }
    }
    leisten.push({ sec: secId, aktual: aktual });
  }
  bauen("watch", quelleYT);   // Fernsehen: ohne Spul-Leiste, ganz einfach
  setInterval(function () { if (typeof cur === "undefined") return; leisten.forEach(function (x) { if (cur === x.sec) x.aktual(); }); }, 500);
})();
