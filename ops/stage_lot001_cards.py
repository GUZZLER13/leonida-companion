"""Stage the two source-matched, visually reviewed collectible-card captures."""
import argparse,hashlib,io,json,os,shutil
from pathlib import Path
from PIL import Image,ImageOps
from photo_quality_gate import assess
APPROVED={
    "open-gta6:card-ed-comics-007":("In the shed.",3),
    "open-gta6:card-ed-comics-009":("On top of the toilet tank.",4),
}
def stage(current,work,output):
    current,work,output=map(Path,(current,work,output))
    ids={r["id"] for r in json.loads((work/"lot001-five-categories.json").read_text())["rows"]}
    assert len(ids)==500
    points={p["id"]:p for f in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/f).read_text())["points"]}
    old=json.loads((current/"media-catalog.json").read_text())["items"]
    output.mkdir(exist_ok=False);(output/"media").mkdir()
    items={}
    for id,rows in old.items():
        items[id]=[]
        for r in rows:
            copy=dict(r,reviewed=True)
            for k in ("thumb","image"):
                src=current/r[k];name=src.name;assert hashlib.sha256(src.read_bytes()).hexdigest()==src.stem
                dst=output/"media"/name
                if not dst.exists():
                    prior=work/"lot001-stage-v4"/"media"/name
                    if prior.is_file() and hashlib.sha256(prior.read_bytes()).hexdigest()==src.stem:
                        try:os.link(prior,dst)
                        except OSError:shutil.copyfile(src,dst)
                    else:shutil.copyfile(src,dst)
                copy[k]=name
            items[id].append(copy)
    review=work/"lot001-card-research"
    additions=[]
    for r in json.loads((review/"selected-review.json").read_text()):
        id=r["id"]
        if id not in APPROVED or r["number"]!=APPROVED[id][1]:continue
        assert id in ids and id not in items and points[id]["description"]==APPROVED[id][0] and r["technical_pass"]
        src=review/(r["sha256"]+".jpg")
        assert hashlib.sha256(src.read_bytes()).hexdigest()==r["sha256"] and not assess(src)["reasons"]
        row={}
        with Image.open(src) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            for k,size,q in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                b=io.BytesIO();resized.save(b,"WEBP",quality=q,method=4);data=b.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[k]=name
        assert not assess(output/"media"/row["image"])["reasons"]
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["image_url"],rights_evidence=r["source"],attribution="PowerPyx — capture du jeu, attribution conservée ; autorisation déclarée par le propriétaire de LEONIDA",caption=points[id]["name"]+" — emplacement signalé dans le guide PowerPyx")
        items[id]=[row];additions.append({"id":id,"source":r["source"],"image":row["image"],"thumb":row["thumb"]})
    assert len(additions)==len(APPROVED)
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
