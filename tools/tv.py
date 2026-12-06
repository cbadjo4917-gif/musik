"""Holt das Fernsehprogramm (XMLTV) für Muttis Sender und schreibt tv.json.
Läuft nachts automatisch über GitHub Actions (.github/workflows/tv.yml)."""
import gzip, io, json, re, sys, time, urllib.request
from datetime import datetime, timezone, timedelta
import xml.etree.ElementTree as ET

SOURCES = [
    "https://epgshare01.online/epgshare01/epg_ripper_DE1.xml.gz",
    "https://epgshare01.online/epgshare01/epg_ripper_DE2.xml.gz",
    "https://raw.githubusercontent.com/globetvapp/epg/main/Germany/germany1.xml",
    "https://raw.githubusercontent.com/globetvapp/epg/main/Germany/germany2.xml",
]
# Schlüssel = Name in der App; Muster auf Kanal-ID oder Anzeigename (klein geschrieben)
WANT = {
    "NDR Hamburg":   [r"ndr.*(hamburg|hh)", r"^ndr( fernsehen)?( hd)?$", r"ndr"],
    "Das Erste":     [r"^das ?erste", r"daserste"],
    "ZDF":           [r"^zdf( hd)?$", r"^zdf\.de", r"^zdf\b(?!.*(neo|info))"],
    "Tagesschau 24": [r"tagesschau ?24"],
    "3sat":          [r"3 ?sat"],
    "arte":          [r"^arte"],
    "Phoenix":       [r"phoenix"],
    "ARD-alpha":     [r"ard.?alpha", r"^br.?alpha"],
}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 musik-app"})
    data = urllib.request.urlopen(req, timeout=120).read()
    if url.endswith(".gz") or data[:2] == b"\x1f\x8b":
        data = gzip.decompress(data)
    return data

def parse_time(s):
    s = s.strip()
    dt = datetime.strptime(s[:14], "%Y%m%d%H%M%S")
    m = re.search(r"([+-])(\d\d)(\d\d)$", s)
    off = timedelta(hours=int(m.group(2)), minutes=int(m.group(3))) * (1 if m.group(1) == "+" else -1) if m else timedelta(0)
    return int((dt - off).replace(tzinfo=timezone.utc).timestamp())

now = int(time.time())
window_end = now + 60 * 3600
result = {}

for url in SOURCES:
    missing = [k for k in WANT if k not in result]
    if not missing:
        break
    try:
        data = fetch(url)
    except Exception as e:
        print("Quelle nicht erreichbar:", url, e, file=sys.stderr)
        continue
    names, progs = {}, {}
    for ev, el in ET.iterparse(io.BytesIO(data), events=("end",)):
        if el.tag == "channel":
            names[el.get("id")] = " | ".join([el.get("id", "")] + [d.text or "" for d in el.findall("display-name")]).lower()
            el.clear()
        elif el.tag == "programme":
            try:
                s, e = parse_time(el.get("start")), parse_time(el.get("stop") or el.get("start"))
            except Exception:
                el.clear(); continue
            if e > now - 3600 and s < window_end:
                t = el.findtext("title") or ""
                st = el.findtext("sub-title") or ""
                cat = " ".join(c.text or "" for c in el.findall("category"))
                progs.setdefault(el.get("channel"), []).append({"s": s, "e": e, "t": t.strip(), "st": st.strip()[:80], "c": cat.strip()[:60]})
            el.clear()
    for key in missing:
        best = None
        for pat in WANT[key]:
            cands = [cid for cid, n in names.items() if any(re.search(pat, part.strip()) for part in n.split("|")) and progs.get(cid)]
            if cands:
                best = max(cands, key=lambda c: len(progs[c]))
                break
        if best:
            result[key] = sorted(progs[best], key=lambda p: p["s"])
            print(f"{key}: {best} ({len(result[key])} Sendungen) aus {url}")

out = {"updated": now, "channels": result}
with open("tv.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print("Fertig:", len(result), "Sender")
if not result:
    sys.exit(1)
