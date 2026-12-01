"""Publish the explicitly approved subset of the reserve review, preserving the fixed lot."""
import argparse, hashlib, json, shutil, io
from PIL import Image
from pathlib import Path
from photo_quality_gate import assess
APPROVED = {'open-gta6:standout-vehicle-095': {'id': 'open-gta6:standout-vehicle-095', 'point_name': 'Shyster Flower Child Woodland', 'source_text': 'Shyster Flower Child Woodland', 'original_area': 'Key Lento', 'name': 'Schyster Flower Child Woodland', 'source': 'https://gta6map.io/images/standout-vehicle/flower-child-woodland.webp', 'description': "Schyster Woodland de 85 recouverte de dessins hippies et d'autocollants. Garée près d'un comptoir de médium à Key Lento.", 'area': 'Key Lento', 'page': 'https://gta6map.io/fr/location/standout-vehicle#loc=kzcfspwg', 'sha256': '10cd28848e582463d51a5518d9fdcfbcd037eac3793977958b0b7b7a6bbecf85', 'quality': {'width': 832, 'height': 468, 'mean': 183.57, 'dark_fraction': 0.007, 'contrast': 44.01, 'detail': 11.21, 'reasons': ['low_detail']}, 'technical_pass': False}, 'open-gta6:standout-vehicle-106': {'id': 'open-gta6:standout-vehicle-106', 'point_name': "Principe Emilio's Lectro", 'source_text': "A variant of the Principe Lectro, in Emilio's garage.", 'original_area': '', 'name': "Principe Emilio's Lectro", 'source': 'https://gta6map.io/images/standout-vehicle/emilios-lectro.webp', 'description': "Principe Lectro distinctive avec modifications de course et motif personnalisés, découverte à Emilio's Auto Center à Rockridge.", 'area': 'Rockridge', 'page': 'https://gta6map.io/fr/location/standout-vehicle#loc=xjeyk2w6', 'sha256': 'd0e86c368e7b90260b24e29209e2b086b99a24e921c2d309846444cad1465075', 'quality': {'width': 832, 'height': 468, 'mean': 190.37, 'dark_fraction': 0.014, 'contrast': 43.44, 'detail': 9.98, 'reasons': ['low_detail']}, 'technical_pass': False}, 'open-gta6:standout-vehicle-115': {'id': 'open-gta6:standout-vehicle-115', 'point_name': 'Pegassi Splattered Vitello', 'source_text': 'In front of the house covered in paint.', 'original_area': '', 'name': 'Pegassi Splattered Vitello', 'source': 'https://gta6map.io/images/standout-vehicle/splattered-vitello.webp', 'description': "Pegassi Vitello peinte au spray découverte près d'une maison décorée de la même manière à Capri.", 'area': 'Capri', 'page': 'https://gta6map.io/fr/location/standout-vehicle#loc=fn7vaqqy', 'sha256': '9f099386c0679759e57ea1d891657c7e301c9906bdec3b13f7e1ff667e2c55ed', 'quality': {'width': 832, 'height': 468, 'mean': 188.84, 'dark_fraction': 0.019, 'contrast': 43.68, 'detail': 10.75, 'reasons': ['low_detail']}, 'technical_pass': False}, 'open-gta6:standout-vehicle-121': {'id': 'open-gta6:standout-vehicle-121', 'point_name': 'Vapid DriveShaft Hustler', 'source_text': 'A unique teal vintage hot rod with black flame decals, from the DriveShaft Famous set.', 'original_area': '', 'name': 'Vapid DriveShaft Hustler', 'source': 'https://gta6map.io/images/standout-vehicle/driveshaft-hustler.webp', 'description': "Vapid Hustler de 1932 bien conservée convertie en hot rod. Appartient à Tommy O'Callahan, un résident âgé de Key Lento.", 'area': 'Key Lento', 'page': 'https://gta6map.io/fr/location/standout-vehicle#loc=qshtmp5q', 'sha256': '6d3286bbd6adc26f82e44a70c96a9b2a24fd751d2b78c2f2a9d3bebb3a514031', 'quality': {'width': 832, 'height': 468, 'mean': 180.94, 'dark_fraction': 0.02, 'contrast': 49.32, 'detail': 11.17, 'reasons': ['low_detail']}, 'technical_pass': False}, 'open-gta6:standout-vehicle-130': {'id': 'open-gta6:standout-vehicle-130', 'point_name': 'Progen Seaspray Emerus', 'source_text': 'In the garage.', 'original_area': '', 'name': 'Progen Seaspray Emerus', 'source': 'https://gta6map.io/images/standout-vehicle/seaspray-emerus.webp', 'description': 'Progen Emerus personnalisée pour la course au motif unique. Découverte dans un garage de Capri.', 'area': 'Capri', 'page': 'https://gta6map.io/fr/location/standout-vehicle#loc=n73wtkyg', 'sha256': 'ae27b6d53f904e7c378a8aa5d05c2459bd20e78691903e65e37e4aeee4b80f80', 'quality': {'width': 832, 'height': 468, 'mean': 178.3, 'dark_fraction': 0.036, 'contrast': 50.88, 'detail': 12.57, 'reasons': []}, 'technical_pass': True}, 'open-gta6:standout-vehicle-144': {'id': 'open-gta6:standout-vehicle-144', 'point_name': 'Vice Vinyl Coquette', 'source_text': 'In the garage.', 'original_area': '', 'name': 'Invetero Vice Vinyl Coquette', 'source': 'https://gta6map.io/images/standout-vehicle/vice-vinyl-coquette.webp', 'description': 'Invetero Coquette originale à la finition unique rappelant Vice Vinyl à Stockyard.', 'area': 'Vespucci Island', 'page': 'https://gta6map.io/fr/location/standout-vehicle#loc=re742kf8', 'sha256': '8960cb5ecde8423195b02ccd12eb434bbb052c70adabdf262550da30dcf23fba', 'quality': {'width': 832, 'height': 468, 'mean': 177.0, 'dark_fraction': 0.042, 'contrast': 53.76, 'detail': 10.32, 'reasons': ['low_detail']}, 'technical_pass': False}}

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
    review=work/"lot001-dec1-evening"
    additions=[]
    used={r["image"] for rows in items.values() for r in rows}
    for id,r in APPROVED.items():
        assert id in ids and id not in items and points[id]["name"]==r["point_name"] and points[id]["description"]==r["source_text"]
        src=review/(r["sha256"]+".webp")
        assert hashlib.sha256(src.read_bytes()).hexdigest()==r["sha256"]
        row={}
        with Image.open(src) as original:
            im=original.convert("RGB");w,h=im.size
            im=im.crop((int(w*.1),int(h*.1),int(w*.9),int(h*.9)))
            for key, size, quality in (("image",(1280,720),90),("thumb",(480,270),85)):
                resized=im.copy();resized.thumbnail(size,Image.Resampling.LANCZOS)
                buf=io.BytesIO();resized.save(buf,"WEBP",quality=quality,method=4);data=buf.getvalue()
                name=hashlib.sha256(data).hexdigest()+".webp";(output/"media"/name).write_bytes(data);row[key]=name
        assert row["image"] not in used and not assess(output/"media"/row["image"])["reasons"]
        row.update(reviewed=True,license="permission",kind="illustration",spoiler=bool(points[id].get("spoiler")),source=r["source"],rights_evidence=r["page"],attribution="GTA6Map.io — visuel de référence recadré ; autorisation déclarée par le propriétaire de LEONIDA",caption="Visuel du véhicule — "+r["point_name"]+" (emplacement non représenté)")
        used.add(row["image"]);items[id]=[row]
        additions.append({"id":id,"source":r["source"],"image":row["image"],"thumb":row["thumb"],"photo_type":"Visuel du véhicule"})
    assert len(additions)==len(APPROVED)
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
