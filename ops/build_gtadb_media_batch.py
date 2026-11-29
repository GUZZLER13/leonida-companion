"""Stage GTADB CC BY 4.0 image files, using exact pinned Git blob identities.
No catalogue writes or publication. The licence declaration is GTADB's; it
does not independently establish ownership of third-party game artwork.
Automated review is structural, not visual confirmation in the game.
"""
import argparse, collections, concurrent.futures, hashlib, io, json, re, shutil, subprocess, urllib.request
from pathlib import Path
from PIL import Image, ImageOps, ImageStat

MAX_INPUT=12_000_000
def git_blob(data):
    return hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()

def convert(data):
    with Image.open(io.BytesIO(data)) as original:
        if original.format!="JPEG" or original.width*original.height>30_000_000:
            raise ValueError("format_or_dimensions")
        im=ImageOps.exif_transpose(original).convert("RGB")
        w,h=im.size
        if min(w,h)<180 or max(w/h,h/w)>4:
            raise ValueError("small_or_extreme_aspect")
        sample=im.copy();sample.thumbnail((160,160))
        if ImageStat.Stat(sample.convert("L")).stddev[0]<12:
            raise ValueError("low_contrast")
        result={}
        for label,size,q in [("thumb",(480,270),78),("image",(1280,720),83)]:
            out=im.copy();out.thumbnail(size,Image.Resampling.LANCZOS)
            stream=io.BytesIO();out.save(stream,"WEBP",quality=q,method=4)
            result[label]=stream.getvalue()
        return result

def build(stage,checkout,inventory,aliases_file,out,limit=100,offset=0):
    def git(*args):
        return subprocess.check_output(["git","-C",str(checkout),*args],text=True).strip()
    inventory=json.loads(inventory.read_text())
    rev=git("rev-parse","HEAD")
    if inventory["revision"]!=rev or not re.fullmatch(r"[a-f0-9]{40}",rev):
        raise ValueError("revision mismatch")
    licence=git("show","HEAD:LICENSE-DATA")
    if "all data and image files" not in licence or "CC BY 4.0" not in licence:
        raise ValueError("licence changed")
    tree={}
    for line in git("ls-tree","HEAD:map/photos/6").splitlines():
        meta,name=line.split("\t",1);mode,kind,sha=meta.split()
        if kind=="blob" and mode=="100644" and re.fullmatch(r"L\d+,ig\.jpg",name):
            tree[name]=sha
    points={p["id"]:p for f in ["activity-catalog.json","landmark-catalog.json"] for p in json.loads((stage/f).read_text())["points"]}
    aliases=json.loads(aliases_file.read_text())
    raw=json.loads((stage/"media-catalog.json").read_text())
    out.mkdir(parents=True,exist_ok=False);media=out/"media";media.mkdir()
    for gallery in raw["items"].values():
        for row in gallery:
            for field in ("thumb","image"):
                src=stage/row[field];dst=media/src.name
                if not dst.exists():shutil.copy2(src,dst)
                row[field]=src.name
            row["reviewed"]=True
    work=[];skipped=collections.Counter()
    for r in inventory["rows"]:
        lid=r["id"];id=aliases.get(lid,lid)
        p=points.get(lid);target=points.get(id)
        if not p or not target or p.get("confidence")=="withdrawn" or r["name"]!=p["name"] or r["kind"]!=p["kind"]:
            skipped["catalog_mismatch"]+=1;continue
        if id in raw["items"]:
            skipped["already_illustrated"]+=1;continue
        name=lid.split(":",1)[1]+",ig.jpg"
        if not re.fullmatch(r"L\d+,ig\.jpg",name) or name not in tree:
            skipped["missing_blob"]+=1;continue
        work.append((r,id,name,tree[name],bool(target.get("spoiler"))))
    # Check duplicates against the entire input before selecting a bounded batch.
    hashes=collections.Counter(x[3] for x in work)
    if offset<0 or not 1<=limit<=200:raise ValueError("batch bounds")
    work=work[offset:offset+limit]
    def process(job):
        r,id,name,sha,spoiler=job
        if hashes[sha]>1:return job,None,"duplicate_source"
        url=f"https://raw.githubusercontent.com/rolux/gtadb.org/{rev}/map/photos/6/{name}"
        try:
            # Enforce a wall-clock bound even on slow DNS/TLS or trickling responses.
            response=subprocess.run(["curl","--silent","--show-error","--fail",
                "--connect-timeout","5","--max-time","15","--max-filesize",str(MAX_INPUT),
                url],capture_output=True,timeout=18)
            if response.returncode:return job,None,"download_failed"
            data=response.stdout
            if len(data)>MAX_INPUT or git_blob(data)!=sha:return job,None,"blob_integrity"
            return job,convert(data),None
        except (ValueError,OSError,subprocess.TimeoutExpired,Image.DecompressionBombError) as e:
            return job,None,str(e) if isinstance(e,ValueError) else type(e).__name__
    report={"revision":rev,"offset":offset,"requested":len(work),"accepted":[],"excluded":[]}
    def checkpoint():
        report["skipped"]=dict(skipped)
        for name,value in (("manifest.json",raw),("report.json",report)):
            tmp=out/(name+".tmp");tmp.write_text(json.dumps(value,ensure_ascii=False));tmp.replace(out/name)
    checkpoint()
    used={r["image"] for gallery in raw["items"].values() for r in gallery}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
        futures=[executor.submit(process,job) for job in work]
        for future in concurrent.futures.as_completed(futures):
            job,result,reason=future.result()
            r,id,name,sha,spoiler=job
            if reason:
                skipped[reason]+=1;report["excluded"].append({"id":r["id"],"reason":reason});checkpoint();continue
            files={k:hashlib.sha256(v).hexdigest()+".webp" for k,v in result.items()}
            if id in raw["items"] or files["image"] in used:
                skipped["duplicate_target_or_image"]+=1;checkpoint();continue
            for k,v in result.items():(media/files[k]).write_bytes(v)
            used.add(files["image"])
            raw["items"][id]=[{**files,"reviewed":True,"license":"CC-BY-4.0","kind":"capture","spoiler":spoiler,
                "attribution":"GTADB.ORG et contributeurs (CC BY 4.0) — https://map.gtadb.org — redimensionné ; droits du jeu réservés",
                "caption":"Image communautaire GTADB, association par identifiant ; non vérifiée individuellement en jeu",
                "source":r["source"],"rights_evidence":f"https://github.com/rolux/gtadb.org/blob/{rev}/LICENSE-DATA"}]
            report["accepted"].append({"id":id,"source_id":r["id"],"blob":sha})
            checkpoint()
            if len(report["accepted"])%100==0:print("Staged",len(report["accepted"]),flush=True)
    report["complete"]=True
    checkpoint()
    print(json.dumps({"accepted":len(report["accepted"]),"skipped":dict(skipped),"total_records":len(raw["items"]),"bytes":sum(p.stat().st_size for p in media.iterdir())},ensure_ascii=False),flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("stage","checkout","inventory","aliases","output"):p.add_argument(k,type=Path)
    p.add_argument("--limit",type=int,default=100)
    p.add_argument("--offset",type=int,default=0)
    a=p.parse_args()
    from vps_storage_guard import require_vps_storage
    require_vps_storage(a.output)
    build(a.stage,a.checkout,a.inventory,a.aliases,a.output,a.limit,a.offset)
