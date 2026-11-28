import unittest
from build_activity_catalog import convert

class QualityTests(unittest.TestCase):
    def test_flight_is_activity_not_weapon(self):
        p,rejected=convert([dict(id="knife-1",name="Tower Knife Flight",kind="knife",type="Knife flight",x=500,y=500)])
        self.assertEqual(rejected,0)
        self.assertEqual(p[0]["id"],"open-gta6:knife-1")
        self.assertEqual(p[0]["kind"],"activities")
        self.assertFalse(p[0]["money"])
        self.assertFalse(p[0]["spoiler"])
    def test_weapon_pickup_still_weapon(self):
        p,rejected=convert([dict(id="weapon-1",name="Combat Knife",kind="weapon",type="Weapon pickup",x=500,y=500)])
        self.assertEqual(rejected,0)
        self.assertEqual(p[0]["kind"],"weapons")
        self.assertEqual(p[0]["id"],"open-gta6:weapon-1")
if __name__=="__main__":unittest.main()
