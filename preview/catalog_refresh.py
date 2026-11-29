"""Conservative refresh of the licensed community catalogue; no code downloads."""
import hashlib,json,math,os,re,tempfile,threading,time,urllib.request
from pathlib import Path
from build_activity_catalog import build

URL="https://fbritoferreira.github.io/gta6/data/locations.json"
MAX_BYTES=12_000_000
MAX_CATALOG_BYTES=4_000_000

def validate_catalog(doc):
    if not isinstance(doc,dict) or doc.get('version')!=1 or doc.get('coordinate_system')!='gtadb-1024' or not isinstance(doc.get('sha256'),str) or not re.fullmatch(r'[a-f0-9]{64}',doc['sha256']):
        raise ValueError('invalid catalogue metadata')
    points=doc.get('points')
    if not isinstance(points,list) or not 0<len(points)<=20000:raise ValueError('invalid catalogue length')
    indexed={}
    for point in points:
        if not isinstance(point,dict):raise ValueError('invalid catalogue entry')
        id=point.get('id')
        if not isinstance(id,str) or not re.fullmatch(r'open-gta6:[A-Za-z0-9_.-]{1,100}',id) or id in indexed:raise ValueError('invalid or duplicate catalogue ID')
        if any(type(point.get(k)) not in (int,float) or not math.isfinite(point[k]) or not 0<=point[k]<=1024 for k in ('x','y')):raise ValueError('invalid catalogue coordinates')
        if any(not isinstance(point.get(k),str) or not point[k] for k in ('name','kind','type')):raise ValueError('invalid catalogue classification')
        indexed[id]=point
    return indexed

def refresh(target,fetch=None):
    target=Path(target)
    if not target.is_file():raise ValueError("initial reviewed catalogue required")
    if target.stat().st_size>MAX_CATALOG_BYTES:raise ValueError("initial catalogue exceeds limit")
    old=json.loads(target.read_text(encoding="utf-8"))
    before=validate_catalog(old)
    if fetch is None:
        with urllib.request.urlopen(URL,timeout=20) as r:
            if r.geturl()!=URL:raise ValueError("unexpected redirect")
            raw=r.read(MAX_BYTES+1)
    else:raw=fetch()
    if len(raw)>MAX_BYTES:raise ValueError("source too large")
    sha=hashlib.sha256(raw).hexdigest()
    if sha==old.get("sha256"):return "unchanged"
    rows=json.loads(raw)
    if not isinstance(rows,list) or not 0<len(rows)<=20000:raise ValueError("invalid source size")
    with tempfile.TemporaryDirectory(prefix="leonida-update-",dir=target.parent) as folder:
        source=Path(folder)/"source.json";candidate=Path(folder)/"candidate.json";source.write_bytes(raw)
        report=build(source,candidate)
        new=json.loads(candidate.read_text(encoding="utf-8"))
        if report["rejected"] or len(new["points"])!=len(rows):raise ValueError("invalid or duplicate entries")
        after=validate_catalog(new)
        if not before.keys()<=after.keys() or len(after)>max(100,len(before)*1.5):raise ValueError("removed IDs or unexpectedly large expansion; manual review")
        for id,p in before.items():
            q=after[id]
            if (p["x"]-q["x"])**2+(p["y"]-q["y"])**2>25:raise ValueError("large coordinate shift; manual review")
            if p["kind"]!=q["kind"] or p["type"]!=q["type"]:raise ValueError("classification changed; manual review")
            protected = ("name","area","x","y","label","description","spoiler","money","hidden_money","gain_min","gain_max","gain_basis","requirement","confidence","source_urls")
            different = [k for k in protected if p.get(k)!=q.get(k)]
            if different:
                raise ValueError("existing entry changed; manual review: "+id+" ("+", ".join(different)+")")
        # The baseline is editorially authoritative. Keep every existing field
        # including French descriptions and future local metadata verbatim.
        new["points"] = old["points"] + [q for q in new["points"] if q["id"] not in before]
        candidate.write_text(json.dumps(new,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
        if candidate.stat().st_size>MAX_CATALOG_BYTES:raise ValueError("generated catalogue exceeds server limit")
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
