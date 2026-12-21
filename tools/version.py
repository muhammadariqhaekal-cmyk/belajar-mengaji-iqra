# Jalankan sebelum commit: python3 tools/version.py "Catatan pembaruan untuk pengguna"
import json, sys, datetime
note = " ".join(sys.argv[1:]).strip()
v = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")
with open("version.json", "w", encoding="utf-8") as f:
    json.dump({"v": v, "catatan": note, "tgl": datetime.date.today().isoformat()}, f, ensure_ascii=False)
import re
sw = open("sw.js", encoding="utf-8").read()
open("sw.js", "w", encoding="utf-8").write(re.sub(r'const CV="[^"]*"', 'const CV="iq-' + v + '"', sw, count=1))
print("version.json:", v, note)
