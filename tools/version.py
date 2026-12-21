# Jalankan sebelum commit: python3 tools/version.py "Catatan pembaruan untuk pengguna"
import json, sys, datetime
note = " ".join(sys.argv[1:]).strip()
v = datetime.datetime.utcnow().strftime("%Y%m%d%H%M%S")
with open("version.json", "w", encoding="utf-8") as f:
    json.dump({"v": v, "catatan": note, "tgl": datetime.date.today().isoformat()}, f, ensure_ascii=False)
print("version.json:", v, note)
