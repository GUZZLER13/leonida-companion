import json,urllib.request,time,hashlib,pathlib,re,concurrent.futures,threading
from urllib.parse import urlparse
BASE="https://mygta6map.com";ROOT=pathlib.Path(__file__).resolve().parents[1]/"vendor"/"mygta6map";UA="LEONIDA-Authorized-Mirror/1.0"
def fetch(path):
 u=urlparse(path)
 if u.scheme or not path.startswith(("/fr/","/en/")) or ".." in path:raise ValueError("unapproved page path")
 req=urllib.request.Request(BASE+path,headers={"User-Agent":UA,"Accept":"text/html"})
 with urllib.request.urlopen(req,timeout=25) as r:
  data=r.read(8_000_001)
  if r.status!=200 or len(data)>8_000_000:raise ValueError("HTTP/size limit")
  return data,r.headers.get("Content-Type","")
def main():
 paths=set()
 for p in (ROOT/"data/map").glob("*.json"):
  d=json.loads(p.read_text())
  for row in d.get("places",[]):
   for field in ("guide","page"):
    v=row.get(field,{})
    if isinstance(v,dict):
     if isinstance(v.get("path"),dict):v=v["path"]
     for lang in ("fr","en"):
      x=v.get(lang)
      if isinstance(x,str):paths.add(x.split("#")[0])
    elif isinstance(v,str):paths.add(v.split("#")[0])
 paths=sorted(x for x in paths if x.startswith(("/fr/","/en/")))
 dest=ROOT/"pages";dest.mkdir(exist_ok=True);report=[]
 for i,path in enumerate(paths):
  try:
   data,ctype=fetch(path);name=path.strip("/")+".html";file=dest/name;file.parent.mkdir(parents=True,exist_ok=True);file.write_bytes(data)
   report.append({"path":path,"file":name,"status":"ok","bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"content_type":ctype})
   print("OK",i+1,len(paths),path,len(data),flush=True)
  except Exception as e:
   report.append({"path":path,"status":"error","error":type(e).__name__+":"+str(e)[:120]});print("ERROR",path,report[-1]["error"],flush=True)
  time.sleep(0.13)
 (ROOT/"pages-fetch-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
 print("SUMMARY",json.dumps({"requested":len(paths),"downloaded":sum(x["status"]=="ok" for x in report),"errors":sum(x["status"]!="ok" for x in report)}),flush=True)
if __name__=="__main__":main()
