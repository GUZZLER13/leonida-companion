import datetime as dt
import unittest
from xbox_rules import TITLE, MAPPINGS, preview
from xbox_sync import SyncError

WATCH="open-gta6:luxury-watch-006"
WEAPON="open-gta6:unique-weapon-002"
SAFE="open-gta6:safe-015"
OP="open-gta6:gang-operation-004"
def snap(ids):
    return {"source":"openxbl","xuid":"12345","title_id":TITLE["title_id"],"scid":TITLE["scid"],
            "complete":True,"observed_at":dt.datetime.now(dt.timezone.utc).isoformat(),
            "achievements":{aid:"Achieved" for aid in ids}}
def run(ids,manual=None,active=None):
    return preview(snap(ids),expected_xuid="12345",active_ids={WATCH,WEAPON,SAFE,OP} if active is None else active,
                   manual=manual or {})
class XboxRulesTests(unittest.TestCase):
    def test_chapter_minimum_not_active_save(self):
        r=run(["2","3"])
        self.assertEqual(r["historical_completed_chapter"],2)
        self.assertEqual(r["suggested_minimum_chapter"],3)
        self.assertTrue(r["requires_active_save_confirmation"])
        self.assertFalse(r["applied"])
    def test_bowling_only_unique_items(self):
        r=run(["45"])
        self.assertEqual(r["proposed_objective_ids"],[WATCH,WEAPON])
        self.assertEqual(r["historical_milestones"][0]["label"],"Kingpin Bowling")
        self.assertNotIn(SAFE,r["proposed_objective_ids"])
        self.assertNotIn(OP,r["proposed_objective_ids"])
    def test_aggregate_never_guesses_vehicle_ids(self):
        r=run(["34"])
        self.assertEqual(r["proposed_objective_ids"],[])
        self.assertEqual(r["historical_milestones"][0]["kind"],"aggregate")
    def test_manual_override(self):
        self.assertEqual(run(["45"],{WATCH:{"value":False},WEAPON:{"value":True}})["proposed_objective_ids"],[])
    def test_missing_catalog_id_fails_closed(self):
        with self.assertRaisesRegex(SyncError,"invalid_objective_mapping"):
            run(["45"],active={WATCH})
    def test_unreviewed_achievement_ignored(self):
        self.assertEqual(run(["999"])["proposed_objective_ids"],[])
        self.assertIsNone(run(["999"])["suggested_minimum_chapter"])
if __name__=="__main__":unittest.main()
