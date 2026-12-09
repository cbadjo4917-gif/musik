// KI für die Vorführversion: gibt kurzlebige Zugänge für die Sprach-KI aus.
// Der Schlüssel (eigener Schlüssel nur für die Vorführung, NICHT Muttis) liegt als Geheimnis DEMO_KI_KEY bei Supabase
// und verlässt diesen Server nie. Jeder Zugang reicht für genau ein Gespräch von wenigen Minuten.
// Grenzen: höchstens PRO_TAG Zugänge am Tag für alle zusammen und PRO_GERAET je Anschluss.
//   POST /kidemo -> { token, model } oder { fehler }

const PRO_TAG = 20, PRO_GERAET = 4, MODELL = "gemini-3.8-live";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Content-Type": "application/json; charset=utf-8" };
const SB = Deno.env.get("SUPABASE_URL") || "", SR = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "", KEY = Deno.env.get("DEMO_KI_KEY") || "";

function antwort(o: unknown, s = 200) { return new Response(JSON.stringify(o), { status: s, headers: CORS }); }
async function zaehle(filter: string) {
  const r = await fetch(`${SB}/rest/v1/antworten?select=id&an=eq._demo${filter}`, { headers: { apikey: SR, Authorization: `Bearer ${SR}`, Prefer: "count=exact", Range: "0-0" } });
  const cr = r.headers.get("content-range") || "0-0/0"; return +(cr.split("/")[1] || 0);
}
async function hash(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("nahbei-demo:" + s)); return Array.from(new Uint8Array(b)).slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join(""); }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!KEY) return antwort({ fehler: "Die Vorführ-KI ist noch nicht eingerichtet." }, 503);
  const heute = new Date(); heute.setUTCHours(0, 0, 0, 0); const seit = `&created_at=gte.${heute.toISOString()}`;
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?", wer = await hash(ip);
  try {
    if (await zaehle(seit) >= PRO_TAG) return antwort({ fehler: "Die Vorführung ist für heute vorbei. Morgen geht es wieder." }, 429);
    if (await zaehle(seit + `&text=eq.${wer}`) >= PRO_GERAET) return antwort({ fehler: "Sie haben die Vorführung heute schon ausprobiert. Morgen geht es wieder." }, 429);
  } catch (_) { return antwort({ fehler: "Gerade nicht verfügbar." }, 503); }
  const jetzt = Date.now();
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
    method: "POST", headers: { "x-goog-api-key": KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ uses: 1, expireTime: new Date(jetzt + 5 * 60e3).toISOString(), newSessionExpireTime: new Date(jetzt + 60e3).toISOString(),
      liveConnectConstraints: { model: `models/${MODELL}` } }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.name) return antwort({ fehler: "Gerade nicht verfügbar.", grund: String(d?.error?.message || r.status).slice(0, 160) }, 502);
  await fetch(`${SB}/rest/v1/antworten`, { method: "POST", headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ an: "_demo", text: wer }) }).catch(() => {});
  return antwort({ token: d.name, model: MODELL });
});
