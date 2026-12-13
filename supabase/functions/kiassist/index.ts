// Assistent im Familien-Cockpit: leitet Anfragen an die Google-KI weiter, ohne dass der Schlüssel das Cockpit erreicht.
// Nur Geräte mit dem Familien-Zugangscode kommen durch: Der Code wird hier nur gehasht und mit dem Geheimnis FAM_HASH
// verglichen, nie gespeichert. Schlüssel: Geheimnis ASSIST_KI_KEY. Tageslimit für alle zusammen: PRO_TAG Anfragen.
//   POST /kiassist  (Kopf x-fam: Zugangscode)  Körper: { systemInstruction, contents, tools }  -> Antwort der KI

const PRO_TAG = 300;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-fam", "Content-Type": "application/json; charset=utf-8" };
const SB = Deno.env.get("SUPABASE_URL") || "", SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const KEY = Deno.env.get("ASSIST_KI_KEY") || "", FAM = (Deno.env.get("FAM_HASH") || "").trim().toLowerCase();
let modelle: string[] = [], modellZeit = 0;

function antwort(o: unknown, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: CORS }); }
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join(""); }
// Passende schnelle Modelle, bestes zuerst; „lite“ als Ausweichmöglichkeit hinten an
async function findeModelle() {
  if (modelle.length && Date.now() - modellZeit < 6 * 3600e3) return modelle;
  const d = await (await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${KEY}`)).json();
  const ok = (d.models || []).filter((x: any) => (x.supportedGenerationMethods || []).includes("generateContent") && /flash/.test(x.name) && !/live|tts|image|audio|thinking|exp|preview/.test(x.name));
  const v = (n: string) => +((/(\d+(\.\d+)?)/.exec(n) || [0, 0])[1]);
  ok.sort((a: any, b: any) => (/lite/.test(a.name) ? 1 : 0) - (/lite/.test(b.name) ? 1 : 0) || v(b.name) - v(a.name));
  if (!ok.length) throw new Error("kein Modell"); modelle = ok.map((x: any) => x.name).slice(0, 5); modellZeit = Date.now(); return modelle;
}
const ueberlastet = (r: Response, d: any) => r.status === 503 || r.status === 429 || /high demand|overloaded|UNAVAILABLE|try again later|timeout/i.test(String(d?.error?.message || d?.error?.status || ""));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!KEY || !FAM) return antwort({ fehler: "nicht eingerichtet" }, 503);
  const code = req.headers.get("x-fam") || "";
  if (!code || (await sha("nahbei-fam:" + code)) !== FAM) return antwort({ fehler: "Kein Zugang" }, 401);
  // Verschlüsselte Familiendaten speichern (Familienwissen, Buch): mit Familien-Zugangscode, an der Tabellen-Sperre vorbei, nur diese Postfächer
  if (new URL(req.url).searchParams.get("speichern")) {
    let b: any = {}; try { b = await req.json(); } catch (_) { return antwort({ fehler: "Ungültig" }, 400); }
    if (!["_familie", "_buch", "_verlauf"].includes(b.an) || typeof b.text !== "string" || b.text.length > 60000) return antwort({ fehler: "Nicht erlaubt" }, 400);
    const r = await fetch(`${SB}/rest/v1/antworten`, { method: "POST", headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: b.an, text: b.text }) });
    return antwort(r.ok ? { ok: true } : { fehler: "Speichern ging nicht (" + r.status + ")" }, r.ok ? 200 : 502);
  }
  const heute = new Date(); heute.setUTCHours(0, 0, 0, 0);
  try {
    const r = await fetch(`${SB}/rest/v1/antworten?select=id&an=eq._assist&created_at=gte.${heute.toISOString()}`, { headers: { apikey: SR, Authorization: `Bearer ${SR}`, Prefer: "count=exact", Range: "0-0" } });
    if (+((r.headers.get("content-range") || "0/0").split("/")[1] || 0) >= PRO_TAG) return antwort({ fehler: "Für heute sind genug Anfragen gestellt. Morgen geht es wieder." }, 429);
  } catch (_) { /* Zählen ging nicht: trotzdem weiter */ }
  // Gespräch mit Stimme: kurzlebiger Zugang für die Sprach-KI (der Schlüssel bleibt hier)
  if (new URL(req.url).searchParams.get("live")) {
    const jetzt = Date.now();
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", { method: "POST", headers: { "x-goog-api-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ uses: 1, expireTime: new Date(jetzt + 30 * 60e3).toISOString(), newSessionExpireTime: new Date(jetzt + 60e3).toISOString() }) });
    const d = await r.json().catch(() => ({}));
    fetch(`${SB}/rest/v1/antworten`, { method: "POST", headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_assist", text: "live" }) }).catch(() => {});
    if (!r.ok || !d.name) return antwort({ fehler: "Gerade nicht verfügbar: " + String(d?.error?.message || r.status).slice(0, 120) }, 502);
    return antwort({ token: d.name, model: Deno.env.get("ASSIST_LIVE_MODELL") || "gemini-3.8-live" });
  }
  let body: any = {}; try { body = await req.json(); } catch (_) { return antwort({ fehler: "Ungültig" }, 400); }
  const nutz: any = { systemInstruction: body.systemInstruction, contents: (body.contents || []).slice(-30), tools: body.tools,
    generationConfig: { thinkingConfig: { thinkingLevel: "low" } } };   // wenig Denkzeit: der Butler soll schnell antworten
  if (JSON.stringify(nutz).length > 60000) return antwort({ fehler: "Zu lang" }, 413);
  try {
    const liste = await findeModelle(); let r: Response | null = null, d: any = null, kontingent = 0; const start = Date.now();
    for (let i = 0; i < liste.length && Date.now() - start < 34000; i++) {   // nächstes Modell, solange Zeit ist (429/503 kommen schnell zurück)      // ist ein Modell überlastet, das nächste probieren
      try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${liste[i]}:generateContent?key=${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nutz), signal: AbortSignal.timeout(Math.max(5000, Math.min(24000, 40000 - (Date.now() - start)))) }); }
      catch (_) { r = new Response("{}", { status: 503 }); d = { error: { message: "timeout" } }; continue; }   // zu langsam: nächstes Modell
      d = await r.json().catch(() => ({}));
      if (r.status === 400 && nutz.generationConfig && /thinking/i.test(String(d?.error?.message || ""))) { delete nutz.generationConfig; i--; continue; }   // Modell kennt die Einstellung nicht: ohne nochmal
      if (d?.error && /not found/i.test(d.error.message || "")) { modelle = []; continue; }
      if (!ueberlastet(r, d)) break;
      if (r.status === 429 || /quota|RESOURCE_EXHAUSTED/i.test(String(d?.error?.message || d?.error?.status || ""))) { kontingent++; continue; }   // Kontingent dieses Modells aufgebraucht: gleich das nächste
      await new Promise((ok) => setTimeout(ok, 400));
    }
    fetch(`${SB}/rest/v1/antworten`, { method: "POST", headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_assist", text: "1" }) }).catch(() => {});
    if (r && ueberlastet(r, d)) return antwort({ fehler: kontingent >= liste.length ? "Das kostenlose Tageskontingent bei Google ist für heute aufgebraucht (setzt sich um 9 Uhr zurück)." : "Die KI ist gerade bei Google überlastet. Bitte gleich noch einmal versuchen." }, 503);
    return antwort(d, r && r.ok ? 200 : 502);
  } catch (e) { return antwort({ fehler: "Gerade nicht verfügbar: " + String(e).slice(0, 80) }, 502); }
});
