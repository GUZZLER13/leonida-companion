"""Assemble completed, independently checkpointed GTADB batches.
Preserve all approved galleries and never change catalogue records.
No publication; output is a candidate for the existing media packager.
"""
import argparse, collections, hashlib, json, shutil
from pathlib import Path

def load(p):
    return json.loads(p.read_text(encoding="utf-8"))

def assemble(stage,batches,out,allow_partial=False):
    base=load(stage/"media-catalog.json")
    items=base["items"]
    out.mkdir(parents=True,exist_ok=False)
    folder=out/"media";folder.mkdir()
    def copy_checked(src,name):
        if Path(name).name!=name or src.is_symlink() or not src.is_file():
            raise ValueError("invalid media path")
        data=src.read_bytes()
        if hashlib.sha256(data).hexdigest()!=name.split(".")[0]:
            raise ValueError("media integrity")
        if not (folder/name).exists():
            (folder/name).write_bytes(data)
    for gallery in items.values():
        for r in gallery:
            for k in ("thumb","image"):
                src=stage/r[k];copy_checked(src,src.name);r[k]=src.name
            r["reviewed"]=True
    approved=set(items)
    seen={r["image"] for gallery in items.values() for r in gallery}
    revisions=set();offsets=set();excluded=collections.Counter();prefilter={};pending=[];accepted=0;requested=0;partial_offsets=[]
    for batch in batches:
        report=load(batch/"report.json")
        if report.get("complete") is not True:
            if not allow_partial:raise ValueError("incomplete batch: "+batch.name)
            partial_offsets.append(report["offset"])
        offset=report["offset"]
        if offset in offsets:raise ValueError("duplicate offset")
        offsets.add(offset);revisions.add(report["revision"])
        if len(revisions)>1:raise ValueError("mixed source revisions")
        entries=load(batch/"manifest.json")["items"]
        if any(entries.get(id)!=items[id] for id in approved):
            raise ValueError("existing gallery modified")
        ids={r["id"] for r in report["accepted"]}
        if set(entries)-approved!=ids or len(ids)!=len(report["accepted"]):
            raise ValueError("report/manifest mismatch")
        requested+=report["requested"] if report.get("complete") is True else len(report["accepted"])+len(report.get("excluded",[]))
        for k,v in report["skipped"].items():
            if k in {"already_illustrated","catalog_mismatch","missing_blob"}:
                prefilter[k]=max(prefilter.get(k,0),v)
            else:excluded[k]+=v
        for id in sorted(ids):
            gallery=entries[id]
            if len(gallery)!=1 or gallery[0]["license"]!="CC-BY-4.0":
                raise ValueError("invalid GTADB gallery")
            pending.append((id,gallery,batch))
    # Avoid counting duplicate images as individual landmark photos.
    hashes=collections.Counter(g[0]["image"] for _,g,_ in pending)
    for id,gallery,batch in pending:
        r=gallery[0]
        if id in items or r["image"] in seen or hashes[r["image"]]>1:
            excluded["cross_batch_duplicate"]+=1;continue
        for k in ("thumb","image"):
            copy_checked(batch/"media"/r[k],r[k])
        items[id]=gallery;seen.add(r["image"]);accepted+=1
    (out/"manifest.json").write_text(json.dumps(base,ensure_ascii=False))
    report={"accepted":accepted,"total":len(items),"offsets":sorted(offsets),"partial_offsets":sorted(partial_offsets),
            "revision":next(iter(revisions),None),"requested":requested,"skipped":dict(excluded),"prefilter":prefilter,
            "bytes":sum(p.stat().st_size for p in folder.iterdir())}
    (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps(report,ensure_ascii=False))
    return report

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage",type=Path);p.add_argument("output",type=Path)
    p.add_argument("batches",type=Path,nargs="+")
    p.add_argument("--allow-partial",action="store_true",help="Recover only consistent saved associations; never treat unfinished offsets as complete.")
    a=p.parse_args()
    from vps_storage_guard import require_vps_storage
    require_vps_storage(a.output)
    assemble(a.stage,a.batches,a.output,a.allow_partial)
