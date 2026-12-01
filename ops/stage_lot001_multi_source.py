"""Build the next fixed-lot media package from explicitly reviewed source files."""
import argparse, hashlib, io, json, shutil
from pathlib import Path
from PIL import Image, ImageOps
from photo_quality_gate import assess

def stage(current, work, output, approved_file):
    current, work, output, approved_file=map(Path,(current,work,output,approved_file))
    approved=json.loads(approved_file.read_text())
    ids={r["id"] for r in json.loads((work/"lot001-five-categories.json").read_text())["rows"]}
    assert len(ids)==500 and set(approved)<=ids
    points={p["id"]:p for f in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/f).read_text())["points"]}
    old=json.loads((current/"media-catalog.json").read_text())["items"]
    output.mkdir(exist_ok=False);(output/"media").mkdir()
    def copy_asset(src):
        assert src.is_file() and not src.is_symlink() and hashlib.sha256(src.read_bytes()).hexdigest()==src.stem
        dest=output/"media"/src.name
        if not dest.exists():shutil.copyfile(src,dest)
        return src.name
    items={id:[dict(r,reviewed=True,thumb=copy_asset(current/r["thumb"]),image=copy_asset(current/r["image"])) for r in rows] for id,rows in old.items()}
    used={r["image"] for rows in items.values() for r in rows}
    additions=[]
    for id,r in approved.items():
        assert id not in items and points[id]["name"]==r["name"] and points[id]["description"]==r["description"]
        src=work/r["directory"]/r["file"]
        assert src.resolve().is_relative_to(work.resolve()) and not src.is_symlink()
        assert hashlib.sha256(src.read_bytes()).hexdigest()==r["sha256"]
        assert not assess(src)["reasons"]
        row={}
        with Image.open(src) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            for key,size,q in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                if key=="image" and r["corrected"]:
                    data=src.read_bytes()
                else:
                    buf=io.BytesIO();resized.save(buf,"WEBP",quality=q,method=4);data=buf.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[key]=name
        if assess(output/"media"/row["image"])["reasons"] or row["image"] in used:
            print("Rejected after packaging",id);continue
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["source"],rights_evidence=r["page"],attribution=r["attribution"]+" ; autorisation déclarée par le propriétaire de LEONIDA",caption=r["label"]+" — "+r["name"])
        used.add(row["image"]);items[id]=[row]
        additions.append({"id":id,"source":r["source"],"image":row["image"],"thumb":row["thumb"],"photo_type":r["label"],"corrected":r["corrected"],"original_sha256":r["original_sha256"]})
    assert additions
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output","approved_file"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output,a.approved_file)
