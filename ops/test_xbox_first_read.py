import unittest
from xbox_first_read import discover, resolve, PRODUCT
from xbox_sync import SyncError
from test_xbox_sync import ACCOUNT, PATH, TITLE, SCID, page, get_fixture

def fixture():
    payload=page([("a","Achieved"),("b","NotStarted")])
    for row in payload["content"]["achievements"]:
        row["titleAssociations"][0]["name"]="Grand Theft Auto VI"
    return {"/v2/account":ACCOUNT,"/v2/marketplace/titleid/"+PRODUCT:{"code":200,"content":{"titleId":TITLE}},PATH:payload}

class FirstReadTests(unittest.TestCase):
    def test_diagnostic_minimizes_data(self):
        r=discover(get_fixture(fixture()))
        self.assertEqual(r["achievement_count"],2)
        self.assertEqual(r["unlocked_count"],1)
        self.assertEqual(r["objectives_applied"],0)
        self.assertFalse(r["production_enabled"])
        self.assertNotIn("xuid",r)
        self.assertNotIn("achievements",r)
    def test_unlocked_only(self):
        f=fixture()
        rows=f[PATH]["content"]["achievements"]
        rows[0].update(name="Chapter done",description="Completed a chapter")
        rows[1].update(name="secret spoiler",description="unearned")
        r=discover(get_fixture(f),include_unlocked=True)
        self.assertEqual(r["unlocked_achievements"],[{"id":"a","name":"Chapter done","description":"Completed a chapter"}])
        self.assertNotIn("secret spoiler",str(r))
        self.assertNotIn("xuid",r)
    def test_pinned_identity_rejects_other_title(self):
        with self.assertRaisesRegex(SyncError,"pilot_identity_changed"):
            discover(get_fixture(fixture()),pin_identity=True)
    def test_wrong_game(self):
        f=fixture()
        f[PATH]["content"]["achievements"][0]["titleAssociations"][0]["name"]="Grand Theft Auto V"
        with self.assertRaisesRegex(SyncError,"game_name_unverified"):
            discover(get_fixture(f))
    def test_revoked(self):
        f=fixture()
        f[PATH]["content"]["achievements"][0]["isRevoked"]=True
        with self.assertRaisesRegex(SyncError,"revoked_achievement"):
            discover(get_fixture(f))
    def test_unknown_resolver(self):
        for raw in ({"code":404},{"code":200,"content":{}},{"code":200,"content":{"titleId":False}}):
            with self.assertRaises(SyncError):
                resolve(raw)
if __name__=="__main__":unittest.main()
