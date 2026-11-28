import hashlib,json,tempfile,unittest
from pathlib import Path
from build_media import package
from pwa_icons import png

class MediaTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.root=Path(self.tmp.name);(self.root/"media").mkdir()
        data=png(192);self.name=hashlib.sha256(data).hexdigest()+".png";(self.root/"media"/self.name).write_bytes(data)
        self.id="open-gta6:test";self.row={"thumb":self.name,"image":self.name,"reviewed":True,"license":"original","kind":"illustration","spoiler":False,"attribution":"Test fixture","caption":"Synthetic test only","source":"https://example.org/source","rights_evidence":"https://example.org/rights"}
    def build(self,rows,ids=None):
        manifest=self.root/"manifest.json";manifest.write_text(json.dumps({"version":1,"items":rows}))
        out=Path(tempfile.mkdtemp(dir=self.root));return package(out,{self.id} if ids is None else ids,manifest),out
    def test_valid(self):
        info,out=self.build({self.id:[self.row]})
        self.assertEqual(info,{"illustrated_records":1,"captures":0,"files":1})
        d=json.loads((out/"media-catalog.json").read_bytes())
        self.assertEqual(d["items"][self.id][0]["thumb"],"media/"+self.name)
        self.assertEqual((out/"media"/self.name).read_bytes(),(self.root/"media"/self.name).read_bytes())
    def test_empty(self):
        out=self.root/"empty";out.mkdir()
        self.assertEqual(package(out,set())["files"],0)
        self.assertEqual(json.loads((out/"media-catalog.json").read_bytes())["items"],{})
    def test_rejects_unreviewed_or_invalid(self):
        for key,val in [("reviewed",False),("license","unknown"),("rights_evidence","http://example.org"),("thumb","../secret.png"),("image","https://example.org/photo.jpg"),("spoiler",1),("kind","photo")]:
            with self.subTest(key=key):
                with self.assertRaises(ValueError):self.build({self.id:[dict(self.row,**{key:val})]})
        with self.assertRaises(ValueError):self.build({self.id:[self.row]},set())
        with self.assertRaises(ValueError):self.build({self.id:[self.row,self.row]})
    def test_hash_mismatch(self):
        (self.root/"media"/self.name).write_bytes(png(512))
        with self.assertRaises(ValueError):self.build({self.id:[self.row]})
if __name__=="__main__":unittest.main()
