"""Stage source-matched, visually reviewed vehicle captures."""
import argparse,hashlib,io,json,os,shutil
from pathlib import Path
from PIL import Image,ImageOps
from photo_quality_gate import assess
APPROVED={'open-gta6:standout-vehicle-103': ('In the junkyard.', '92702632ddb001b82a53d08b24c663c9e343dbd4a82b6b46300a84ac1177ae92'), 'open-gta6:standout-vehicle-108': ('Parked at the Gator Shack.', 'c81fd54b21e151fd4f52c635d8a4e9ab7de147a9a85d6fe3041edd552c2a162f'), 'open-gta6:standout-vehicle-110': ('In the garage.', '9ade2360a718ad7d014be5895432a07ed7ce12fc500f6950c1da0f9fd2e8cb89'), 'open-gta6:standout-vehicle-116': ('Drift-spec Elegy in the garage.', '4a46bc5091b00cbd7695ab874a0ec41198d70628359b5aadef6aaa9b16179699'), 'open-gta6:standout-vehicle-122': ('A mobility scooter.', 'eb3a3493323f54eb24f2de68fec1bae427c9dd3ad6e7a1c426a67dca517095f8'), 'open-gta6:standout-vehicle-259': ('Set: Ripped & Shredded', '4241cfee9d907ad07e632ef56d7126cbd57a27a5db168e9ddca908048322d6f4'), 'open-gta6:standout-vehicle-088': ("Outside of Brian's Isla Tropical is a Twinstripe Vigero.", '224a9a7594d2c45312679227c1acf5ba8e5dadb55af95ccf5e7bb9f1293d5156'), 'open-gta6:standout-vehicle-107': ('In the garage downstairs. The code for the back door of the garage is on the photos upstairs.', '5a8becd47141486a62c28f38120d3b50aa9e2472b836a3f69e538528e5fdd073')}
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
    review=work/"lot001-vehicle-research"
    additions=[]
    for r in json.loads((review/"gtabase-review.json").read_text()):
        id=r["id"]
        if id not in APPROVED or r["sha256"]!=APPROVED[id][1]:continue
        assert id in ids and id not in items and points[id]["description"]==APPROVED[id][0] and r["technical_pass"]
        src=review/(r["sha256"]+".webp")
        assert hashlib.sha256(src.read_bytes()).hexdigest()==r["sha256"] and not assess(src)["reasons"]
        row={}
        with Image.open(src) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            for k,size,q in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                b=io.BytesIO();resized.save(b,"WEBP",quality=q,method=4);data=b.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[k]=name
        assert not assess(output/"media"/row["image"])["reasons"]
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["url"],rights_evidence="https://www.gtabase.com/gta-6/map/?feature=standout-vehicle#"+id.split(":")[-1],attribution="GTABase — capture communautaire ; autorisation déclarée par le propriétaire de LEONIDA",caption=points[id]["name"]+" — véhicule remarquable")
        items[id]=[row];additions.append({"id":id,"source":r["url"],"image":row["image"],"thumb":row["thumb"]})
    assert len(additions)==len(APPROVED)
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
