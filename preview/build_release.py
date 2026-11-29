"""Build a standalone static PWA from audited catalogue and geometry inputs."""
import argparse
import hashlib
import io
import json
import shutil
import tarfile
from pathlib import Path

from build_activity_catalog import build as build_activities
from build_geography import build as build_geography
from build_landmark_catalog import build as build_landmarks
from pwa_icons import png
from build_media import package as package_media


SHELL = (
    "index.html", "manifest.webmanifest", "manual-map-model.js", "nearby-model.js",
    "money-journal.js", "circuit-model.js", "personal-store.js", "vector-map.js", "manual-map-app.js", "pwa.js",
    "art-hero.webp", "art-vehicles.webp", "art-secrets.webp", "art-weapons.webp", "art-collection.webp", "art-money.webp", "art-activities.webp", "art-credits.json",
)


def versioned_worker(root, files):
    raw = (root / "sw.js").read_bytes()
    digest = hashlib.sha256(raw)
    for name, payload in sorted(files.items()):
        digest.update(name.encode() + b"\0" + payload)
    return raw.replace(b"__LEONIDA_BUILD__", digest.hexdigest()[:24].encode())


def build_bundle(root, output, *, locations, roads, land, landmarks=None, revision=None, surface=None, labels=None, media=None):
    root, output = Path(root), Path(output)
    if revision is not None and (len(revision) != 40 or any(c not in "0123456789abcdef" for c in revision)):
        raise ValueError("revision must be a lowercase Git SHA")
    geography = build_geography(roads, land, surface, labels)
    names = {name: (root / name).read_bytes() for name in SHELL}
    names.update({f"icon-{size}.png": png(size) for size in (192, 512)})
    worker = versioned_worker(root, names)
    output.mkdir(parents=True, exist_ok=False)
    try:
        activity = output / "activity-catalog.json"
        result = build_activities(locations, activity)
        if result["rejected"] or not activity.is_file():
            raise ValueError("activity source did not pass validation")
        if landmarks:
            build_landmarks(landmarks, output / "landmark-catalog.json")
        known_ids={p["id"] for file in (activity,output/"landmark-catalog.json") if file.exists() for p in json.loads(file.read_bytes())["points"]}
        media_info=package_media(output,known_ids,media)
        for name, payload in names.items():
            (output / name).write_bytes(payload)
        (output / "sw.js").write_bytes(worker)
        (output / "geography.json").write_text(json.dumps(geography, separators=(",", ":")), encoding="utf-8")
        for filename in ("activity-catalog.json", "landmark-catalog.json", "geography.json"):
            path = output / filename
            if path.exists() and path.stat().st_size > (8_000_000 if filename=="geography.json" else 5_000_000):
                raise ValueError(f"oversized asset: {filename}")
        tile_directory = output / "game-tiles"
        tile_directory.mkdir()
        (tile_directory / "manifest.json").write_text(
            '{"version":2,"style":"demo","packs":[],"tiles":{}}', encoding="utf-8",
        )
        info = {"revision": revision, "atlas": geography["source"], "atlas_sha256": geography["sha256"], "catalogue": result, "media": media_info}
        (output / "release.json").write_text(json.dumps(info, ensure_ascii=False, sort_keys=True), encoding="utf-8")
        return info
    except Exception:
        shutil.rmtree(output)
        raise


def archive(output, target):
    # Stable ordering and timestamps make the delivery archive reproducible.
    with tarfile.open(target, "x", format=tarfile.USTAR_FORMAT) as stream:
        for path in sorted(output.rglob("*")):
            if not path.is_file():
                continue
            content = path.read_bytes()
            item = tarfile.TarInfo(path.relative_to(output).as_posix())
            item.size = len(content)
            item.mode = 0o644
            stream.addfile(item, io.BytesIO(content))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--locations", required=True)
    parser.add_argument("--roads", required=True)
    parser.add_argument("--land", required=True)
    parser.add_argument("--landmarks")
    parser.add_argument("--surface")
    parser.add_argument("--labels")
    parser.add_argument("--media",help="Reviewed local media manifest (optional)")
    parser.add_argument("--revision")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--tar", type=Path)
    args = parser.parse_args()
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "ops"))
    from vps_storage_guard import require_vps_storage
    require_vps_storage(args.output, *([args.tar] if args.tar else []))
    info = build_bundle(Path(__file__).parent, args.output, locations=args.locations, roads=args.roads,
                        land=args.land, landmarks=args.landmarks, revision=args.revision, surface=args.surface, labels=args.labels, media=args.media)
    if args.tar:
        archive(args.output, args.tar)
    print(json.dumps(info, ensure_ascii=False))
