from pathlib import Path
import re, json, html
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]/"vendor"/"mygta6map"
BASE="https://mygta6map.com"
class P(HTMLParser):
 def __init__(self):super().__init__();self.urls=set()
 def add(self,v):
  v=html.unescape((v or "").strip().strip('"\''))
  if not v or v.startswith(("data:","blob:","javascript:","#")):return
  u=urljoin(BASE,v);p=urlparse(u)
  if p.scheme in ("http","https"):self.urls.add(u)
 def handle_starttag(self,t,a):
  a=dict(a)
  if t=="img":
   for k in ("src","data-src","data-original"):self.add(a.get(k))
   for k in ("srcset","data-srcset"):
    for q in a.get(k,"").split(","):
     if q.strip():self.add(q.strip().split()[0])
  if t=="source":
   for q in a.get("srcset","").split(","):
    if q.strip():self.add(q.strip().split()[0])
  if t=="video":self.add(a.get("poster"))
 def handle_data(self,d):
  for m in re.findall(r'url\((?:["\']?)(.*?)(?:["\']?)\)',d,re.I):self.add(m)
def main():
 all=set()
 for f in (ROOT/"pages").rglob("*.html"):
  p=P()
  try:p.feed(f.read_text(errors="replace"))
  except:continue
  all.update(p.urls)
 local=sorted(u for u in all if urlparse(u).hostname=="mygta6map.com")
 ext=Counter(Path(urlparse(u).path).suffix.lower() for u in local)
 print("unique image refs",len(all),"first party",len(local),"extensions",dict(ext))
 for u in local[:20]:print(u)
 (ROOT/"media-images.json").write_text(json.dumps({"count":len(local),"urls":local},ensure_ascii=False,indent=2)+"\n")
if __name__=="__main__":main()
