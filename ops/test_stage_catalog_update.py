import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from stage_catalog_update import stage_update
from build_activity_catalog import build

def rows(*ids):
    return [dict(id=i, name="Place "+i, kind="weapon", type="Unique Weapon", x=500, y=500, description="Example") for i in ids]
def raw(data):
    return json.dumps(data).encode()

class StageTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        source = self.root / "source.json"
        source.write_bytes(raw(rows("a", "b")))
        self.live = self.root / "current.json"
        build(source, self.live)
        self.original = self.live.read_bytes()
    def test_unchanged(self):
        out = self.root / "candidate"
        result = stage_update(self.live, out, lambda: raw(rows("a", "b")))
        self.assertEqual(result["status"], "unchanged")
        self.assertEqual(result["candidate_sha256"], hashlib.sha256(self.original).hexdigest())
        self.assertEqual(self.live.read_bytes(), self.original)
    def test_update(self):
        out = self.root / "candidate"
        updated = rows("a","b","c")
        result = stage_update(self.live, out, lambda: raw(updated))
        self.assertEqual((result["before"],result["after"],result["added"],result["removed"],result["changed"]),(2,3,1,0,0))
        self.assertEqual(result["changed_fields"],{})
        self.assertFalse(result["published"])
        self.assertEqual(self.live.read_bytes(),self.original)
        self.assertEqual((out/"activity-catalog.previous.json").read_bytes(),self.original)
    def test_local_metadata_preserved_and_edits_blocked(self):
        doc=json.loads(self.original)
        doc["points"][0]["description_fr"]="Description validée"
        doc["points"][0]["editorial"]={"rank":1}
        self.live.write_text(json.dumps(doc),encoding="utf-8")
        result=stage_update(self.live,self.root/"preserved",lambda:raw(rows("a","b","c")))
        after=json.loads((self.root/"preserved"/"activity-catalog.json").read_text())
        self.assertEqual(after["points"][:2],doc["points"])
        modified=rows("a","b","c")
        modified[0]["description"]="New description"
        with self.assertRaisesRegex(ValueError,"manual review"):
            stage_update(self.live,self.root/"conflict",lambda:raw(modified))
        self.assertFalse((self.root/"conflict").exists())
    def test_rejected_updates(self):
        for i, data in enumerate([[], rows("a"), rows("a","a","b"), [dict(rows("a")[0],x=800),rows("b")[0]], [dict(rows("a")[0],kind="vehicle"),rows("b")[0]]]):
            out=self.root/("bad"+str(i))
            with self.assertRaises(ValueError):
                stage_update(self.live,out,lambda:raw(data))
            self.assertFalse(out.exists())
            self.assertEqual(self.live.read_bytes(),self.original)
    def test_invalid_baseline(self):
        doc=json.loads(self.original)
        doc["points"].append(doc["points"][0])
        self.live.write_text(json.dumps(doc),encoding="utf-8")
        with self.assertRaises(ValueError):
            stage_update(self.live,self.root/"candidate",lambda:raw(rows("a","b")))
    def test_existing_output_not_modified(self):
        out=self.root/"existing"
        out.mkdir()
        marker=out/"marker"
        marker.write_text("keep")
        with self.assertRaises(FileExistsError):
            stage_update(self.live,out,lambda:raw(rows("a","b")))
        self.assertEqual(marker.read_text(),"keep")

if __name__=="__main__":
    unittest.main()
