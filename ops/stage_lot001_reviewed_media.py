"""Preserve current media; add explicitly selected captures from audited sources."""
import argparse,hashlib,io,json,shutil
from pathlib import Path
from PIL import Image,ImageOps
from photo_quality_gate import assess
OGM={"card-americas-next-top-hooker-001","card-americas-next-top-hooker-006","card-backyard-wrestling-001","card-delights-002","card-ed-comics-001","card-ed-comics-002","card-ed-comics-005"}
ART={7,8,9,11,12,13,28,41,42,46,49,56}
# Individual photographs approved from the review sheets, not all technical passes.
def stage(current,work,output):
    current,work,output=map(Path,(current,work,output))
    ids={r["id"] for r in json.loads((work/"lot001-five-categories.json").read_text())["rows"]}
    assert len(ids)==500
    catalog={p["id"]:p for name in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/name).read_text())["points"]}
    m=json.loads((current/"media-catalog.json").read_text())
    output.mkdir(parents=True,exist_ok=False)
    (output/"media").mkdir()
    items={}
    for id,rows in m["items"].items():
        items[id]=[]
        for r in rows:
            copy=dict(r,reviewed=True)
            for k in ("thumb","image"):
                p=current/r[k]
                assert hashlib.sha256(p.read_bytes()).hexdigest()==p.stem
                target=output/"media"/p.name
                if not target.exists():shutil.copyfile(p,target)
                copy[k]=p.name
            items[id].append(copy)
    additions=[]
    def add(r,p,source,attribution):
        id=r["id"]
        assert id in ids and id not in items and r["technical_pass"]
        assert hashlib.sha256(p.read_bytes()).hexdigest()==r["sha256"]
        assert not assess(p)["reasons"]
        row={}
        with Image.open(p) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            for k,size,q in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                buf=io.BytesIO();resized.save(buf,"WEBP",quality=q,method=4);data=buf.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[k]=name
        if assess(output/"media"/row["image"])["reasons"]:
            print("Encoding quality rejected",id);return
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(catalog[id].get("spoiler")),source=source,rights_evidence=source,attribution=attribution,caption=catalog[id]["name"]+" — capture du jeu")
        items[id]=[row];additions.append({"id":id,"source":source,"image":row["image"]})
    review=work/"lot001-five-cat-review"
    for r in json.loads((review/"report.json").read_text())["rows"]:
        if r["id"].split(":")[-1] in OGM:
            add(r,review/(r["sha256"]+"."+r["source_filename"].rsplit(".",1)[-1]),r["source"],"Open GTA 6 Map et contributeurs — autorisation déclarée par le propriétaire de LEONIDA")
    review=work/"lot001-powerpyx-review"
    for r in json.loads((review/"photo-report.json").read_text())["rows"]:
        if int(r["id"].rsplit("-",1)[-1]) in ART:
            add(r,review/(r["sha256"]+".jpg"),r["image_url"],"PowerPyx — capture du jeu, attribution conservée ; autorisation déclarée par le propriétaire de LEONIDA")
    summary={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(m["items"]),"records":len(items),"added":len(additions)}
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    (output/"report.json").write_text(json.dumps({"summary":summary,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(summary))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
