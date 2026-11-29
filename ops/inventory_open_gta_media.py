"""Inventory Open GTA 6 Map screenshot candidates from a pinned local checkout.
Candidates are not approved images; rights, quality and spoiler review is mandatory.
"""
import argparse
import collections
import json
import re
import subprocess
from pathlib import Path

SAFE = re.compile(r"screenshots/[A-Za-z0-9_.-]+\.(?:webp|jpg|png)$", re.I)


def inventory(points, upstream, filenames, revision):
    by_id = {r["id"]: r for r in upstream}
    rows = []
    reasons = collections.Counter()
    for p in points:
        if not p["id"].startswith("open-gta6:"):
            reasons["other_source"] += 1
            continue
        key = p["id"].split(":", 1)[1]
        r = by_id.get(key)
        if not r:
            reasons["missing_id"] += 1
            continue
        if r["name"].strip().casefold() != p["name"].strip().casefold():
            reasons["name_mismatch"] += 1
            continue
        if abs(r["x"]-p["x"]) > .02 or abs(r["y"]-p["y"]) > .02:
            reasons["coordinate_mismatch"] += 1
            continue
        path = r.get("screenshot")
        if not path or not SAFE.fullmatch(path) or path not in filenames:
            reasons["missing_screenshot"] += 1
            continue
        rows.append({
            "id": p["id"], "name": p["name"], "kind": p["kind"], "area": p.get("area", ""),
            "reviewed": False, "status": "candidate", "spoiler": bool(p.get("spoiler")),
            "source": f"https://github.com/fbritoferreira/gta6/blob/{revision}/public/{path}",
            "rights_evidence": f"https://github.com/fbritoferreira/gta6/blob/{revision}/LICENSE",
            "attribution": "Open GTA 6 Map, fbritoferreira et contributeurs; image du jeu © Rockstar Games / Take-Two",
            "review_requirements": ["subject", "image_quality", "original_provenance", "rights", "spoiler"]
        })
    return {"revision": revision, "total": len(points), "candidates": len(rows),
            "by_kind": dict(collections.Counter(r["kind"] for r in rows)),
            "excluded": dict(reasons), "rows": rows}


def run(catalog, checkout, output):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(checkout), *args], text=True).strip()
    revision = git("rev-parse", "HEAD")
    names = set(git("ls-tree", "-r", "--name-only", "HEAD:public").splitlines())
    upstream = json.loads(git("show", "HEAD:public/data/locations.json"))
    points = json.loads(Path(catalog).read_text())["points"]
    result = inventory(points, upstream, names, revision)
    Path(output).write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({k: v for k, v in result.items() if k != "rows"}, ensure_ascii=False))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("catalog", type=Path)
    p.add_argument("checkout", type=Path)
    p.add_argument("output", type=Path)
    a = p.parse_args()
    run(a.catalog, a.checkout, a.output)
