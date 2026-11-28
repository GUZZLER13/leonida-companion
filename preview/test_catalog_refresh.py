import json,tempfile,unittest
from pathlib import Path
from build_activity_catalog import build
from catalog_refresh import refresh
def row(id,x=500):
    return dict(id=id,name="Place "+id,kind="weapon",type="Unique Weapon",x=x,y=500,description="Example")
class TestRefresh(unittest.TestCase):
    def test_guarded_update(self):
        with tempfile.TemporaryDirectory() as folder:
            p=Path(folder);source=p/"source.json";target=p/"activity-catalog.json"
            def data(rows):return json.dumps(rows).encode()
            source.write_bytes(data([row("a"),row("b")]))
            build(source,target)
            old=target.read_bytes()
            self.assertEqual(refresh(target,lambda:source.read_bytes()),"unchanged")
            for bad in [[row("a")],[row("a",550),row("b")],[row("a"),row("b"),row("b")]]:
                with self.assertRaises(ValueError):refresh(target,lambda:data(bad))
                self.assertEqual(target.read_bytes(),old)
            self.assertEqual(refresh(target,lambda:data([row("a"),row("b"),row("c")])),"updated: 2 -> 3")
            self.assertEqual(target.with_name("activity-catalog.previous.json").read_bytes(),old)
if __name__=="__main__":unittest.main()
