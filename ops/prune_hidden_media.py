"""Package only media referenced by the five visible categories.
Derive canonical and alias IDs using the production catalogue merger.
Do not modify active production files; publication uses the normal release pipeline.
"""
import argparse
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

def prune(current, output, lot):
    current, output, lot = map(Path, (current, output, lot))
    current = current.resolve(strict=True)
    js = """
const base=process.argv[1]+'/',N=require(base+'nearby-model.js'),G=require(base+'point-guide.js');
const p=G.visiblePoints(N.mergeCatalogs(require(base+'activity-catalog.json').points,require(base+'landmark-catalog.json').points).points);
console.log(JSON.stringify({visible:p.length,ids:[...new Set(p.flatMap(x=>[x.id,...(x.aliasIds||[])]))]}));
"""
    visible = json.loads(subprocess.check_output(["node", "-e", js, str(current)]))
    ids = set(visible["ids"])
    original = json.loads((current/"media-catalog.json").read_text())
    assert original["version"] == 1
    old = original["items"]
    kept = {id: rows for id, rows in old.items() if id in ids}
    removed = {id: rows for id, rows in old.items() if id not in ids}
    lot_ids = {r["id"] for r in json.loads(lot.read_text())["rows"]}
    assert len(lot_ids) == 500 and lot_ids <= ids
    assert (lot_ids & set(old)) == (lot_ids & set(kept))
    assert visible["visible"] == 3135 and len(kept) == 95 and len(removed) == 235
    output.mkdir(exist_ok=False)
    (output/"media").mkdir()
    paths = lambda items: {r[k] for rows in items.values() for r in rows for k in ("thumb","image")}
    retained_paths = paths(kept)
    obsolete_paths = paths(removed) - retained_paths
    for name in retained_paths:
        src = current/name
        assert src.resolve().parent == current/"media" and not src.is_symlink()
        assert hashlib.sha256(src.read_bytes()).hexdigest() == src.stem
        shutil.copyfile(src, output/"media"/src.name)
    manifest = {"version":1,"items":{id:[dict(r,reviewed=True,thumb=Path(r["thumb"]).name,image=Path(r["image"]).name) for r in rows] for id,rows in kept.items()}}
    (output/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False))
    result = {"visible":visible["visible"],"kept":len(kept),"removed":len(removed),"removed_files":len(obsolete_paths),"removed_bytes":sum((current/p).stat().st_size for p in obsolete_paths),"lot_with_photo":len(lot_ids & set(kept))}
    (output/"report.json").write_text(json.dumps({"summary":result,"removed_ids":sorted(removed),"removed_paths":sorted(obsolete_paths)},indent=2))
    print(json.dumps(result))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","output","lot"):p.add_argument(n,type=Path)
    a=p.parse_args();prune(a.current,a.output,a.lot)
