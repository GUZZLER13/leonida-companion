"""Reconcile the current GTADB catalogue against a pinned upstream snapshot.
Retain withdrawn records for personal history, visibly mark them uncertain.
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
    changes = []
    for key in sorted(old.keys() & fresh.keys()):
        fields = {f: {"before": old[key].get(f), "after": fresh[key].get(f)}
                  for f in ("name", "area", "x", "y", "kind")
                  if old[key].get(f) != fresh[key].get(f)}
        if fields:
            changes.append({"id": key, "fields": fields})
    retired = []
    for key in sorted(old.keys() - fresh.keys()):
        p = dict(old[key])
        p.update(confidence="withdrawn", description_fr="Ce repère historique n’est plus suffisamment documenté dans la version actuelle de GTADB. Son ancien emplacement est conservé uniquement pour retrouver les notes et la progression.")
        retired.append(p)
    doc = dict(previous, sha256=raw_hash, source_revision=revision,
               adaptation="Filtré et converti depuis GTADB ; positions communautaires non vérifiées en jeu. Repères historiques signalés séparément.",
               points=converted + retired)
    report = {"revision": revision, "source_rows": len(upstream), "included": len(fresh),
              "added": sorted(fresh.keys()-old.keys()), "withdrawn": [r["id"] for r in retired],
              "changes": changes, "filter_counts": stats,
              "by_category": dict(collections.Counter(p["kind"] for p in converted))}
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
