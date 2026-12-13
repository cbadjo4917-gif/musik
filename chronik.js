/* ---------- Familienwissen (verschlüsselt) und Omas Lebens-Chronik ----------
   Familienwissen: Die Familie trägt es im Cockpit ein; es liegt nur verschlüsselt (Zugangscode) in der Datenbank
   und kommt nie in den öffentlichen Programmcode. Die KI bekommt es als Hintergrund.
   Chronik: Die KI befragt sie Kapitel für Kapitel wie eine Journalistin; ihre Erzählungen sammelt das Cockpit zu einem Buch für die Enkel. */
(function () {
  var wissen = "";
  try { wissen = localStorage.getItem("familienWissen") || ""; } catch (e) {}
  function tok() { try { return (typeof postToken !== "undefined" && postToken) || localStorage.getItem("postToken") || ""; } catch (e) { return ""; } }
  function laden() {
    var t = tok(); if (!t || !window.crypto || !crypto.subtle || typeof SUPA_URL === "undefined") return;
    fetch(SUPA_URL + "/rest/v1/antworten?select=text&an=eq._familie&order=id.desc&limit=1", { headers: { apikey: SUPA_KEY } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) {
      if (!l[0]) return; var bin = atob(l[0].text), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode("nahbei-familie:" + t)).then(function (h) { return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["decrypt"]); })
        .then(function (k) { return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, k, u.slice(12)); })
        .then(function (p) { wissen = new TextDecoder().decode(p).slice(0, 6000); try { localStorage.setItem("familienWissen", wissen); } catch (e) {} });
    }).catch(function () {});
  }
  laden(); setInterval(laden, 30 * 60000);
  window.familienWissen = function () {
    if (!wissen) return "";
    return "Hintergrund über ihre Familie (von der Familie aufgeschrieben, vertraulich – nur behutsam und passend nutzen, nie aufzählen): " + wissen +
      " Verstorbene Angehörige sprichst du nie von dir aus an. Erwähnt sie sie selbst, sei warm, ruhig und hör zu; keine Floskeln. " +
      "Steht in den nächsten Tagen ein Geburtstag an, darfst du sie freundlich daran erinnern. ";
  };

  // Kapitel der Chronik: jeweils ein Thema mit mehreren Einstiegsfragen
  var KAPITEL = [
    ["Kindheit", ["Wo sind Sie aufgewachsen, und wie sah es da aus?", "Was haben Sie als Kind am liebsten gespielt?", "Woran erinnern Sie sich, wenn Sie an Ihr Elternhaus denken?"]],
    ["Eltern und Geschwister", ["Wie waren Ihre Eltern so?", "Was haben Sie mit Karl-Heinz und Peter früher angestellt?", "Was hat Ihre Mutter immer gekocht?"]],
    ["Schulzeit", ["Wie war Ihre Schulzeit?", "Hatten Sie eine Lieblingslehrerin oder einen Lieblingslehrer?"]],
    ["Hamburg früher", ["Wie war Hamburg, als Sie jung waren?", "Wo sind Sie früher in Hamburg am liebsten hingegangen?"]],
    ["Werner", ["Wie haben Sie Werner kennengelernt?", "Wie war Ihre Hochzeit?", "Was hat Werner besonders ausgemacht?"]],
    ["Die Kinder", ["Wie war es, als Kathrin geboren wurde?", "Was waren Torge und Tjark für Jungs?", "Was haben Sie mit den Kindern am Wochenende gemacht?"]],
    ["Arbeit und Alltag", ["Was haben Sie beruflich gemacht?", "Wie sah ein ganz normaler Tag bei Ihnen früher aus?"]],
    ["Feste und Weihnachten", ["Wie haben Sie früher Weihnachten gefeiert?", "Welche Plätzchen gab es bei Ihnen immer?", "Wie wurden bei Ihnen Geburtstage gefeiert?"]],
    ["Reisen und Ausflüge", ["Wohin ging es früher in den Urlaub?", "Was verbinden Sie mit der Lüneburger Heide?"]],
    ["Rezepte", ["Welches Rezept sollten die Enkel unbedingt von Ihnen kennen?", "Was war Ihr Sonntagsessen?"]],
    ["Lebensweisheiten", ["Was möchten Sie Ihren Enkeln fürs Leben mitgeben?", "Was war die schönste Zeit in Ihrem Leben?"]]
  ];
  function lesen(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function schreiben(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  window.chronikNaechste = function () {
    var n = lesen("chronikNr", 0), k = KAPITEL[n % KAPITEL.length], f = k[1][Math.floor(n / KAPITEL.length) % k[1].length];
    schreiben("chronikNr", n + 1); window.__chronikThema = k[0]; return { thema: k[0], frage: f };
  };
  window.chronikAuftrag = function () {
    var c = chronikNaechste(); if (window.kiGanzOhr) kiGanzOhr(60);
    return "(Du bist jetzt ihre Chronistin: Die Familie schreibt mit ihr zusammen ihre Lebensgeschichte für die Enkel auf, Kapitel „" + c.thema + "“. " +
      "Erklär das in einem Satz herzlich, falls es neu für sie ist, und stell dann diese Frage: „" + c.frage + "“ Hör geduldig und lange zu, unterbrich nicht, " +
      "frag ein-, zweimal interessiert nach Einzelheiten (Namen, Orte, Gerüche, wie es sich angefühlt hat). Bedank dich am Ende und sag, dass ihre Geschichte jetzt in ihrer Chronik steht und die Enkel sich darauf freuen. " +
      "Will sie gerade nicht, ist das völlig in Ordnung.)";
  };
})();
