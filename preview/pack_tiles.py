"""Pack a local, authorized JPEG tile tree. Does not download or publish artwork."""
import argparse,json,re
from pathlib import Path
def pack(source,output):
    source=Path(source).resolve(strict=True);output=Path(output)
    files=[];tiles={}
    for p in sorted(source.glob("*/*.jpg")):
        m=re.fullmatch(r"([0-6]),(\d+),(\d+)\.jpg",p.name)
        if not m or p.parent.name!=m[1] or p.is_symlink():continue
        z,y,x=map(int,m.groups())
        if max(y,x)>=4*2**z:continue
        data=p.read_bytes()
        if not 4<=len(data)<=200000 or not data.startswith(b"\xff\xd8") or not data.endswith(b"\xff\xd9"):continue
        files.append((z,y,x,p,len(data)))
    if not files:raise ValueError("No compatible local tiles")
    output.mkdir(parents=True,exist_ok=False);packs=[]
    for z in sorted({v[0] for v in files}):
        name=f"level-{z}-0.bin";i=len(packs);packs.append(name)
        with (output/name).open("xb") as stream:
            for _,y,x,p,n in (v for v in files if v[0]==z):
                data=p.read_bytes()
                if len(data)!=n:raise ValueError("Input changed during packing")
                offset=stream.tell();stream.write(data);tiles[f"{z}/{z},{y},{x}.jpg"]=[i,offset,n]
    (output/"manifest.json").write_text(json.dumps(dict(version=2,source="User-supplied authorized tiles",revision="local",style="custom",packs=packs,tiles=tiles)),encoding="utf-8")
    return len(tiles)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source");p.add_argument("output");a=p.parse_args()
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "ops"))
    from vps_storage_guard import require_vps_storage
    require_vps_storage(a.output)
    print(pack(a.source,a.output),"tiles")
