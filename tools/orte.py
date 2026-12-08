"""Holt alle UNESCO-Welterbestätten mit deutschem Wikipedia-Artikel aus Wikidata.
Gibt die Liste zwischen ===ORTE-START=== und ===ORTE-ENDE=== aus (wird dann als welt-orte.json gespeichert).
Format je Ort: [Welterbe-Nr, Name, Breite, Länge, ISO-Land, Land, Wikipedia-Titel, Natur 0/1]"""
import json, urllib.parse, urllib.request, urllib.error

Q = """
SELECT ?item ?whs ?itemLabel ?coord ?iso ?countryLabel ?article (GROUP_CONCAT(DISTINCT ?crit; separator=",") AS ?krit) WHERE {
  ?item wdt:P757 ?whs; wdt:P625 ?coord.
  OPTIONAL { ?item wdt:P17 ?country. ?country wdt:P297 ?iso. }
  OPTIONAL { ?item wdt:P2614 ?c. ?c rdfs:label ?crit. FILTER(LANG(?crit) = "en") }
  ?article schema:about ?item; schema:isPartOf <https://de.wikipedia.org/>.
  SERVICE wikibase:label { bd:serviceParam wikibase:language "de,en". ?item rdfs:label ?itemLabel. ?country rdfs:label ?countryLabel. }
} GROUP BY ?item ?whs ?itemLabel ?coord ?iso ?countryLabel ?article
"""
import time
rows = None
for versuch in range(8):   # Wikidata begrenzt zeitweise stark: geduldig mehrfach versuchen
    req = urllib.request.Request("https://query.wikidata.org/sparql", data=urllib.parse.urlencode({"query": Q, "format": "json"}).encode(),
                                 headers={"User-Agent": "nahbei-karte/1 (Familien-App; github.com/cbadjo4917-gif/musik)",
                                          "Accept": "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded"})
    try:
        rows = json.load(urllib.request.urlopen(req, timeout=300))["results"]["bindings"]; break
    except urllib.error.HTTPError as e:
        print("Versuch", versuch + 1, "->", e.code, flush=True); time.sleep(75)
if rows is None:
    raise SystemExit("Wikidata nicht erreichbar")
NATUR = ("(vii)", "(viii)", "(ix)", "(x)")
KULTUR = ("(i)", "(ii)", "(iii)", "(iv)", "(v)", "(vi)")
orte = {}
for r in rows:
    whs = r["whs"]["value"].split()[0].split("-")[0].split("bis")[0].strip()
    if whs in orte:          # Seriennominierungen: nur ein Punkt je Welterbe
        continue
    pt = r["coord"]["value"]
    if not pt.startswith("Point("):
        continue
    lon, lat = map(float, pt[6:-1].split())
    titel = urllib.parse.unquote(r["article"]["value"].rsplit("/", 1)[1]).replace("_", " ")
    krit = r.get("krit", {}).get("value", "")
    natur = 1 if any(k in krit for k in NATUR) and not any(k in krit.replace("(vi)", "").replace("(vii)", "").replace("(viii)", "") for k in KULTUR) else 0
    orte[whs] = [whs, r["itemLabel"]["value"], round(lat, 4), round(lon, 4), r.get("iso", {}).get("value", ""),
                 r.get("countryLabel", {}).get("value", ""), titel, natur]
liste = sorted(orte.values(), key=lambda o: o[1])
print(len(liste), "Orte,", sum(o[7] for o in liste), "Natur,", len({o[4] for o in liste}), "Länder")
print("===ORTE-START===")
for o in liste:   # eine Zeile je Ort (sehr lange Zeilen schneidet das Protokoll ab)
    print(json.dumps(o, ensure_ascii=False, separators=(",", ":")))
print("===ORTE-ENDE===")
