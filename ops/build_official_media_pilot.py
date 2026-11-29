"""Build a small reviewed official-media pilot from pinned, local downloads.
No automatic downloading or approval. Rockstar's official sharing page is the
basis for this limited noncommercial pilot, not a blanket third-party licence.
Requires Pillow; input files must match the reviewed SHA-256 exactly.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path

def sha(data):
    return hashlib.sha256(data).hexdigest()

def build(catalog, review, inputs, output):
    from PIL import Image, ImageOps
    points = {p["id"]: p for p in json.loads(catalog.read_text())["points"]}
    plan = json.loads(review.read_text())
    if plan["version"] != 1:
        raise ValueError("invalid pilot version")
    manifest = {"version": 1, "items": {}}
    output.mkdir(parents=True, exist_ok=False)
    media = output / "media"
    media.mkdir()
    for row in plan["items"]:
        point = points[row["id"]]
        if point["name"] != row["name"] or point.get("spoiler") is not False:
            raise ValueError("catalog identity or spoiler changed")
        if Path(row["file"]).name != row["file"]:
            raise ValueError("invalid filename")
        original = (inputs / row["file"]).read_bytes()
        if sha(original) != row["sha256"]:
            raise ValueError("reviewed image changed")
        with Image.open(io.BytesIO(original)) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            result = {}
            for label, size, quality in [("thumb", (480, 270), 82), ("image", (1280, 720), 87)]:
                resized = im.copy()
                resized.thumbnail(size, Image.Resampling.LANCZOS)
                buf = io.BytesIO()
                resized.save(buf, "WEBP", quality=quality, method=6)
                data = buf.getvalue()
                name = sha(data) + ".webp"
                (media / name).write_bytes(data)
                result[label] = name
        gallery=manifest["items"].setdefault(row["id"], [])
        if len(gallery)>=5 or any(p["image"]==result["image"] for p in gallery):
            raise ValueError("invalid gallery size or duplicate image")
        gallery.append({
            **result, "reviewed": True, "license": "permission",
            "kind": "capture", "spoiler": False, "caption": row["caption"],
            "attribution": "© Rockstar Games / Take-Two — visuel officiel, redimensionné",
            "source": row["source"], "rights_evidence": plan["rights_evidence"]
        })
    (output / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n")
    print(f"{len(manifest['items'])} approved pilot records; {len(list(media.iterdir()))} WebP files")

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for field in ["catalog","review","inputs","output"]:
        p.add_argument(field,type=Path)
    a=p.parse_args()
    from vps_storage_guard import require_vps_storage
    require_vps_storage(a.output)
    build(a.catalog,a.review,a.inputs,a.output)
