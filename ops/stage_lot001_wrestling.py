"""Publish the explicitly approved subset of the reserve review, preserving the fixed lot."""
import argparse, hashlib, json, shutil, io
from PIL import Image, ImageOps
from pathlib import Path
from photo_quality_gate import assess
APPROVED = {'open-gta6:card-backyard-wrestling-015': {'file': '24b55f2d38a2a52916723dfc904e3230a5d870b0b5298c91e017bdc09f29dc2a.jpg', 'sha256': '24b55f2d38a2a52916723dfc904e3230a5d870b0b5298c91e017bdc09f29dc2a', 'name': 'Backyard Wrestling card: Katie K', 'description': 'On the roof.', 'source': 'https://leonidaguide.com/assets/img/backyard-card-katie-k.jpg', 'page': 'https://leonidaguide.com/guides/gta-6-backyard-wrestling-card-locations#7-katie-k'}, 'open-gta6:card-backyard-wrestling-020': {'file': 'dc5bde1896e041fd2b4ba67bcd30c21bcf31d608388c75d52c8acc59de8bcd86.jpg', 'sha256': 'dc5bde1896e041fd2b4ba67bcd30c21bcf31d608388c75d52c8acc59de8bcd86', 'name': 'Backyard Wrestling card: Chrissy Deangelo (Standard)', 'description': 'On the porch of Boulder Cabin, next to the door and a backpack.', 'source': 'https://leonidaguide.com/assets/img/backyard-card-chrissy-deangelo.jpg', 'page': 'https://leonidaguide.com/guides/gta-6-backyard-wrestling-card-locations#11-chrissy-deangelo'}}

def stage(current, work, output):
    current,work,output=map(Path,(current,work,output))
    ids={r["id"] for r in json.loads((work/"lot001-five-categories.json").read_text())["rows"]}
    assert len(ids)==500
    points={p["id"]:p for f in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/f).read_text())["points"]}
    old=json.loads((current/"media-catalog.json").read_text())["items"]
    output.mkdir(exist_ok=False);(output/"media").mkdir()
    items={}
    def copy_asset(src):
        assert src.is_file() and not src.is_symlink() and hashlib.sha256(src.read_bytes()).hexdigest()==src.stem
        dst=output/"media"/src.name
        if not dst.exists():shutil.copyfile(src,dst)
        return src.name
    for id,rows in old.items():
        items[id]=[dict(r,reviewed=True,thumb=copy_asset(current/r["thumb"]),image=copy_asset(current/r["image"])) for r in rows]
    review=work/"lot001-leonidaguide-review"
    additions=[]
    used={r["image"] for rows in items.values() for r in rows}
    for id,r in APPROVED.items():
        assert id in ids and id not in items and points[id]["name"]==r["name"] and points[id]["description"]==r["description"]
        src=review/r["file"]
        assert hashlib.sha256(src.read_bytes()).hexdigest()==r["sha256"]
        assert not assess(src)["reasons"]
        row={}
        with Image.open(src) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            for key, size, quality in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                buf=io.BytesIO();resized.save(buf,"WEBP",quality=quality,method=4);data=buf.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[key]=name
        assert row["image"] not in used and not assess(output/"media"/row["image"])["reasons"]
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["source"],rights_evidence=r["page"],attribution="Game Guides Channel via LeonidaGuide — capture du jeu ; autorisation déclarée par le propriétaire de LEONIDA",caption="Photo de repérage — "+r["name"])
        used.add(row["image"]);items[id]=[row]
        additions.append({"id":id,"source":r["source"],"image":row["image"],"thumb":row["thumb"],"photo_type":"Photo de repérage"})
    assert len(additions)==len(APPROVED)
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
