import pathlib,re,json,collections,html
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse
ROOT=pathlib.Path(__file__).resolve().parents[1]/"vendor"/"mygta6map"
BASE="https://mygta6map.com"
class Media(HTMLParser):
 def __init__(self):super().__init__();self.urls=set()
 def handle_starttag(self,t,a):
  a=dict(a)
  for k in ("src","data-src","data-original","poster","href"):
   v=a.get(k)
   if v and (k!="href" or t in ("link","video","source")):self.add(v)
  for k in ("srcset","data-srcset"):
   if a.get(k):
    for x in a[k].split(","):self.add(x.strip().split()[0])
  if a.get("style"):self.css(a["style"])
 def handle_data(self,d):self.css(d)
 def css(self,s):
  for m in re.findall(r'url\((?:["\']?)(.*?)(?:["\']?)\)',s,re.I):self.add(m)
 def add(self,v):
  v=html.unescape(v.strip().strip('"\''))
  if not v or v.startswith(("data:","blob:","javascript:","#")):return
  u=urljoin(BASE,v)
  p=urlparse(u)
  if p.scheme in ("http","https"):self.urls.add(u)
allurls=set();refs=collections.Counter();pages=0
for f in (ROOT/"pages").rglob("*.html"):
 p=Media()
 try:p.feed(f.read_text(errors="replace"))
 except:continue
 pages+=1
 for u in p.urls:allurls.add(u);refs[urlparse(u).hostname]+=1
print("pages",pages,"unique refs",len(allurls),"hosts",dict(refs))
ext=collections.Counter(pathlib.Path(urlparse(u).path).suffix.lower() for u in allurls)
print("extensions",dict(ext))
manifest={"base":BASE,"count":len(allurls),"by_host":dict(refs),"urls":sorted(allurls)}
(ROOT/"media-urls.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
print("manifest",ROOT/"media-urls.json")
for host,n in refs.most_common():
 ex=[u for u in allurls if urlparse(u).hostname==host]
 print("\nHOST",host,n)
 for u in ex[:12]:print(u[:260])
