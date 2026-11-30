import json,urllib.request,time,hashlib,pathlib,re,sys
from urllib.parse import urlparse
BASE="https://mygta6map.com"
ROOT=pathlib.Path(__file__).resolve().parents[1]/"vendor"/"mygta6map"
UA="LEONIDA-Authorized-Mirror/1.0"
def get(url,accept="application/json",limit=25000000):
 u=url if url.startswith("https://") else BASE+url
 h=urllib.request.Request(u,headers={"User-Agent":UA,"Accept":accept})
 with urllib.request.urlopen(h,timeout=30) as r:
  data=r.read(limit+1)
  if r.status!=200 or len(data)>limit: raise ValueError("HTTP/size limit")
  return data,r.headers.get("Content-Type","")
def main():
 ROOT.mkdir(parents=True,exist_ok=True)
 raw,_=get("/data/map/index.json");idx=json.loads(raw)
 (ROOT/"map").mkdir(exist_ok=True);(ROOT/"map/index.json").write_bytes(raw)
 report=[];urls=[]
 for x in idx.get("categories",[]):
  u=x.get("file")
  if u and u not in urls and u.startswith("/data/map/") and ".." not in u:urls.append(u)
 for i,u in enumerate(urls):
  try:
   data,ctype=get(u)
   obj=json.loads(data)
   dest=ROOT/u.lstrip("/");dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
   count=len(obj.get("places",obj)) if isinstance(obj,dict) else len(obj)
   report.append({"url":u,"status":"ok","bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"content_type":ctype,"count":count})
   print("OK",u,"items",count,"bytes",len(data),flush=True)
  except Exception as e:
   report.append({"url":u,"status":"error","error":type(e).__name__+":"+str(e)[:160]})
   print("ERROR",u,report[-1]["error"],flush=True)
  time.sleep(0.35)
 (ROOT/"map-fetch-report.json").write_text(json.dumps({"index":idx,"files":report},ensure_ascii=False,indent=2)+"\n")
 print("SUMMARY",json.dumps({"categories":len(idx.get("categories",[])),"unique_files":len(urls),"downloaded":sum(x["status"]=="ok" for x in report),"errors":sum(x["status"]!="ok" for x in report)},ensure_ascii=False),flush=True)
if __name__=="__main__":main()
