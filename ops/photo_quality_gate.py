"""Conservative screening of local catalogue images; no originals are deleted.
A pass is technical eligibility, not proof of correct subject or game location.
"""
import argparse, collections, hashlib, json, shutil
from pathlib import Path
from PIL import Image, ImageStat, ImageFilter

def assess(path):
    with Image.open(path) as original:
        im=original.convert("L")
        w,h=im.size
        im.thumbnail((320,320))
        hist=im.histogram()
        mean=ImageStat.Stat(im).mean[0]
        contrast=ImageStat.Stat(im).stddev[0]
        dark=sum(hist[:35])/sum(hist)
        edges=im.filter(ImageFilter.FIND_EDGES).crop((1,1,im.width-1,im.height-1))
        detail=ImageStat.Stat(edges).mean[0]
        reasons=[]
        if min(w,h)<360 or max(w,h)<640:reasons.append("resolution")
        if mean<70 or dark>.35:reasons.append("darkness")
        if contrast<28:reasons.append("contrast")
        if detail<12:reasons.append("low_detail")
        return {"width":w,"height":h,"mean":round(mean,2),"dark_fraction":round(dark,3),"contrast":round(contrast,2),"detail":round(detail,2),"reasons":reasons}

def stage(current, review, batch, output):
    current,review,batch,output=map(Path,(current,review,batch,output))
    output.mkdir(parents=True,exist_ok=False)
    (output/"media").mkdir()
    raw=json.loads((current/"media-catalog.json").read_text())
    points={p["id"]:p for f in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/f).read_text())["points"]}
    ids={r["id"] for r in json.loads(batch.read_text())}
    if len(ids)!=500:raise ValueError("lot must contain 500 unique IDs")
    report={"excluded":[],"added":[],"new_rejected":[]}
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
    for id,rows in raw["items"].items():
        for row in rows:
            try:quality=assess(current/row["image"])
            except (OSError,ValueError):quality={"reasons":["unreadable"]}
            if quality["reasons"]:
                report["excluded"].append({"id":id,"image":row["image"],**quality})
            else:append(id,row,current)
    candidates=json.loads((review/"report.json").read_text())
    revision=candidates["revision"]
    # Reviewed contact sheets: avoid vague aerial views, dark scenes, tiny crops.
    approved={"L2842","L3860","L3765","L4942","L218","L703","L1619","L3771","L1102","L2874","L5081","L3873","L2381"}
    used={r["image"] for rows in items.values() for r in rows}
    for r in candidates["accepted"]:
        id=r["id"]
        quality=assess(review/r["image"])
        if r["source_id"] not in approved or quality["reasons"] or id not in ids or id in items or r["image"] in used:
            report["new_rejected"].append({"id":id,"source_id":r["source_id"],**quality})
            continue
        row={k:r[k] for k in ("thumb","image","source")}
        row.update(license="CC-BY-4.0",kind="capture",spoiler=bool(points[id].get("spoiler")),attribution="GTADB.ORG et contributeurs (CC BY 4.0) — redimensionné ; droits du jeu réservés",caption=points[id]["name"]+" — repère communautaire, correspondance non vérifiée en jeu",rights_evidence=f"https://github.com/rolux/gtadb.org/blob/{revision}/LICENSE-DATA")
        append(id,row,review)
        used.add(r["image"]);report["added"].append({"id":id,"source_id":r["source_id"],**quality})
    report["summary"]={"previous_records":len(raw["items"]),"records_after":len(items),"removed_records":len(set(raw["items"])-set(items)),"removed_images":len(report["excluded"]),"added_records":len(report["added"]),"lot_size":len(ids),"lot_with_photo":len(ids&set(items))}
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    (output/"quality-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps(report["summary"],ensure_ascii=False))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("current","review","batch","output"):p.add_argument(name,type=Path)
    a=p.parse_args();stage(a.current,a.review,a.batch,a.output)
