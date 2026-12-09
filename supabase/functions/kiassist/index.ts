// Assistent im Familien-Cockpit: leitet Anfragen an die Google-KI weiter, ohne dass der Schlüssel das Cockpit erreicht.
// Nur Geräte mit dem Familien-Zugangscode kommen durch: Der Code wird hier nur gehasht und mit dem Geheimnis FAM_HASH
// verglichen, nie gespeichert. Schlüssel: Geheimnis ASSIST_KI_KEY. Tageslimit für alle zusammen: PRO_TAG Anfragen.
//   POST /kiassist  (Kopf x-fam: Zugangscode)  Körper: { systemInstruction, contents, tools }  -> Antwort der KI

const PRO_TAG = 300;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-fam", "Content-Type": "application/json; charset=utf-8" };
const SB = Deno.env.get("SUPABASE_URL") || "", SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const KEY = Deno.env.get("ASSIST_KI_KEY") || "", FAM = (Deno.env.get("FAM_HASH") || "").trim().toLowerCase();
let modell = "", modellZeit = 0;

function antwort(o: unknown, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: CORS }); }
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join(""); }
async function findeModell() {
  if (modell && Date.now() - modellZeit < 6 * 3600e3) return modell;
  const d = await (await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${KEY}`)).json();
  const l = (d.models || []).filter((x: any) => (x.supportedGenerationMethods || []).includes("generateContent") && /flash/.test(x.name) && !/lite|live|tts|image|audio|thinking|exp/.test(x.name));
  const v = (n: string) => +((/(\d+(\.\d+)?)/.exec(n) || [0, 0])[1]);
  l.sort((a: any, b: any) => v(b.name) - v(a.name));
  if (!l.length) throw new Error("kein Modell"); modell = l[0].name; modellZeit = Date.now(); return modell;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!KEY || !FAM) return antwort({ fehler: "nicht eingerichtet" }, 503);
  const code = req.headers.get("x-fam") || "";
  if (!code || (await sha("nahbei-fam:" + code)) !== FAM) return antwort({ fehler: "Kein Zugang" }, 401);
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
  const nutz = { systemInstruction: body.systemInstruction, contents: (body.contents || []).slice(-30), tools: body.tools };
  if (JSON.stringify(nutz).length > 60000) return antwort({ fehler: "Zu lang" }, 413);
  try {
    const m = await findeModell();
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${m}:generateContent?key=${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nutz) });
    const d = await r.json();
    if (d?.error && /not found/i.test(d.error.message || "")) modell = "";
    fetch(`${SB}/rest/v1/antworten`, { method: "POST", headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_assist", text: "1" }) }).catch(() => {});
    return antwort(d, r.ok ? 200 : 502);
  } catch (e) { return antwort({ fehler: "Gerade nicht verfügbar: " + String(e).slice(0, 80) }, 502); }
});
