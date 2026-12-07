"""Registriert ein iPad (UDID) im Apple-Entwicklerkonto, damit eine Ad-hoc-App darauf läuft."""
import os, sys, time, json, urllib.request, jwt
kid, iss, key = os.environ["ASC_KEY_ID"], os.environ["ASC_ISSUER_ID"], os.environ["ASC_KEY_P8"]
udid, name = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "Muttis iPad"
tok = jwt.encode({"iss": iss, "iat": int(time.time()), "exp": int(time.time()) + 600, "aud": "appstoreconnect-v1"}, key, algorithm="ES256", headers={"kid": kid, "typ": "JWT"})
body = json.dumps({"data": {"type": "devices", "attributes": {"name": name, "udid": udid, "platform": "IOS"}}}).encode()
req = urllib.request.Request("https://api.appstoreconnect.apple.com/v1/devices", data=body, method="POST", headers={"Authorization": "Bearer " + tok, "Content-Type": "application/json"})
try:
    print(urllib.request.urlopen(req).read().decode()[:300])
except urllib.error.HTTPError as e:
    txt = e.read().decode()
    if "ENTITY_ERROR.ATTRIBUTE.INVALID.DUPLICATE" in txt or e.code == 409: print("Gerät ist schon registriert.")
    else: print(txt); sys.exit(1)
