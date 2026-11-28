"""Conservative refresh of the licensed community catalogue; no code downloads."""
import hashlib,json,os,tempfile,threading,time,urllib.request
from pathlib import Path
from build_activity_catalog import build

URL="https://fbritoferreira.github.io/gta6/data/locations.json"
MAX_BYTES=12_000_000
def refresh(target,fetch=None):
    target=Path(target)
    if not target.is_file():raise ValueError("initial reviewed catalogue required")
    old=json.loads(target.read_text(encoding="utf-8"))
    if fetch is None:
        with urllib.request.urlopen(URL,timeout=20) as r:
            if r.geturl()!=URL:raise ValueError("unexpected redirect")
            raw=r.read(MAX_BYTES+1)
    else:raw=fetch()
    if len(raw)>MAX_BYTES:raise ValueError("source too large")
    sha=hashlib.sha256(raw).hexdigest()
    if sha==old.get("sha256"):return "unchanged"
    rows=json.loads(raw)
    if not isinstance(rows,list) or len(rows)>20000:raise ValueError("invalid source size")
    with tempfile.TemporaryDirectory(prefix="leonida-update-",dir=target.parent) as folder:
        source=Path(folder)/"source.json";candidate=Path(folder)/"candidate.json";source.write_bytes(raw)
        report=build(source,candidate)
        new=json.loads(candidate.read_text(encoding="utf-8"))
        if report["rejected"] or len(new["points"])!=len(rows):raise ValueError("invalid or duplicate entries")
        before={p["id"]:p for p in old["points"]};after={p["id"]:p for p in new["points"]}
        if not before.keys()<=after.keys() or len(after)>max(100,len(before)*1.5):raise ValueError("removed IDs or unexpectedly large expansion; manual review")
        for id,p in before.items():
            q=after[id]
            if (p["x"]-q["x"])**2+(p["y"]-q["y"])**2>25:raise ValueError("large coordinate shift; manual review")
            if p.get("description_fr") and p.get("description")==q.get("description"):q["description_fr"]=p["description_fr"]
        candidate.write_text(json.dumps(new,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
        if candidate.stat().st_size>4_000_000:raise ValueError("generated catalogue exceeds server limit")
        backup=Path(folder)/"previous.json";backup.write_bytes(target.read_bytes())
        os.replace(backup,target.with_name("activity-catalog.previous.json"))
        os.replace(candidate,target)
    return f"updated: {len(before)} -> {len(after)}"
def start(target,interval=21600):
    def loop():
        while True:
            try: print("Community catalogue:",refresh(target),flush=True)
            except Exception as e:print("Community catalogue retained:",str(e),flush=True)
            time.sleep(interval)
    threading.Thread(target=loop,name="leonida-catalog-refresh",daemon=True).start()
