/* ---------- Siegel: Schutz der Fernsteuerung ----------
   Fernbefehle, Ansicht, KI-Hinweise und Laufband laufen über eine Tabelle, in die jeder schreiben kann, der den
   (öffentlichen) Schlüssel aus dem Quelltext kennt. Damit niemand Fremdes Muttis Gerät steuern oder der KI etwas
   unterschieben kann, unterschreibt das Cockpit jede dieser Nachrichten mit dem Zugangscode der Familie (HMAC-SHA256).
   Muttis Gerät führt nur aus, was zu seinem Zugangscode passt. Der Zeitstempel ist mit unterschrieben: Altes kann
   nicht noch einmal eingespielt werden. Geräte ohne Zugangscode können nicht prüfen und nehmen weiter alles an –
   das Cockpit zeigt das als Warnung. */
(function () {
  var S = window.crypto && crypto.subtle, enc = window.TextEncoder ? new TextEncoder() : null, keys = {};
  function hex(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += ("0" + b[i].toString(16)).slice(-2); return s; }
  function key(tok) {
    if (!S || !enc) return Promise.reject(new Error("Dieses Gerät kann nicht unterschreiben (kein sicherer Zugang)."));
    return keys[tok] || (keys[tok] = S.digest("SHA-256", enc.encode("nahbei-siegel-v1:" + tok)).then(function (h) { return S.importKey("raw", h, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); }));
  }
  function mac(tok, an, ts, d) { return key(tok).then(function (k) { return S.sign("HMAC", k, enc.encode(an + "\n" + ts + "\n" + d)); }).then(hex); }
  // Cockpit: Inhalt einpacken und unterschreiben -> Text für die Tabelle
  window.siegelPacken = function (tok, an, obj) {
    if (!tok) return Promise.reject(new Error("Kein Zugangscode."));
    var d = JSON.stringify(obj), ts = Date.now();
    return mac(tok, an, ts, d).then(function (sig) { return JSON.stringify({ d: d, ts: ts, sig: sig }); });
  };
  // Gerät: prüfen. Ergebnis { m: Inhalt, ts, sig, echt } oder null (verwerfen).
  //  mit Zugangscode: nur gültig Unterschriebenes · ohne Zugangscode: alles (echt = false)
  window.siegelPruefen = function (tok, an, text) {
    var o = null; try { o = JSON.parse(text); } catch (e) { return Promise.resolve(null); }
    if (!o || typeof o !== "object") return Promise.resolve(null);
    var verpackt = typeof o.d === "string" && typeof o.sig === "string" && o.ts, m = o;
    if (verpackt) { try { m = JSON.parse(o.d); } catch (e) { return Promise.resolve(null); } }
    if (!tok) return Promise.resolve({ m: m, ts: 0, sig: "", echt: false });
    if (!verpackt) return Promise.resolve(null);
    return mac(tok, an, o.ts, o.d).then(function (s) { return s === o.sig ? { m: m, ts: +o.ts, sig: o.sig, echt: true } : null; }).catch(function () { return null; });
  };
  // kurzer Fingerabdruck des Zugangscodes: das Cockpit sieht daran, ob Muttis Gerät denselben Code hat (verrät den Code nicht)
  window.siegelFinger = function (tok) {
    if (!tok || !S || !enc) return Promise.resolve("");
    return S.digest("SHA-256", enc.encode("nahbei-finger-v1:" + tok)).then(function (h) { return hex(h).slice(0, 8); }).catch(function () { return ""; });
  };
  // schon gesehene Unterschriften merken (gegen doppeltes Einspielen)
  window.siegelNeu = function (sig) {
    if (!sig) return true; var l = []; try { l = JSON.parse(localStorage.getItem("siegelGesehen") || "[]"); } catch (e) {}
    if (l.indexOf(sig.slice(0, 24)) > -1) return false; l.push(sig.slice(0, 24)); try { localStorage.setItem("siegelGesehen", JSON.stringify(l.slice(-80))); } catch (e) {} return true;
  };
})();
