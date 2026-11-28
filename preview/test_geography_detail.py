import json,tempfile,unittest
from pathlib import Path
from build_geography import add_detail

class DetailTests(unittest.TestCase):
    def test_layers_and_labels(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d); surface=p/"surface.json"; labels=p/"labels.json"
            feature={"properties":{"layer":"urban"},"geometry":{"type":"Polygon","coordinates":[[[1,1],[2,1],[2,2],[1,1]]]}}
            surface.write_text(json.dumps({"type":"FeatureCollection","features":[feature]}))
            labels.write_text(json.dumps([{"name":"Example","x":2,"y":2}]))
            atlas=add_detail({"sha256":{}},surface,labels)
            self.assertEqual(atlas["surface"]["urban"][0][:4],[1,1,2,2])
            self.assertEqual(atlas["labels"][0]["name"],"Example")
            self.assertEqual(set(atlas["sha256"]),{"surface","labels"})
            feature["properties"]["layer"]="unknown"
            surface.write_text(json.dumps({"type":"FeatureCollection","features":[feature]}))
            with self.assertRaises(ValueError):add_detail({"sha256":{}},surface)
            labels.write_text(json.dumps([{"name":"Bad","x":1200,"y":2}]))
            with self.assertRaises(ValueError):add_detail({"sha256":{}},labels_file=labels)
if __name__=="__main__":unittest.main()
