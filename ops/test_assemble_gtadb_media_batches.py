import hashlib,json,tempfile,unittest
from pathlib import Path
from assemble_gtadb_media_batches import assemble
class AssembleTests(unittest.TestCase):
    def test_incomplete_batch_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);stage=root/"stage";stage.mkdir();batch=root/"batch";batch.mkdir()
            (stage/"media-catalog.json").write_text(json.dumps({"version":1,"items":{}}))
            (batch/"report.json").write_text(json.dumps({"complete":False}))
            with self.assertRaisesRegex(ValueError,"incomplete"):
                assemble(stage,[batch],root/"out")
    def test_explicit_partial_recovery(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);stage=root/"stage";stage.mkdir();batch=root/"batch";batch.mkdir()
            (stage/"media-catalog.json").write_text(json.dumps({"version":1,"items":{}}))
            (batch/"media").mkdir()
            data=b"saved";name=hashlib.sha256(data).hexdigest()+".webp"
            (batch/"media"/name).write_bytes(data)
            entry={"image":name,"thumb":name,"license":"CC-BY-4.0"}
            (batch/"manifest.json").write_text(json.dumps({"version":1,"items":{"gtadb:L1":[entry]}}))
            report={"offset":500,"revision":"a"*40,"requested":100,"accepted":[{"id":"gtadb:L1"}],"excluded":[],"skipped":{}}
            (batch/"report.json").write_text(json.dumps(report))
            result=assemble(stage,[batch],root/"out",allow_partial=True)
            self.assertEqual(result["accepted"],1)
            self.assertEqual(result["requested"],1)
            self.assertEqual(result["partial_offsets"],[500])
            # A checkpoint mismatch is never silently accepted.
            report["accepted"]=[]
            (batch/"report.json").write_text(json.dumps(report))
            with self.assertRaisesRegex(ValueError,"report/manifest mismatch"):
                assemble(stage,[batch],root/"bad",allow_partial=True)
    def test_assemble_and_deduplicate(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);stage=root/"stage";stage.mkdir()
            (stage/"media-catalog.json").write_text(json.dumps({"version":1,"items":{}}))
            batches=[]
            for n,data in enumerate([b"same",b"same",b"distinct"]):
                batch=root/str(n);batch.mkdir();(batch/"media").mkdir()
                name=hashlib.sha256(data).hexdigest()+".webp";(batch/"media"/name).write_bytes(data)
                id="gtadb:L"+str(n+1)
                (batch/"manifest.json").write_text(json.dumps({"version":1,"items":{id:[{"image":name,"thumb":name,"license":"CC-BY-4.0"}]}}))
                (batch/"report.json").write_text(json.dumps({"complete":True,"offset":100*n,"revision":"a"*40,"requested":1,"accepted":[{"id":id}],"skipped":{}}))
                batches.append(batch)
            report=assemble(stage,batches,root/"out")
            self.assertEqual(report["accepted"],1)
            self.assertEqual(report["skipped"]["cross_batch_duplicate"],2)
            self.assertEqual(report["requested"],3)
if __name__=="__main__":unittest.main()
