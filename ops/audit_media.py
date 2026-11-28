"""Inventory candidate media associations, never download or publish photos."""
import argparse, hashlib, json, re
from pathlib import Path

def audit(raw):
    if len(raw)>12_000_000:raise ValueError("source too large")
    rows=json.loads(raw)
    if not isinstance(rows,list) or len(rows)>20000:raise ValueError("invalid source")
    candidates=[];seen=set();unmatched=0
    for row in rows:
        id=row["id"]
        if not isinstance(id,str) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,100}",id) or id in seen:raise ValueError("invalid or duplicate ID")
        seen.add(id)
        media=row.get("screenshot")
        if not media:continue
        if not isinstance(media,str) or not re.fullmatch(r"screenshots/[A-Za-z0-9_.-]{1,180}\.(?:jpg|jpeg|png|webp)",media,re.I):
            unmatched+=1;continue
        candidates.append({"id":"open-gta6:"+id,"name":str(row.get("name",""))[:180],"source_page":"https://fbritoferreira.github.io/gta6/l/"+id+"/","reported_path":media,"rights_status":"unreviewed","published":False})
    return {"source_sha256":hashlib.sha256(raw).hexdigest(),"records":len(rows),"candidate_count":len(candidates),"invalid_media_paths":unmatched,"approved_count":0,"candidates":candidates}

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);p.add_argument("output",type=Path);a=p.parse_args()
    report=audit(a.source.read_bytes())
    with a.output.open("x",encoding="utf-8") as f:json.dump(report,f,ensure_ascii=False,indent=2)
    print(json.dumps({k:v for k,v in report.items() if k!="candidates"}))
