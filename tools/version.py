# Dijalankan Netlify setiap deploy: menulis version.json dari commit terakhir.
import json, os, subprocess, datetime
def git(*a):
    try: return subprocess.run(["git", *a], capture_output=True, text=True).stdout.strip()
    except Exception: return ""
v = (os.environ.get("COMMIT_REF") or git("rev-parse", "HEAD") or datetime.datetime.utcnow().strftime("%Y%m%d%H%M"))[:12]
note = git("log", "-1", "--pretty=%s")
with open("version.json", "w", encoding="utf-8") as f:
    json.dump({"v": v, "catatan": note, "tgl": datetime.date.today().isoformat()}, f, ensure_ascii=False)
print("version.json:", v, note)
