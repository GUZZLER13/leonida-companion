"""Serve the private map preview and pre-existing GTADB tile packs on loopback.
No remote network, uploads, console access or directory listings."""
import argparse,json,re,hashlib
from pwa_icons import png
from catalog_refresh import start as start_catalog_refresh
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

def make_handler(root,tiles):
    root=Path(root).resolve(strict=True);tiles=Path(tiles).resolve(strict=True) if tiles else None
    source=json.loads((tiles/"manifest.json").read_text(encoding="utf-8-sig")) if tiles else {"version":2,"packs":[],"tiles":{},"style":"demo","source":"No game imagery"}
    if source.get("version")!=2:raise ValueError("unsupported manifest")
    packs=source["packs"]
    files={}
    for i,name in enumerate(packs):
        if not isinstance(name,str) or not re.fullmatch(r"level-[0-6]-[0-9]+\.bin",name):continue
        p=tiles/name
        if p.is_file() and p.resolve().parent==tiles:files[i]=(p,p.stat().st_size)
    entries={}
    for k,v in source["tiles"].items():
        m=re.fullmatch(r"([0-6])/\1,(\d+),(\d+)\.jpg",k)
        if not m or not isinstance(v,list) or len(v)!=3 or any(type(x) is not int for x in v):continue
        i,o,n=v
        if i in files and 0<=o and 0<n<=200000 and o+n<=files[i][1] and max(int(m[2]),int(m[3]))<4*2**int(m[1]):entries[k]=v
    if tiles and not entries:raise ValueError("no valid local tiles")
    levels=sorted({int(k.split("/")[0]) for k in entries})
    manifest=json.dumps({**source,"tiles":entries,"minLevel":levels[0] if levels else 0},separators=(",",":")).encode()
    by_name={p.name:(p,n) for p,n in files.values()}
    static={"/":("index.html","text/html; charset=utf-8"),"/index.html":("index.html","text/html; charset=utf-8"),"/manual-map-model.js":("manual-map-model.js","text/javascript; charset=utf-8"),"/manual-map-app.js":("manual-map-app.js","text/javascript; charset=utf-8"),"/nearby-model.js":("nearby-model.js","text/javascript; charset=utf-8"),"/money-journal.js":("money-journal.js","text/javascript; charset=utf-8"),"/circuit-model.js":("circuit-model.js","text/javascript; charset=utf-8"),"/pwa.js":("pwa.js","text/javascript; charset=utf-8"),"/manifest.webmanifest":("manifest.webmanifest","application/manifest+json")}
    static["/personal-store.js"]=("personal-store.js","text/javascript; charset=utf-8")
    static["/vector-map.js"]=("vector-map.js","text/javascript; charset=utf-8")
    icons={f"/icon-{n}.png":png(n) for n in (192,512)}
    def worker():
        raw=(root/"sw.js").read_bytes()
        digest=hashlib.sha256(raw)
        for name in sorted({v[0] for v in static.values()}):digest.update(name.encode()+b"\0"+(root/name).read_bytes())
        for name,data in sorted(icons.items()):digest.update(name.encode()+data)
        return raw.replace(b"__LEONIDA_BUILD__",digest.hexdigest()[:24].encode())
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def do_GET(self):
            if self.headers.get("Host") not in (f"127.0.0.1:{self.server.server_port}",f"localhost:{self.server.server_port}"):
                self.send_error(403);return
            p=urlsplit(self.path).path
            if p in ("/landmark-catalog.json","/activity-catalog.json","/geography.json","/media-catalog.json"):
                f=root/p[1:]
                if not f.is_file() or f.stat().st_size>(8_000_000 if p=="/geography.json" else 5_000_000):self.send_error(404);return
                self.reply(f.read_bytes(),"application/json");return
            if re.fullmatch(r"/media/[a-f0-9]{64}\.(png|jpg|webp)",p):
                f=root/p[1:]
                if f.is_symlink() or f.resolve().parent!=(root/"media").resolve() or not f.is_file() or not 0<f.stat().st_size<=2_000_000:self.send_error(404);return
                self.reply(f.read_bytes(),{"png":"image/png","jpg":"image/jpeg","webp":"image/webp"}[f.suffix[1:]]);return
            if p=="/sw.js":
                self.reply(worker(),"text/javascript; charset=utf-8");return
            if p in icons:
                self.reply(icons[p],"image/png");return
            if p in static:
                name,mime=static[p];self.reply((root/name).read_bytes(),mime);return
            if p=="/game-tiles/manifest.json":
                self.reply(manifest,"application/json");return
            name=p.removeprefix("/game-tiles/")
            if p.startswith("/game-tiles/") and name in by_name:
                path,size=by_name[name]
                m=re.fullmatch(r"bytes=(\d+)-(\d+)",self.headers.get("Range",""))
                if not m:self.send_error(416);return
                a,b=map(int,m.groups())
                if not 0<=a<=b<size or b-a+1>200000:self.send_error(416);return
                with path.open("rb") as f:
                    f.seek(a);payload=f.read(b-a+1)
                self.reply(payload,"application/octet-stream",206,f"bytes {a}-{b}/{size}");return
            self.send_error(404)
        def reply(self,payload,mime,status=200,content_range=None):
            self.send_response(status)
            self.send_header("Content-Type",mime)
            self.send_header("Content-Length",str(len(payload)))
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'")
            if content_range:self.send_header("Content-Range",content_range);self.send_header("Accept-Ranges","bytes")
            self.end_headers();self.wfile.write(payload)
    return Handler

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--tiles",type=Path);p.add_argument("--port",type=int,default=18782);p.add_argument("--auto-catalog",action="store_true",help="Refresh licensed community data every six hours");args=p.parse_args()
    handler=make_handler(Path(__file__).parent,args.tiles)
    with ThreadingHTTPServer(("127.0.0.1",args.port),handler) as server:
        if args.auto_catalog:start_catalog_refresh(Path(__file__).parent/"activity-catalog.json")
        print(f"Leonida preview: http://127.0.0.1:{server.server_port}/",flush=True);server.serve_forever()
if __name__=="__main__":main()
