/* ---------- Verlauf fürs Cockpit: was zuletzt passiert ist ----------
   Sammelt Ereignisse (Gespräche mit der KI samt Stichworten ihrer Antworten, Ansagen, Angebote, Musik, geöffnete Bereiche …)
   und schickt sie jede Minute gebündelt. Alles wird mit dem Zugangscode der Familie verschlüsselt (AES-GCM):
   Wer nur den öffentlichen Datenbank-Schlüssel kennt, kann nichts davon lesen. Ohne Zugangscode auf dem Gerät wird nichts gesendet. */
(function () {
  var puffer = [], schluessel = null;
  var STOPP = "aber alle allem also auch auf aus bei beim bin bis bitte dann das dass dein dem den denn der des die dies diese doch dort durch eine einem einen einer eines etwas für gar gern gerne gibt habe haben hat hatte hier ihnen ihr ihre immer ist jetzt kann kein keine mal man mein meine mich mir mit muss nach nein nicht nichts noch nun nur oder schon sehr sein seine sich sie sind so soll über und uns unser vom von vor war waren was weil wenn wer werden wie wieder wir wird wo zum zur ganz eigentlich einfach okay genau naja also ähm äh hm möchte möchten will wollen meinen meiner sehen machen mache gemacht sagen sagt gesagt geht gehen kommt kommen danke schön schon heute gerade dann wäre würde könnte".split(" ");
  var ARTEN = { angebot: "Angebot der KI", tipp: "Tipp des Tages", frage: "Einmalige Frage", erwaehnung: "Zwischendurch-Erwähnung", flugzeug: "Flugzeug-Ansage", veranstaltung: "Erinnerung an Veranstaltung", erinnerung: "Erinnerung", morgen: "Morgenüberblick", chronik: "Chronik-Gespräch", mittag: "Mittagessen-Ansage", ton_antwort: "Frage nach Sprachnachricht", musik_aus: "Nach „Musik aus“" };
  function tok() { try { return (typeof postToken !== "undefined" && postToken) || localStorage.getItem("postToken") || ""; } catch (e) { return ""; } }
  function key() {
    if (schluessel) return schluessel; var t = tok(); if (!t || !window.crypto || !crypto.subtle) return Promise.reject(new Error("kein Zugangscode"));
    schluessel = crypto.subtle.digest("SHA-256", new TextEncoder().encode("nahbei-verlauf:" + t)).then(function (h) { return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt"]); });
    return schluessel;
  }
  function b64(u8) { var s = ""; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  window.verlauf = function (art, text, extra) {
    if (!window.ECHT_GERAET || (typeof VORSCHAU !== "undefined" && VORSCHAU)) return;
    var e = { t: Date.now(), a: art, x: String(text || "").slice(0, 300) }; if (extra) e.s = extra; puffer.push(e); if (puffer.length > 60) puffer.shift();
  };
  window.stichworte = function (satz) {
    var gesehen = {}, l = [];
    String(satz || "").toLowerCase().replace(/[^a-zäöüß0-9 ]/g, " ").split(/\s+/).forEach(function (w) { if (w.length >= 4 && STOPP.indexOf(w) < 0 && !gesehen[w] && l.length < 12) { gesehen[w] = 1; l.push(w); } });
    return l.join(", ");
  };
  // von der KI am Ende jedes Gesprächs
  window.verlaufSitzung = function (s, art) {
    var dauer = Math.round((Date.now() - s.t) / 1000), sprach = s.du.trim().length > 0;
    var an = art ? (ARTEN[art] || ARTEN[art.split("_")[0]] || art) + (/^angebot_/.test(art) ? ": " + art.slice(8) : "") : "";
    var text = (an ? "KI von selbst – " + an : "Gespräch (sie hat angefangen)") + " · " + (dauer < 60 ? dauer + " Sek." : Math.round(dauer / 60) + " Min.") + (sprach ? "" : " · keine Antwort");
    var ex = {}; if (s.ki.trim()) ex.ki = s.ki.trim().slice(0, 400); if (sprach) { ex.sw = stichworte(s.du); ex.du = s.du.trim().slice(0, 700); } if (s.taten.length) ex.tat = s.taten.slice(0, 8); if (s.gs && s.gs.length) ex.gs = s.gs.map(function (x) { return { w: x.w, t: x.t.trim().slice(0, 500) }; }).filter(function (x) { return x.t; }).slice(0, 24);
    if (/chronik/.test(art || "") && window.__chronikThema) ex.thema = window.__chronikThema;
    verlauf("ki", text, ex);
  };
  function senden() {
    if (!puffer.length) return; var l = puffer; puffer = [];
    key().then(function (k) { var iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(JSON.stringify(l))).then(function (c) {
        var ct = new Uint8Array(c), alles = new Uint8Array(12 + ct.length); alles.set(iv); alles.set(ct, 12);
        var body = JSON.stringify({ an: "_verlauf", text: b64(alles) });
        return fetch(SUPA_URL + "/rest/v1/antworten", { method: "POST", headers: { apikey: SUPA_KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: body })
          .then(function (r) { return r.ok ? r : fetch(SUPA_URL + "/functions/v1/kiassist?speichern=1", { method: "POST", headers: { "Content-Type": "application/json", "x-fam": tok() }, body: body }); });
      }); }).then(function (r) { if (r && !r.ok) throw new Error(r.status); }).catch(function () { if (tok()) puffer = l.concat(puffer).slice(-60); });
  }
  setInterval(senden, 60000);
  window.addEventListener("pagehide", senden);
  // geöffnete Bereiche (ohne Startseite, nicht doppelt hintereinander)
  var NAMEN = { post: "Post", musik: "Musik", tv: "Fernsehen", tvwatch: "Fernsehen läuft", watch: "Film/Video", hoeren: "Gedichte & Geschichten", spiele: "Spiele", lex: "Lexikon", anrufen: "Anrufen", advent: "Adventskalender", radio: "Radio", himmel: "Himmel", karte: "Karte", weltraum: "Weltraum", geld: "Konto", heute: "Heute im Haus", ki: "KI-Seite", game: "Spiel" };
  var letzte = "";
  var _s = show; show = function (id) { _s(id); if (NAMEN[id] && id !== letzte) verlauf("bereich", NAMEN[id] + " geöffnet"); if (id !== "kbs") letzte = id; };
})();
