import unittest
from inventory_open_gta_media import inventory


class InventoryTest(unittest.TestCase):
    def test_exact_matches_only(self):
        def p(key, name="Place", x=1, spoiler=False):
            return {"id": "open-gta6:"+key, "name": name, "kind": "services",
                    "x": x, "y": 2, "spoiler": spoiler}
        points = [p("1", spoiler=True), p("2", x=9), p("3", name="Other"), p("4"), p("5")]
        upstream = [
            {"id": str(i), "name": "Place", "x": 1, "y": 2,
             "screenshot": "screenshots/"+str(i)+".webp" if i != 4 else "../outside.webp"}
            for i in range(1, 5)
        ]
        result = inventory(points, upstream, {"screenshots/1.webp", "screenshots/2.webp", "screenshots/3.webp", "../outside.webp"}, "b"*40)
        self.assertEqual(result["candidates"], 1)
        row = result["rows"][0]
        self.assertEqual(row["id"], "open-gta6:1")
        self.assertTrue(row["spoiler"])
        self.assertFalse(row["reviewed"])
        self.assertEqual(result["excluded"], {"coordinate_mismatch": 1, "name_mismatch": 1, "missing_screenshot": 1, "missing_id": 1})


if __name__ == "__main__":
    unittest.main()
