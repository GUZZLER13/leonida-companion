import json,urllib.request,pathlib,hashlib,time
from urllib.parse import urlparse
from pathlib import PurePosixPath
ROOT=pathlib.Path(__file__).resolve().parents[1]/"vendor"/"mygta6map"
BASE="https://mygta6map.com";UA="LEONIDA-Authorized-Mirror/1.0"
def main():
 rows=json.loads((ROOT/"media-images.json").read_text())["urls"];out=ROOT/"media";out.mkdir(exist_ok=True);rep=[]
 for i,url in enumerate(rows,1):
  p=urlparse(url);rel=PurePosixPath(p.path)
  if p.scheme!="https" or p.hostname!="mygta6map.com" or not p.path.startswith("/assets/") or ".." in rel.parts:continue
  try:
   req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":"image/avif,image/webp,image/svg+xml,font/woff2,*/*;q=0.5"})
   with urllib.request.urlopen(req,timeout=25) as r:
    data=r.read(15_000_001);ctype=r.headers.get("Content-Type","")
    if r.status!=200 or len(data)>15_000_000:raise ValueError("HTTP/size")
   ext=rel.suffix.lower()
   if (ext==".webp" and (not data.startswith(b"RIFF") or data[8:12]!=b"WEBP")) or (ext==".svg" and b"<svg" not in data[:4096]) or (ext==".woff2" and not data.startswith(b"wOF2")):raise ValueError("signature mismatch")
   dest=out/rel.relative_to("/assets");dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
   rep.append({"url":url,"local":str(dest.relative_to(ROOT)),"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"content_type":ctype,"status":"ok"})
   print("OK",i,len(rows),dest.relative_to(ROOT),len(data),flush=True)
  except Exception as e:
   rep.append({"url":url,"status":"error","error":type(e).__name__+":"+str(e)[:120]});print("ERROR",url,rep[-1]["error"],flush=True)
  time.sleep(0.13)
 (ROOT/"media-fetch-report.json").write_text(json.dumps(rep,ensure_ascii=False,indent=2)+"\n")
 print("SUMMARY",json.dumps({"referenced":len(rows),"downloaded":sum(x["status"]=="ok" for x in rep),"errors":sum(x["status"]!="ok" for x in rep),"bytes":sum(x.get("bytes",0) for x in rep)}),flush=True)
if __name__=="__main__":main()
