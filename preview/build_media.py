"""Package explicitly reviewed local image assets; never fetch remote media."""
import hashlib,json,re
from pathlib import Path
from urllib.parse import urlsplit

ID=re.compile(r"(?:open-gta6|gtadb):[A-Za-z0-9_.-]{1,100}")
FILE=re.compile(r"([a-f0-9]{64})\.(png|jpg|webp)")
LICENSES={"CC0-1.0","CC-BY-4.0","CC-BY-SA-4.0","permission","original"}
def https(value):
    if not isinstance(value,str) or not 1<=len(value)<=1000:return False
    u=urlsplit(value)
    return u.scheme=="https" and bool(u.hostname) and not u.username and not u.password
def text(value,n):
    return isinstance(value,str) and 0<len(value)<=n and not any(ord(c)<32 for c in value)
def valid_image(data,ext):
    if ext=="png":return data.startswith(b"\x89PNG\r\n\x1a\n") and data.endswith(b"IEND\xaeB\x60\x82")
    if ext=="jpg":return data.startswith(b"\xff\xd8\xff") and data.endswith(b"\xff\xd9")
    return len(data)>=12 and data[:4]==b"RIFF" and data[8:12]==b"WEBP" and int.from_bytes(data[4:8],"little")==len(data)-8

def package(output, known_ids, manifest=None):
    output=Path(output)
    clean={"version":1,"items":{}}
    files={}
    if manifest is not None:
        manifest=Path(manifest)
        if manifest.stat().st_size>4_000_000:raise ValueError("media manifest too large")
        raw=json.loads(manifest.read_bytes())
        if raw.get("version")!=1 or not isinstance(raw.get("items"),dict) or len(raw["items"])>20000:raise ValueError("invalid media manifest")
        for id,images in raw["items"].items():
            if not ID.fullmatch(id) or id not in known_ids or not isinstance(images,list) or not 1<=len(images)<=5:raise ValueError("unknown media ID or gallery size")
            result=[];seen=set()
            for row in images:
                if row.get("reviewed") is not True or row.get("license") not in LICENSES or row.get("kind") not in ("capture","illustration") or type(row.get("spoiler")) is not bool or not text(row.get("attribution"),240) or not text(row.get("caption"),180) or not https(row.get("source")) or not https(row.get("rights_evidence")):raise ValueError("media rights review required")
                item={k:row[k] for k in ("license","kind","spoiler","attribution","caption","source","rights_evidence")}
                for field in ("thumb","image"):
                    name=row.get(field);m=FILE.fullmatch(name) if isinstance(name,str) else None
                    if not m:raise ValueError("media filename must be content addressed")
                    p=manifest.parent/"media"/name
                    if p.is_symlink() or p.resolve().parent!=(manifest.parent/"media").resolve() or not p.is_file():raise ValueError("invalid media path")
                    limit=180_000 if field=="thumb" else 2_000_000
                    if not 0<p.stat().st_size<=limit:raise ValueError("media size limit")
                    if name not in files:
                        data=p.read_bytes()
                        if hashlib.sha256(data).hexdigest()!=m[1] or not valid_image(data,m[2]):raise ValueError("media integrity or format")
                        files[name]=data
                    item[field]="media/"+name
                if item["image"] in seen:raise ValueError("duplicate gallery image")
                seen.add(item["image"]);result.append(item)
            clean["items"][id]=result
    encoded=json.dumps(clean,ensure_ascii=False,separators=(",",":")).encode()
    if len(encoded)>4_000_000 or sum(map(len,files.values()))>500_000_000:raise ValueError("media package exceeds limit")
    if files:
        folder=output/"media";folder.mkdir()
        for name,data in files.items():(folder/name).write_bytes(data)
    (output/"media-catalog.json").write_bytes(encoded)
    return {"illustrated_records":len(clean["items"]),"captures":sum(any(r["kind"]=="capture" for r in rows) for rows in clean["items"].values()),"files":len(files)}
