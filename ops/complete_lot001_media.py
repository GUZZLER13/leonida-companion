"""Stage manually selected, source-linked media for the fixed 500-point lot.
Existing catalogue and personal identities are not changed. User declares permission
for Open GTA 6 Map screenshots; retain provenance rather than claiming CC licensing.
"""
import argparse, hashlib, io, json, shutil
from pathlib import Path
from PIL import Image, ImageOps
from photo_quality_gate import assess

LINKS = {
    "open-gta6:public-transport-004": "gtadb:L218",
    "open-gta6:clothing-068": "gtadb:L703",
    "open-gta6:gas-station-012": "gtadb:L1619",
    "open-gta6:bank-012": "gtadb:L1102",
    "open-gta6:clothing-033": "gtadb:L2381",
}
# Exact upstream point IDs and visible subject. Other technically eligible
# screenshots were rejected because the actual object was not visible enough.
SHOTS = {
    "open-gta6:standout-vehicle-090",
    "open-gta6:standout-vehicle-098",
    "open-gta6:vehicle-spawn-010",
    "open-gta6:card-ed-comics-004",
    "open-gta6:card-vice-city-narcos-005",
    "open-gta6:food-and-drink-030",
}

def stage(current, batch, review, output):
    current,batch,review,output=map(Path,(current,batch,review,output))
    ids={r["id"] for r in json.loads(batch.read_text())}
    if len(ids)!=500:raise ValueError("fixed lot must contain 500 IDs")
    catalog={p["id"]:p for name in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/name).read_text())["points"]}
    m=json.loads((current/"media-catalog.json").read_text())
    output.mkdir(parents=True,exist_ok=False)
    (output/"media").mkdir()
    items={}
    def append(id,row,root):
        copy=dict(row,reviewed=True)
        for k in ("thumb","image"):
            p=root/row[k];name=p.name
            if hashlib.sha256(p.read_bytes()).hexdigest()!=name.split(".")[0]:raise ValueError("image integrity")
            target=output/"media"/name
            if not target.exists():shutil.copyfile(p,target)
            copy[k]=name
        items.setdefault(id,[]).append(copy)
    for id,rows in m["items"].items():
        for r in rows:append(id,r,current)
    additions=[]
    for target,source in LINKS.items():
        if target not in ids or target in items or source not in m["items"]:raise ValueError("unexpected link state")
        a,b=catalog[target],catalog[source]
        if ((a["x"]-b["x"])**2+(a["y"]-b["y"])**2)**.5>.5:raise ValueError("location mismatch")
        for r in m["items"][source]:
            if assess(current/r["image"])["reasons"]:raise ValueError("photo quality")
            append(target,r,current)
        additions.append({"id":target,"from":source,"kind":"same_subject_link"})
    report=json.loads((review/"report.json").read_text())
    for r in report["rows"]:
        id=r["id"]
        if id not in SHOTS:continue
        if id not in ids or id in items or not r["technical_pass"]:raise ValueError("unexpected screenshot state")
        p=review/(r["sha256"]+"."+r["source_filename"].rsplit(".",1)[-1])
        if hashlib.sha256(p.read_bytes()).hexdigest()!=r["sha256"]:raise ValueError("source digest mismatch")
        if assess(p)["reasons"]:raise ValueError("source quality")
        row={}
        with Image.open(p) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            for k,size,q in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                buf=io.BytesIO();resized.save(buf,"WEBP",quality=q,method=4);data=buf.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[k]=name
        if assess(output/"media"/row["image"])["reasons"]:raise ValueError("encoded quality")
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(catalog[id].get("spoiler")),source=r["source"],rights_evidence=r["source"],attribution="Open GTA 6 Map et contributeurs — capture du jeu ; autorisation déclarée par le propriétaire de LEONIDA",caption=catalog[id]["name"]+" — capture communautaire")
        items[id]=[row]
        additions.append({"id":id,"kind":"new_capture","source":r["source"]})
    if len(additions)!=len(LINKS)+len(SHOTS):raise ValueError("incomplete reviewed selections")
    summary={"lot":500,"lot_with_photo":len(ids&set(items)),"previous":len(m["items"]),"records":len(items),"added":len(additions),"new_capture":len(SHOTS),"shared_photo":len(LINKS)}
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    (output/"report.json").write_text(json.dumps({"summary":summary,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(summary))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","batch","review","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.batch,a.review,a.output)
