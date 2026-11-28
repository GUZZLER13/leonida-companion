"""Start Leonida with Python only. Download data, never executable code."""
import argparse,json,os,tempfile,urllib.request,webbrowser,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/"preview"))
from catalog_refresh import URL,MAX_BYTES
from build_activity_catalog import build
from serve_private import make_handler,ThreadingHTTPServer,start_catalog_refresh
def bootstrap(target):
    if target.exists():return
    with urllib.request.urlopen(URL,timeout=20) as r:
        if r.geturl()!=URL:raise ValueError("Unexpected source redirect")
        raw=r.read(MAX_BYTES+1)
    if len(raw)>MAX_BYTES:raise ValueError("Source too large")
    rows=json.loads(raw)
    if not isinstance(rows,list) or not 0<len(rows)<=20000:raise ValueError("Invalid catalogue")
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        src=Path(temp)/"source.json";dst=Path(temp)/"candidate.json";src.write_bytes(raw)
        report=build(src,dst)
        if report["rejected"] or dst.stat().st_size>4_000_000:raise ValueError("Catalogue failed checks")
        os.replace(dst,target)
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--tiles",type=Path);p.add_argument("--port",type=int,default=18782)
    p.add_argument("--offline",action="store_true",help="Do not fetch community data")
    p.add_argument("--no-browser",action="store_true")
    a=p.parse_args();target=ROOT/"preview"/"activity-catalog.json"
    if not a.offline:
        try:bootstrap(target)
        except Exception as e:print("Catalogue unavailable:",e,flush=True)
    if not a.tiles:print("Discovery mode: coordinate grid, no game imagery.",flush=True)
    with ThreadingHTTPServer(("127.0.0.1",a.port),make_handler(ROOT/"preview",a.tiles)) as server:
        if not a.offline and target.exists():start_catalog_refresh(target)
        url=f"http://127.0.0.1:{server.server_port}/";print(url,flush=True)
        if not a.no_browser:webbrowser.open(url)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=="__main__":main()
