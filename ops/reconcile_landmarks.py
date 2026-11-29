"""Reconcile the current GTADB catalogue against a pinned upstream snapshot.
Preserve every existing record; withdrawals and edits require explicit review.
No source is treated as independently verified game data.
"""
import argparse
import collections
import hashlib
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "preview"))
from build_landmark_catalog import convert


def reconcile(previous, upstream, revision, raw_hash):
    if previous["coordinate_system"] != "gtadb-1024":
        raise ValueError("Unexpected coordinate system")
    old = {r["id"]: r for r in previous["points"]}
    if len(old) != len(previous["points"]):
        raise ValueError("Duplicate previous identifiers")
    converted, stats = convert(upstream)
    fresh = {r["id"]: r for r in converted}
    if not fresh or len(fresh) < len(old) * .8:
        raise ValueError("Suspicious loss of source records")
    # Existing Leonida records are authoritative for editorial classification,
    # descriptions, positions and identity. Source deltas are proposals only.
    changes = []
    for key in sorted(old.keys() & fresh.keys()):
        fields = {f: {"before": old[key].get(f), "proposed": fresh[key].get(f)}
                  for f in ("name", "area", "x", "y", "kind", "confidence")
                  if old[key].get(f) != fresh[key].get(f)}
        if fields:
            changes.append({"id": key, "fields": fields, "status": "review_required"})
    withdrawals = sorted(old.keys() - fresh.keys())
    additions = [p for p in converted if p["id"] not in old]
    # Keep original records, including unknown future editorial fields, exactly.
    # New records use Leonida's existing converter/category mapping, never
    # arbitrary upstream category names.
    points = list(previous["points"]) + additions
    requires_review = bool(changes or any(old[k].get("confidence") != "withdrawn"
                                         for k in withdrawals))
    doc = dict(previous, sha256=raw_hash, source_revision=revision,
               adaptation="Nouveaux repères classés selon Leonida ; fiches existantes conservées. Écarts de source à examiner ; positions non vérifiées en jeu.",
               points=points)
    report = {"revision": revision, "source_rows": len(upstream), "included": len(fresh),
              "added": sorted(fresh.keys()-old.keys()), "withdrawn": withdrawals,
              "changes": changes, "filter_counts": stats,
              "review_required": requires_review, "published": False,
              "status": "review_required" if requires_review else "candidate_ready",
              "by_category": dict(collections.Counter(p["kind"] for p in points))}
    return doc, report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("previous", "upstream", "output", "report"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--revision", required=True)
    a = parser.parse_args()
    raw = a.upstream.read_bytes()
    doc, report = reconcile(json.loads(a.previous.read_text()), json.loads(raw),
                            a.revision, hashlib.sha256(raw).hexdigest())
    with a.output.open("x", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    with a.report.open("x", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    print(json.dumps({**{k: report[k] for k in ("revision", "source_rows", "included", "filter_counts", "by_category")}, "added":len(report["added"]), "withdrawn":len(report["withdrawn"]), "changed":len(report["changes"])}, ensure_ascii=False))
