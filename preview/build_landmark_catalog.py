"""Build a conservative, attributed local GTADB landmark catalogue.
No download, no player progress, no claims that a landmark offers an activity."""
import argparse,hashlib,json,math,re
from collections import Counter
from pathlib import Path

EXCLUDED={"unconfirmed","demolished","closed","//may-not-exist","//todo","gtav"}
def category(tags):
    t=set(tags)
    if "transportation" in t or t.intersection({"#bus","#metro","#train","#metromover","#airport","#marina"}):return "transport"
    if t.intersection({"retail","restaurant","#gas","#supermarket","#food","#clothes","#hair","#guns","#modshop"}):return "services"
    if t.intersection({"natural","leisure","landmark","events","#tennis","#racetrack","#nightclub"}):return "explore"
    if t.intersection({"hotel","#safehouse"}):return "lodging"
    if t.intersection({"industrial","utilities","construction","agriculture"}):return "infrastructure"
    if t.intersection({"government","public","#hospital","#police","#jail"}):return "public"
    if t.intersection({"residential","office"}):return "buildings"
    if t.intersection({"#fence","#liquor","#vendor","supermarket","#gym"}):return "services"
    if t.intersection({"#blimp","#airbase"}):return "transport"
    if "enterable" in t:return "buildings"
    return "geography"
def convert(rows):
    if not isinstance(rows,dict):raise ValueError("expected GTADB landmark object")
    points=[];counts=Counter()
    for id,r in sorted(rows.items()):
        if not re.fullmatch(r"L\d+",id) or not isinstance(r,list) or len(r)!=9:
            counts["invalid"]+=1;continue
        name,xy=r[:2];tags=r[6]
        if not isinstance(name,str) or not name.strip() or "?" in name:
            counts["unnamed_or_uncertain_name"]+=1;continue
        if not isinstance(tags,list) or any(not isinstance(t,str) for t in tags):
            counts["invalid"]+=1;continue
        if EXCLUDED.intersection(tags):
            counts["excluded_tags"]+=1;continue
        if not isinstance(xy,list) or len(xy)!=2 or any(type(v) not in (int,float) or not math.isfinite(v) for v in xy):
            counts["invalid"]+=1;continue
        # GTADB maps.js: (x+16384)*mppx, (16384-y)*mppx;
        # at atlas level zero mppx=1024/32768=1/32.
        x,y=(16384+xy[0])/32,(16384-xy[1])/32
        if not 0<=x<=1024 or not 0<=y<=1024:
            counts["outside_atlas"]+=1;continue
        parts=name.split(", ",1)
        points.append(dict(id="gtadb:"+id,name=parts[0],area=parts[1] if len(parts)>1 else "",x=round(x,6),y=round(y,6),kind=category(tags),confidence="community",source="GTADB"))
        counts["included"]+=1
    return points,dict(counts)
def build(source,output):
    raw=Path(source).read_bytes();points,counts=convert(json.loads(raw))
    result=dict(version=1,coordinate_system="gtadb-1024",source="GTA VI Landmarks Data (CC BY 4.0) — GTADB.ORG and contributors",source_url="https://map.gtadb.org",license_url="https://creativecommons.org/licenses/by/4.0/",adaptation="Filtered and converted to atlas coordinates; categories assigned by Leonida. Not verified in game.",sha256=hashlib.sha256(raw).hexdigest(),points=points)
    with Path(output).open("x",encoding="utf-8") as f:json.dump(result,f,ensure_ascii=False,separators=(",",":"))
    return dict(counts=counts,categories=dict(Counter(p["kind"] for p in points)),sha256=result["sha256"])
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source");p.add_argument("output");a=p.parse_args()
    print(json.dumps(build(a.source,a.output)))
