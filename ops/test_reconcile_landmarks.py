import unittest
from reconcile_landmarks import reconcile

def row(name,xy):
    return [name,xy,[], "",[],[],[],"",[]]

class ReconcileTests(unittest.TestCase):
    def test_update_add_and_withdraw_without_losing_ids(self):
        old={"coordinate_system":"gtadb-1024","points":[
            {"id":"gtadb:L1","name":"Old","area":"","x":512,"y":512,"kind":"geography"},
            {"id":"gtadb:L2","name":"Withdrawn","area":"","x":512,"y":512,"kind":"geography"}]}
        result,report=reconcile(old,{"L1":row("New",[32,0]),"L3":row("Added",[0,0]),"L2":row("?",[0,0])},"a"*40,"b"*64)
        self.assertEqual(report["added"],["gtadb:L3"])
        self.assertEqual(report["withdrawn"],["gtadb:L2"])
        self.assertEqual(len(report["changes"]),1)
        self.assertEqual(result["points"][-1]["confidence"],"withdrawn")
        self.assertEqual({p["id"] for p in result["points"]},{"gtadb:L1","gtadb:L2","gtadb:L3"})
    def test_large_loss_refused(self):
        with self.assertRaises(ValueError):
            reconcile({"coordinate_system":"gtadb-1024","points":[{"id":"gtadb:L1"}]},{},"a"*40,"b"*64)

if __name__=="__main__":
    unittest.main()
