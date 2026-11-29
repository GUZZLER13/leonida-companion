"""Inventory GTADB photo candidates without importing or approving any image.

Usage: python ops/inventory_gtadb_media.py CATALOG GTADB_CHECKOUT OUTPUT
Use a pinned Git checkout. Only exact ID/name matches with an in-game image
are candidates; a candidate is not a rights or visual approval.
"""
import argparse
import collections
import json
import subprocess
from pathlib import Path


def inventory(points, landmarks, filenames, revision):
    rows = []
    reasons = collections.Counter()
    for point in points:
        key = point["id"]
        if not key.startswith("gtadb:"):
            reasons["other_source"] += 1
            continue
        upstream_id = key.split(":", 1)[1]
        entry = landmarks.get(upstream_id)
        filename = upstream_id + ",ig.jpg"
        if not entry:
            reasons["missing_id"] += 1
            continue
        if entry[0].split(",")[0].strip().casefold() != point["name"].strip().casefold():
            reasons["name_mismatch"] += 1
            continue
        if filename not in filenames:
            reasons["missing_in_game_photo"] += 1
            continue
        rows.append({
            "id": key, "name": point["name"], "kind": point["kind"],
            "area": point.get("area", ""), "reviewed": False,
            "status": "candidate",
            "source": f"https://github.com/rolux/gtadb.org/blob/{revision}/map/photos/6/{filename}",
            "rights_evidence": f"https://github.com/rolux/gtadb.org/blob/{revision}/LICENSE-DATA",
            "attribution": "GTADB.ORG et contributeurs; image du jeu © Rockstar Games / Take-Two",
            "review_requirements": ["subject", "image_quality", "original_provenance", "rights", "spoiler"]
        })
    return {"revision": revision, "total": len(points), "candidates": len(rows),
            "by_kind": dict(collections.Counter(r["kind"] for r in rows)),
            "excluded": dict(reasons), "rows": rows}


def run(catalog, checkout, output):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(checkout), *args], text=True).strip()
    revision = git("rev-parse", "HEAD")
    names = set(git("ls-tree", "--name-only", "HEAD:map/photos/6").splitlines())
    landmarks = json.loads(git("show", "HEAD:map/data/6/landmarks.json"))
    points = json.loads(Path(catalog).read_text())["points"]
    result = inventory(points, landmarks, names, revision)
    Path(output).write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k: v for k, v in result.items() if k != "rows"}, ensure_ascii=False))
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("catalog", type=Path)
    parser.add_argument("checkout", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    run(args.catalog, args.checkout, args.output)
