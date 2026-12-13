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
  // vom Cockpit: ganzen Wikipedia-Artikel öffnen
  ACT.wikiZeigen = function (titel) { if (!titel || typeof lexOpen !== "function") return; try { lexFrom = "lex"; } catch (e) {} lexOpen(String(titel), false);
    setTimeout(function () { if (ACT.lexMore) ACT.lexMore(); }, 1500); if (window.verlauf) verlauf("cockpit", "Lexikon vom Cockpit: " + titel); };
  // vom Cockpit: Fotos zu einem Thema bildschirmfüllend nacheinander (Wikipedia + Wikimedia Commons)
  var fs = document.createElement("div"); fs.id = "themaFotos";
  fs.innerHTML = '<div class="tfbild kzbild" id="tfBild"></div><div class="tftitel" id="tfTitel"></div><div class="rzu tfzu" data-act="themaZu">Schließen</div>';
  var c2 = document.createElement("style"); c2.textContent = "#themaFotos{position:fixed;inset:0;z-index:9400;background:#000;display:none}#themaFotos.on{display:block}#themaFotos .tfbild{position:absolute;inset:0;height:auto!important;border:0!important;border-radius:0!important;background:#000}" +
    "#themaFotos .tfbild img{object-fit:contain!important;width:100%;height:100%}#themaFotos .tftitel{position:absolute;top:calc(env(safe-area-inset-top) + 14px);left:50%;transform:translateX(-50%);background:rgba(0,0,0,.55);color:#fff;font:900 30px Figtree,sans-serif;padding:8px 22px;border-radius:16px;z-index:4;max-width:70%;text-align:center}" +
    "#themaFotos .tfzu{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);z-index:4;margin:0;background:#fff8e8;color:#1e3a8a;border-radius:22px;padding:16px 40px;font:900 28px Figtree,sans-serif}";
  document.head.appendChild(c2); document.body.appendChild(fs);
  var COM = "https://commons.wikimedia.org/w/api.php?format=json&origin=*&";
  ACT.themaFotos = function (thema) { thema = String(thema || "").slice(0, 80); if (!thema) return;
    document.getElementById("tfTitel").textContent = thema; fs.classList.add("on"); var kb = document.getElementById("tfBild"); kb.innerHTML = "";
    if (window.verlauf) verlauf("bilder", "Fotos vom Cockpit: " + thema);
    // erst den passenden Wikipedia-Artikel finden (für seine Bilder), dann die Diashow der Karte mitbenutzen; dazu Treffer aus Commons
    fetch(WIKI + "action=query&list=search&srnamespace=0&srlimit=1&srsearch=" + encodeURIComponent(thema)).then(function (r) { return r.json(); }).then(function (d) {
      var t = d.query && d.query.search && d.query.search[0] ? d.query.search[0].title : thema;
      if (window.kzDiashow) kzDiashow(t, null, null, kb);
      fetch(COM + "action=query&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=" + encodeURIComponent(thema + " filetype:bitmap") + "&prop=imageinfo&iiprop=url|mime&iiurlwidth=1400").then(function (r) { return r.json(); }).then(function (c) {
        if (kb.querySelector("img")) return;   // Wikipedia hatte schon Bilder
        var l = c.query && c.query.pages ? Object.keys(c.query.pages).map(function (k) { return c.query.pages[k]; }) : [];
        l = l.filter(function (p) { return p.imageinfo && /jpe?g/i.test(p.imageinfo[0].mime || ""); }).slice(0, 15); if (!l.length) return;
        var i = 0, imgs = l.map(function (p, j) { var im = document.createElement("img"); im.src = p.imageinfo[0].thumburl || p.imageinfo[0].url; im.style.cssText = "position:absolute;inset:0;transition:opacity 1s;opacity:" + (j ? 0 : 1); kb.appendChild(im); return im; });
        var uhr = setInterval(function () { if (!fs.classList.contains("on")) { clearInterval(uhr); return; } imgs[i].style.opacity = 0; i = (i + 1) % imgs.length; imgs[i].style.opacity = 1; }, 6000);
      }).catch(function () {});
    }).catch(function () {});
  };
  ACT.themaZu = function () { fs.classList.remove("on"); document.getElementById("tfBild").innerHTML = ""; };
  ACT.riesigText = function (t) { t = String(t || "").slice(0, 120); if (t) zeig("", t, "", false); };
})();
