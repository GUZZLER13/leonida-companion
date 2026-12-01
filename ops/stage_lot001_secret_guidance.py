"""Stage source-matched object and location guidance captures."""
import argparse,hashlib,io,json,os,shutil
from pathlib import Path
from PIL import Image,ImageOps
from photo_quality_gate import assess
APPROVED={'open-gta6:easter-egg-025': ("Brian and Lori's Key Lento home, as seen at the end of Hey Arnold.", 'c9d3650538c9fcf38432da74ab5b2a969a80803dabc0aafd5fcbe3f9d8b53cbc', 'Photo de repérage'), 'open-gta6:easter-egg-055': ('A nod to Grove Street from GTA San Andreas.', '0d15bced3acfcafb685f8bb055205ec8344326763c6e501e63896e8ba3bd998d', 'Photo de repérage'), 'open-gta6:hidden-package-076': ('Climb the mast all the way up to find a nest with an egg. Nothing to keep: you can only throw it.', 'c4f7a7177aad4cc7373371572f2664bf99e419bb091240f71e98288e7b07b00e', 'Photo de repérage'), 'open-gta6:easter-egg-010': ('Creepy mannequins, doors that open by themselves, whispers and the lights going out inside the building.', '091b197d01ede4c7caa7ac145b58d1ca778f7a06d5a69a477209436831684060', 'Photo de repérage'), 'open-gta6:easter-egg-045': ('A nod to Breaking Bad S5E3 "Hazard Pay" and the Vamonos Pest front.', '1c9e7984fa16ad3b3d7f44b489711d57b49bd3ddafe5d111b147ccbed533d5a0', 'Photo de repérage'), 'open-gta6:easter-egg-056': ('Inside the garage are handwritten notes and theories by an NPC who believes he lives in a simulation, with the number 6 everywhere.', '65645431ae022b43527b97ad41f2bfa22695db3eb4792263432abea6a640942c', 'Photo de l’objet'), 'open-gta6:hidden-package-123': ('This house was found in 2021 in GTA San Andreas: The Definitive Edition and was thought to tease a GTA 6 location.', '8bca4878230b8cbd7ddf059568268e5d31fde127bdf570a9d7c15493c34f007b', 'Photo de l’objet'), 'open-gta6:easter-egg-044': ('Break the Mario-style block to unlock Mario and Luigi hats.', '839b5a4fc090fe61bf3ce9c70831660fc3a8578f5c7df11b42f2852e67ac264f', 'Photo de repérage'), 'open-gta6:hidden-package-053': ('On the roof of the gas station.', 'c1bae96b22d69995dc9c8cb42785cc498798ed3907e637665462f30f63a8cb8e', 'Photo de repérage')}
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
    review=work/"lot001-secrets-review"
    additions=[]
    for r in json.loads((review/"review.json").read_text()):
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
        if assess(output/"media"/row["image"])["reasons"]:
            print("Encoding quality rejected",id);continue
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["url"],rights_evidence=r["page"],attribution="GTABase — capture communautaire ; autorisation déclarée par le propriétaire de LEONIDA",caption=APPROVED[id][2]+" — "+points[id]["name"])
        items[id]=[row];additions.append({"id":id,"source":r["url"],"image":row["image"],"thumb":row["thumb"],"photo_type":APPROVED[id][2]})
    assert len(additions)>0
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
