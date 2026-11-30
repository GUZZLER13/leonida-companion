import pathlib,json,hashlib,collections
ROOT=pathlib.Path(__file__).resolve().parents[1]/"vendor"/"mygta6map"
def main():
 rows=[];total=0
 for p in sorted(x for x in ROOT.rglob("*") if x.is_file() and x.name!="mirror-inventory.json"):
  b=p.read_bytes();total+=len(b);rows.append({"path":p.relative_to(ROOT).as_posix(),"bytes":len(b),"sha256":hashlib.sha256(b).hexdigest()})
 summary={"provider":"MyGTA6Map","retrieved":"2026-11-30","source_index_updated":json.loads((ROOT/"map/index.json").read_text())["updated"],"files":len(rows),"bytes":total,"records":1763,"pages":1780,"first_party_assets":301,"third_party_image_urls_referenced_but_not_mirrored":118,"entries":rows}
 out=ROOT/"mirror-inventory.json";out.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({k:v for k,v in summary.items() if k!="entries"},ensure_ascii=False))
if __name__=="__main__":main()
