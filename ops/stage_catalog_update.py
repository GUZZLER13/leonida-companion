"""Prepare a catalogue update in a NEW directory, never modify the live site."""
import argparse
import collections
import datetime as dt
import hashlib
import json
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "preview"))
from catalog_refresh import MAX_CATALOG_BYTES, refresh, validate_catalog

def stage_update(current, output, fetch=None):
    current, output = Path(current), Path(output)
    if not current.is_file() or current.stat().st_size > MAX_CATALOG_BYTES:
        raise ValueError("invalid initial catalogue")
    original = current.read_bytes()
    before_doc = json.loads(original)
    before = validate_catalog(before_doc)
    output.mkdir(parents=True, exist_ok=False)
    candidate = output / "activity-catalog.json"
    try:
        candidate.write_bytes(original)
        status = refresh(candidate, fetch)
        new = candidate.read_bytes()
        after_doc = json.loads(new)
        after = validate_catalog(after_doc)
        common = before.keys() & after.keys()
        fields = collections.Counter()
        changed = 0
        for id in common:
            a, b = before[id], after[id]
            keys = {k for k in a.keys() | b.keys() if a.get(k) != b.get(k)}
            if keys:
                changed += 1
                fields.update(keys)
        report = {
            "status": "unchanged" if status == "unchanged" else "candidate_ready",
            "checked_at": dt.datetime.now(dt.timezone.utc).isoformat(),
            "baseline_sha256": hashlib.sha256(original).hexdigest(),
            "candidate_sha256": hashlib.sha256(new).hexdigest(),
            "previous_source_sha256": before_doc["sha256"],
            "candidate_source_sha256": after_doc["sha256"],
            "before": len(before),
            "after": len(after),
            "added": len(after.keys() - before.keys()),
            "removed": len(before.keys() - after.keys()),
            "changed": changed,
            "changed_fields": dict(sorted(fields.items())),
            "categories": dict(sorted(collections.Counter(p["kind"] for p in after.values()).items())),
            "published": False,
        }
        if current.read_bytes() != original:
            raise ValueError("baseline changed during review; retry with a fresh snapshot")
        (output / "update-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        return report
    except Exception:
        # This directory was created by this invocation, not supplied as an existing directory.
        shutil.rmtree(output)
        raise

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("current", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    print(json.dumps(stage_update(args.current, args.output), ensure_ascii=False))
