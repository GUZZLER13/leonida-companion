import pathlib,json,urllib.request,urllib.parse,xml.etree.ElementTree as ET,hashlib,time,concurrent.futures,threading,os
ROOT=pathlib.Path(__file__).resolve().parents[1]/"vendor"/"mygta6map";BASE="https://mygta6map.com";UA="LEONIDA-Authorized-Mirror/1.0"
NS={"x":"http://www.sitemaps.org/schemas/sitemap/0.9"}
def get(url,accept,limit):
 req=urllib.request.Request(url,headers={"User-Agent":UA,"Accept":accept})
 with urllib.request.urlopen(req,timeout=30) as r:
  data=r.read(limit+1);final=urllib.parse.urlparse(r.geturl())
  if final.hostname!="mygta6map.com" or r.status!=200 or len(data)>limit:raise ValueError("redirect/http/size guard")
  return data,r.headers.get("Content-Type","")
def main():
 ROOT.mkdir(exist_ok=True,parents=True)
 robots,_=get(BASE+"/robots.txt","text/plain",100000);(ROOT/"robots.txt").write_bytes(robots)
 raw,_=get(BASE+"/sitemap.xml","application/xml",1000000);(ROOT/"sitemap.xml").write_bytes(raw)
 index=ET.fromstring(raw);sitemaps=[x.findtext("x:loc",namespaces=NS) for x in index.findall("x:sitemap",NS)]
 rows={}
 for sm in sitemaps:
  data,_=get(sm,"application/xml",8000000);name=sm.rsplit("/",1)[-1];(ROOT/name).write_bytes(data)
  tree=ET.fromstring(data)
  for node in tree.findall("x:url",NS):
   loc=node.findtext("x:loc",namespaces=NS)
   last=node.findtext("x:lastmod",namespaces=NS)
   p=urllib.parse.urlparse(loc or "")
   if p.scheme!="https" or p.hostname!="mygta6map.com" or not p.path.startswith("/") or ".." in p.path:continue
   if any(p.path.startswith(x) for x in ("/admin/","/en/thanks/","/fr/merci/","/en/report-received/","/fr/signalement-recu/","/de/danke/","/de/meldung-erhalten/","/es/gracias/","/es/aviso-recibido/","/it/grazie/","/it/segnalazione-ricevuta/","/pt/obrigado/","/pt/aviso-recebido/")):continue
   rows[loc]={"url":loc,"path":p.path,"lastmod":last,"sitemap":name}
 dest=ROOT/"pages";lock=threading.Lock();report=[];existing=set()
 for p in dest.rglob("*.html"):
  try:existing.add("/"+p.relative_to(dest).as_posix()[:-5])
  except:pass
 todo=[x for u,x in rows.items() if x["path"] not in existing]
 print("SITEMAP",json.dumps({"sitemaps":len(sitemaps),"total_unique_urls":len(rows),"already_mirrored":len(rows)-len(todo),"to_fetch":len(todo)},ensure_ascii=False),flush=True)
 def worker(row):
  try:
   data,ctype=get(row["url"],"text/html",6000000)
   rel=pathlib.PurePosixPath(row["path"].lstrip("/"));name=rel.as_posix()+".html";path=dest/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(data)
   return {**row,"file":name,"status":"ok","bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"content_type":ctype}
  except Exception as e:return {**row,"status":"error","error":type(e).__name__+":"+str(e)[:150]}
 done=0
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for result in pool.map(worker,todo):
   report.append(result);done+=1
   if done%25==0 or done==len(todo):
    print("PROGRESS",done,"/",len(todo),"ok",sum(x["status"]=="ok" for x in report),"errors",sum(x["status"]!="ok" for x in report),flush=True)
   time.sleep(0.05)
 reportpath=ROOT/"sitemap-pages-fetch-report.json"
 reportpath.write_text(json.dumps({"total_urls":len(rows),"already_mirrored":len(rows)-len(todo),"results":report},ensure_ascii=False,indent=2)+"\n")
 print("SUMMARY",json.dumps({"total_urls":len(rows),"already_mirrored":len(rows)-len(todo),"attempted":len(todo),"downloaded":sum(x["status"]=="ok" for x in report),"errors":sum(x["status"]!="ok" for x in report)},ensure_ascii=False),flush=True)
if __name__=="__main__":main()
