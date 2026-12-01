"""Publish the explicitly approved subset of the reserve review, preserving the fixed lot."""
import argparse, hashlib, json, shutil, io
from PIL import Image, ImageOps, ImageEnhance
from pathlib import Path
from photo_quality_gate import assess
APPROVED = {'open-gta6:ahol-street-art-015': {'id': 'open-gta6:ahol-street-art-015', 'name': 'Ahol Street Art: Wheel 186', 'description': 'Behind the corner shops, in the back alley.', 'guide_area': 'Rockridge', 'page': 'https://www.powerpyx.com/gta-6-all-ahol-tire-scan-locations/', 'source': 'https://www.powerpyx.com/wp-content/uploads/gta6-ahol-scan-tires-location-12.jpg', 'sha256': '3ac548ec0492045427adaa5088259b8b4d2f1ba89fb057a286a8c2ef2d7836e9', 'quality': {'width': 1920, 'height': 1080, 'mean': 71.08, 'dark_fraction': 0.2, 'contrast': 55.8, 'detail': 22.35, 'reasons': []}, 'technical_pass': True, 'file': '3ac548ec0492045427adaa5088259b8b4d2f1ba89fb057a286a8c2ef2d7836e9.jpg', 'brightness': 1.0}, 'open-gta6:ahol-street-art-016': {'id': 'open-gta6:ahol-street-art-016', 'name': 'Ahol Street Art: Tires 262', 'description': 'Between an orange construction sign and a garage marked "Keep Clear".', 'guide_area': 'Crosstown', 'page': 'https://www.powerpyx.com/gta-6-all-ahol-tire-scan-locations/', 'source': 'https://www.powerpyx.com/wp-content/uploads/gta6-ahol-scan-tires-location-3.jpg', 'sha256': '94564801eeee396684707a2f36e209f4a226c914bd5dd0355959c484c5c1ad5b', 'quality': {'width': 1920, 'height': 1080, 'mean': 100.62, 'dark_fraction': 0.224, 'contrast': 74.16, 'detail': 23.6, 'reasons': []}, 'technical_pass': True, 'file': '94564801eeee396684707a2f36e209f4a226c914bd5dd0355959c484c5c1ad5b.jpg', 'brightness': 1.0}, 'open-gta6:ahol-street-art-017': {'id': 'open-gta6:ahol-street-art-017', 'name': 'Ahol Street Art: Wheel 311', 'description': 'Under the overpass, by a support pillar.', 'guide_area': 'Downtown', 'page': 'https://www.powerpyx.com/gta-6-all-ahol-tire-scan-locations/', 'source': 'https://www.powerpyx.com/wp-content/uploads/gta6-ahol-scan-tires-location-15.jpg', 'sha256': '1233bceb3879dfdb8d3e8870e561f4d89fb24bcdbb7baa3e37ee83c76a863a36', 'quality': {'width': 1920, 'height': 1080, 'mean': 61.18, 'dark_fraction': 0.38, 'contrast': 51.3, 'detail': 23.5, 'reasons': ['darkness']}, 'technical_pass': False, 'file': '1233bceb3879dfdb8d3e8870e561f4d89fb24bcdbb7baa3e37ee83c76a863a36.jpg', 'brightness': 1.45}, 'open-gta6:ahol-street-art-039': {'id': 'open-gta6:ahol-street-art-039', 'name': 'Ahol Street Art: Wheel 468', 'description': 'Tucked in the alcove of the blue building next to the dirt mound: a wheel covered in striped paint.', 'guide_area': 'Little Cuba', 'page': 'https://www.powerpyx.com/gta-6-all-ahol-wheel-scan-locations/', 'source': 'https://www.powerpyx.com/wp-content/uploads/gta6-ahol-scan-wheels-location-21.jpg', 'sha256': '5165d165c7a6e789580be4a26eb4831e3c8d5db20724aea2a7dcd3ca8dda06aa', 'quality': {'width': 1920, 'height': 1080, 'mean': 65.18, 'dark_fraction': 0.365, 'contrast': 51.39, 'detail': 22.63, 'reasons': ['darkness']}, 'technical_pass': False, 'file': '5165d165c7a6e789580be4a26eb4831e3c8d5db20724aea2a7dcd3ca8dda06aa.jpg', 'brightness': 1.45}}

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
    review=work/"lot001-art-final-review"
    additions=[]
    used={r["image"] for rows in items.values() for r in rows}
    for id,r in APPROVED.items():
        assert id in ids and id not in items and points[id]["name"]==r["name"] and points[id]["description"]==r["description"]
        src=review/r["file"]
        assert hashlib.sha256(src.read_bytes()).hexdigest()==r["sha256"]
        assert set(assess(src)["reasons"]) <= {"darkness"}
        row={}
        with Image.open(src) as original:
            im=ImageOps.exif_transpose(original).convert("RGB")
            im=ImageEnhance.Brightness(im).enhance(r["brightness"])
            for key, size, quality in (("image",(1280,720),88),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                buf=io.BytesIO();resized.save(buf,"WEBP",quality=quality,method=4);data=buf.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[key]=name
        assert row["image"] not in used and not assess(output/"media"/row["image"])["reasons"]
        row.update(reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["source"],rights_evidence=r["page"],attribution="PowerPyx — capture du jeu, luminosité ajustée si nécessaire ; autorisation déclarée par le propriétaire de LEONIDA",caption="Photo de repérage — "+r["name"])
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
