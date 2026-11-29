import unittest
from reconcile_landmarks import reconcile

def row(name,xy,tags=None):
    return [name,xy,[], "",[],[],tags or [],"",[]]

class ReconcileTests(unittest.TestCase):
    def test_update_add_and_withdraw_without_losing_ids(self):
        old={"coordinate_system":"gtadb-1024","points":[
            {"id":"gtadb:L1","name":"Old","area":"","x":512,"y":512,"kind":"explore","description_fr":"Texte validé","confidence":"community","editorial":{"rank":4}},
            {"id":"gtadb:L2","name":"Withdrawn","area":"","x":512,"y":512,"kind":"geography","confidence":"community"}]}
        result,report=reconcile(old,{"L1":row("New",[32,0],["hotel"]),"L3":row("Added",[0,0]),"L2":row("?",[0,0])},"a"*40,"b"*64)
        self.assertEqual(report["added"],["gtadb:L3"])
        self.assertEqual(report["withdrawn"],["gtadb:L2"])
        self.assertEqual(len(report["changes"]),1)
        self.assertEqual(result["points"][:2],old["points"])
        self.assertTrue(report["review_required"])
        self.assertEqual(report["changes"][0]["fields"]["kind"]["proposed"],"lodging")
        self.assertEqual(report["changes"][0]["fields"]["kind"]["before"],"explore")
        self.assertEqual(result["points"][-1]["kind"],"geography")
        self.assertFalse(report["published"])
        self.assertEqual({p["id"] for p in result["points"]},{"gtadb:L1","gtadb:L2","gtadb:L3"})
    def test_safe_addition_only(self):
        old={"coordinate_system":"gtadb-1024","points":[{"id":"gtadb:L1","name":"Place","area":"","x":512,"y":512,"kind":"geography","source":"GTADB","confidence":"community","description_fr":"Conservée"}]}
        result,report=reconcile(old,{"L1":row("Place",[0,0]),"L3":row("Hotel",[32,32],["hotel"])},"a"*40,"b"*64)
        self.assertEqual(report["status"],"candidate_ready")
        self.assertEqual(result["points"][0],old["points"][0])
        self.assertEqual(result["points"][1]["kind"],"lodging")
    def test_large_loss_refused(self):
        with self.assertRaises(ValueError):
            reconcile({"coordinate_system":"gtadb-1024","points":[{"id":"gtadb:L1"}]},{},"a"*40,"b"*64)

if __name__=="__main__":
    unittest.main()
