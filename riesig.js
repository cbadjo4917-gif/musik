/* ---------- Riesig anzeigen (vom Cockpit): z. B. die Nummer der Polizei – bildschirmfüllend, bis jemand „Schließen“ tippt ---------- */
(function () {
  var css = document.createElement("style");
  css.textContent = "#riesig{position:fixed;inset:0;z-index:9500;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;background:#1e3a8a;color:#fff}#riesig.on{display:flex}" +
    "#riesig .rt{font:900 clamp(34px,7vw,60px) Figtree,sans-serif}#riesig .ru{font:700 clamp(20px,3.5vw,30px) Figtree,sans-serif;opacity:.9}" +
    "#riesig .rn{font:900 clamp(56px,13vw,130px) Figtree,sans-serif;letter-spacing:2px;line-height:1.05;word-break:break-word}#riesig .rnot{font:800 clamp(24px,4vw,36px) Figtree,sans-serif;background:#b91c1c;border-radius:20px;padding:10px 26px}" +
    "#riesig .rzu{margin-top:18px;background:#fff8e8;color:#1e3a8a;border-radius:22px;padding:18px 44px;font:900 30px Figtree,sans-serif}";
  document.head.appendChild(css);
  var r = document.createElement("div"); r.id = "riesig"; document.body.appendChild(r);
  function zeig(titel, gross, unter, notruf) {
    r.innerHTML = '<div class="rt"></div><div class="ru"></div><div class="rn"></div>' + (notruf ? '<div class="rnot">Im Notfall: 110</div>' : "") + '<div class="rzu" data-act="riesigZu">Schließen</div>';
    r.querySelector(".rt").textContent = titel || ""; r.querySelector(".ru").textContent = unter || ""; r.querySelector(".rn").textContent = gross || "";
    r.classList.add("on"); if (window.verlauf) verlauf("cockpit", "Riesig angezeigt: " + (titel || gross));
  }
  ACT.riesigZu = function () { r.classList.remove("on"); };
  ACT.polizeiZeigen = function () { zeig("👮 Polizei Reinbek", "040 727 70 70", "Polizeirevier Reinbek · rund um die Uhr", true); };
  // vom Cockpit: { t: Überschrift, g: groß, u: darunter, n: Notruf-Zeile, v: vorlesen }
  ACT.riesigZeigen = function (o) { if (!o || typeof o !== "object") return; zeig(String(o.t || "").slice(0, 80), String(o.g || "").slice(0, 140), String(o.u || "").slice(0, 160), !!o.n);
    if (o.v) { var satz = [o.t, o.g, o.u].filter(Boolean).join(". "); if (!(window.kiVorlesen && kiVorlesen(satz)) && window.sag) sag(satz); } };
  ACT.riesigText = function (t) { t = String(t || "").slice(0, 120); if (t) zeig("", t, "", false); };
})();
