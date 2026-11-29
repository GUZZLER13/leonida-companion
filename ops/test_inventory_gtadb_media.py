import unittest
from inventory_gtadb_media import inventory


class InventoryTest(unittest.TestCase):
    def test_only_exact_matches_and_no_automatic_approval(self):
        points = [
            {"id": "gtadb:L1", "name": "Place", "kind": "services"},
            {"id": "gtadb:L2", "name": "Different", "kind": "services"},
            {"id": "gtadb:L3", "name": "Beach", "kind": "geography"},
            {"id": "gtadb:L4", "name": "Unknown", "kind": "explore"},
            {"id": "open-gta6:1", "name": "Place", "kind": "services"},
        ]
        landmarks = {"L1": ["Place, District"], "L2": ["Other, District"], "L3": ["Beach"]}
        result = inventory(points, landmarks, {"L1,ig.jpg", "L2,ig.jpg", "L3,rl.jpg"}, "a"*40)
        self.assertEqual(result["candidates"], 1)
        self.assertEqual(result["rows"][0]["id"], "gtadb:L1")
        self.assertFalse(result["rows"][0]["reviewed"])
        self.assertEqual(result["excluded"], {"name_mismatch": 1, "missing_in_game_photo": 1, "missing_id": 1, "other_source": 1})
        self.assertIn("a"*40, result["rows"][0]["source"])


if __name__ == "__main__":
    unittest.main()
