import unittest
from urllib.parse import urlparse, parse_qs
from xbox_sessions import Sessions, ORIGIN, SyncError, SESSION_TTL
from xbox_rules import TITLE

A="open-gta6:luxury-watch-006"
B="open-gta6:unique-weapon-002"
class Tests(unittest.TestCase):
    def setUp(self):
        self.now=1000
        self.claims=[]
        def claim(code):
            self.claims.append(code)
            return {"a":"key-a","b":"key-b"}[code]
        def factory(key):
            ident,tag,ids={"key-a":("111","Player A",["2","3","45"]),"key-b":("222","Player B",["2"])}[key]
            def get(path):
                if path=="/v2/account":
                    return {"profileUsers":[{"id":ident,"settings":[{"id":"Gamertag","value":tag}]}]}
                return {"achievements":[{"id":aid,"titleAssociations":[{"id":TITLE["title_id"]}],
                    "serviceConfigId":TITLE["scid"],"progressState":"Achieved"} for aid in ids],
                    "pagingInfo":{"continuationToken":None}}
            return get
        self.kw={"public_key":"test-public","claim":claim,"get_factory":factory,"clock":lambda:self.now}
        self.s=Sessions(**self.kw,provider_state_verified=True)
    def start(self):
        a=self.s.start(origin=ORIGIN,marker="1")
        self.assertIn("Secure; HttpOnly; SameSite=Lax",a["cookie"])
        sid=a["cookie"].split(";",1)[0].split("=",1)[1]
        state=parse_qs(urlparse(a["redirect"]).query)["state"][0]
        return sid,state
    def connect(self,code):
        sid,state=self.start()
        result=self.s.callback(sid,state=state,code=code)
        new=result["cookie"].split(";",1)[0].split("=",1)[1]
        self.assertNotEqual(sid,new)
        with self.assertRaisesRegex(SyncError,"invalid_oauth_state"):
            self.s.callback(sid,state=state,code=code)
        return new
    def sync(self,sid,manual=None):
        return self.s.sync(sid,origin=ORIGIN,marker="1",active_ids={A,B},manual=manual or {})
    def test_default_disabled(self):
        s=Sessions(**self.kw)
        with self.assertRaisesRegex(SyncError,"oauth_state_not_verified"):
            s.start(origin=ORIGIN,marker="1")
    def test_two_accounts_isolated(self):
        a,b=self.connect("a"),self.connect("b")
        self.assertEqual(self.s.status(a)["gamertag"],"Player A")
        self.assertEqual(self.s.status(b)["gamertag"],"Player B")
        first=self.sync(a,{A:{"value":False}})
        second=self.sync(b)
        self.assertEqual(first["unlocked_count"],3)
        self.assertEqual(first["proposed_objective_ids"],[B])
        self.assertEqual(first["suggested_minimum_chapter"],3)
        self.assertEqual(second["unlocked_count"],1)
        self.assertEqual(second["proposed_objective_ids"],[])
        self.assertNotIn("xuid",first)
        self.assertNotIn("key-a",str(first))
        self.assertFalse(first["applied"])
    def test_state_mismatch_and_replay(self):
        a,sa=self.start();b,sb=self.start()
        with self.assertRaisesRegex(SyncError,"invalid_oauth_state"):
            self.s.callback(a,state=sb,code="b")
        self.assertEqual(self.claims,[])
        self.s.callback(a,state=sa,code="a")
        with self.assertRaisesRegex(SyncError,"invalid_oauth_state"):
            self.s.callback(a,state=sa,code="a")
        self.assertEqual(self.claims,["a"])
    def test_expired_state(self):
        sid,state=self.start();self.now+=301
        with self.assertRaisesRegex(SyncError,"invalid_oauth_state"):
            self.s.callback(sid,state=state,code="a")
    def test_logout_expiry_and_rate_limit(self):
        a,b=self.connect("a"),self.connect("b")
        self.sync(a)
        with self.assertRaisesRegex(SyncError,"sync_cooldown"):
            self.sync(a)
        self.now+=300;self.sync(a)
        self.assertIn("Max-Age=0",self.s.logout(a,origin=ORIGIN,marker="1")["cookie"])
        with self.assertRaisesRegex(SyncError,"not_connected"):self.s.status(a)
        self.assertTrue(self.s.status(b)["connected"])
        self.now+=SESSION_TTL
        with self.assertRaisesRegex(SyncError,"not_connected"):self.s.status(b)
    def test_cross_origin(self):
        with self.assertRaisesRegex(SyncError,"cross_origin_request"):
            self.s.start(origin="https://other.example",marker="1")
        a=self.connect("a")
        with self.assertRaisesRegex(SyncError,"cross_origin_request"):
            self.s.sync(a,origin=ORIGIN,marker="",active_ids=set(),manual={})
        with self.assertRaisesRegex(SyncError,"cross_origin_request"):
            self.s.logout(a,origin="https://other.example",marker="1")
if __name__=="__main__":unittest.main()
