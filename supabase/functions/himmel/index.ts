// Himmel über Reinbek: kleiner Zwischenserver für die App.
// Holt Flugzeuge rund um die Kursana Villa aus offenen ADS-B-Netzen (Browser dürfen das nicht direkt),
// ergänzt Strecke und Airline, liefert Flugzeugfotos und die Bahndaten der ISS.
// Absichtlich nur für einen festen Ort: Das ist kein offener Proxy.
//   GET /himmel            -> { t, quelle, ac: [...] }
//   GET /himmel?iss=1      -> { tle: "Zeile0\nZeile1\nZeile2" }
//   GET /himmel?foto=HEX   -> { src, von } oder {}

const LAT = 53.5123, LON = 10.2525, NM = 40;   // 40 Seemeilen ≈ 74 km Umkreis
const QUELLEN = [
  `https://api.adsb.lol/v2/lat/${LAT}/lon/${LON}/dist/${NM}`,
  `https://opendata.adsb.fi/api/v2/lat/${LAT}/lon/${LON}/dist/${NM}`,
  `https://api.airplanes.live/v2/point/${LAT}/${LON}/${NM}`,
];
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Content-Type": "application/json; charset=utf-8",
};
const UA = { "User-Agent": "nahbei-himmel/1 (Familien-App, wenige Abrufe)" };

let flug = { t: 0, body: "" };
const strecken = new Map<string, { t: number; r: unknown }>();
const fotos = new Map<string, { t: number; r: unknown }>();
let iss = { t: 0, tle: "" };

async function holeJson(url: string, ms = 6000) {
  const c = new AbortController(); const z = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { headers: UA, signal: c.signal }); if (!r.ok) throw new Error(String(r.status)); return await r.json(); }
  finally { clearTimeout(z); }
}

async function strecke(cs: string) {
  const alt = strecken.get(cs); if (alt && Date.now() - alt.t < 12 * 3600e3) return alt.r;
  let r: unknown = null;
  try {
    const d = await holeJson(`https://api.adsbdb.com/v0/callsign/${encodeURIComponent(cs)}`, 4000);
    const f = d?.response?.flightroute;
    if (f) r = {
      airline: f.airline?.name || "",
      von: f.origin?.municipality || f.origin?.name || "", vonCode: f.origin?.iata_code || "",
      nach: f.destination?.municipality || f.destination?.name || "", nachCode: f.destination?.iata_code || "",
      nachLand: f.destination?.country_name || "",
    };
  } catch { /* unbekannt */ }
  strecken.set(cs, { t: Date.now(), r });
  return r;
}

async function flugzeuge() {
  if (Date.now() - flug.t < 6000 && flug.body) return flug.body;
  let roh: any = null, quelle = "";
  for (const u of QUELLEN) { try { roh = await holeJson(u); quelle = new URL(u).host; if (roh) break; } catch { /* nächste Quelle */ } }
  if (!roh) throw new Error("keine Quelle erreichbar");
  const liste = (roh.ac || roh.aircraft || []).filter((a: any) => a.lat != null && a.lon != null && a.alt_baro !== "ground");
  // Strecken nur für neue Rufzeichen, höchstens 8 pro Abruf, damit niemand überlastet wird
  const neu = liste.map((a: any) => (a.flight || "").trim()).filter((c: string) => c && !strecken.has(c)).slice(0, 12);
  await Promise.all(neu.map(strecke));
  const ac = liste.map((a: any) => {
    const cs = (a.flight || "").trim();
    return {
      hex: a.hex, cs, reg: a.r || "", typ: a.t || "", desc: a.desc || "",
      alt: typeof a.alt_baro === "number" ? Math.round(a.alt_baro * 0.3048) : (typeof a.alt_geom === "number" ? Math.round(a.alt_geom * 0.3048) : null),
      lat: a.lat, lon: a.lon, track: a.track ?? a.true_heading ?? null, kmh: a.gs != null ? Math.round(a.gs * 1.852) : null,
      steig: a.baro_rate ?? null, route: cs ? (strecken.get(cs)?.r ?? null) : null,
    };
  });
  flug = { t: Date.now(), body: JSON.stringify({ t: Date.now(), quelle, ac }) };
  return flug.body;
}

async function foto(hex: string) {
  hex = hex.toLowerCase().replace(/[^0-9a-f]/g, "").slice(0, 6);
  const alt = fotos.get(hex); if (alt && Date.now() - alt.t < 24 * 3600e3) return alt.r;
  let r: unknown = {};
  try {
    const d = await holeJson(`https://api.planespotters.net/pub/photos/hex/${hex}`, 4000);
    const p = d?.photos?.[0];
    if (p) r = { src: p.thumbnail_large?.src || p.thumbnail?.src, von: p.photographer || "" };
  } catch { /* kein Foto */ }
  fotos.set(hex, { t: Date.now(), r });
  return r;
}

async function issTle() {
  if (Date.now() - iss.t < 6 * 3600e3 && iss.tle) return iss.tle;
  const c = new AbortController(); const z = setTimeout(() => c.abort(), 6000);
  try {
    const r = await fetch("https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE", { headers: UA, signal: c.signal });
    const t = (await r.text()).trim();
    if (r.ok && t.split("\n").length >= 3) iss = { t: Date.now(), tle: t };
  } finally { clearTimeout(z); }
  return iss.tle;
}

// Akku-Meldung aus einer Kurzbefehle-Automation des iPads (Safari kann den Akku nicht lesen):
//   GET /himmel?akku=10        -> Akku ist unter 10 % gefallen
//   GET /himmel?akku=0&laedt=1 -> Ladekabel wurde angesteckt
// Legt eine Zeile „_akku“ in der Tabelle an; Muttis App liest sie und erinnert ans Ladekabel.
async function akku(u: URL) {
  const p = Math.max(0, Math.min(100, Math.round(Number(u.searchParams.get("akku")) || 0)));
  const laedt = u.searchParams.get("laedt") === "1";
  const url = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !key) throw new Error("Datenbank nicht erreichbar");
  const r = await fetch(`${url}/rest/v1/antworten`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ an: "_akku", text: JSON.stringify({ p, l: laedt }) }) });
  if (!r.ok) throw new Error("Speichern ging nicht: " + r.status);
  return { ok: true, p, laedt };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  try {
    if (u.searchParams.has("akku")) return new Response(JSON.stringify(await akku(u)), { headers: CORS });
    if (u.searchParams.has("iss")) return new Response(JSON.stringify({ tle: await issTle() }), { headers: { ...CORS, "Cache-Control": "max-age=3600" } });
    if (u.searchParams.has("foto")) return new Response(JSON.stringify(await foto(u.searchParams.get("foto") || "")), { headers: { ...CORS, "Cache-Control": "max-age=86400" } });
    return new Response(await flugzeuge(), { headers: { ...CORS, "Cache-Control": "max-age=5" } });
  } catch (e) {
    return new Response(JSON.stringify({ fehler: String(e) }), { status: 502, headers: CORS });
  }
});
