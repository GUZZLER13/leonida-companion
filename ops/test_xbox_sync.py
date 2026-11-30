import datetime as dt
import unittest
import io
import urllib.error
from unittest.mock import patch
from xbox_sync import collect, proposals, SyncError, transport, USER_AGENT

XUID="123456789"
TITLE="12345"
SCID="01234567-0123-0123-0123-012345678901"
CONFIG={"title_id":TITLE,"scid":SCID,"reviewed":True}
ACCOUNT={"content":{"profileUsers":[{"id":XUID,"settings":[{"id":"RealName","value":"unused"}]}]},"code":200}
PATH="/v2/achievements/title/"+TITLE
def page(ids, token=None, title=TITLE):
    return {"content":{"achievements":[{"id":aid,"serviceConfigId":SCID,"titleAssociations":[{"id":int(title)}],
            "progressState":state,"name":"spoiler"} for aid,state in ids],"pagingInfo":{"continuationToken":token}},"code":200}
def get_fixture(replies):
    return lambda path: replies[path]
def run(replies, **kw):
    return collect(get_fixture({"/v2/account":ACCOUNT,**replies}),expected_xuid=XUID,
                   reviewed_title=kw.get("title",CONFIG),consent=kw.get("consent",True))
class Tests(unittest.TestCase):
    def test_http_error_reports_stage_without_secrets(self):
        with patch("xbox_sync.urllib.request.build_opener") as build:
            opener = build.return_value
            opener.open.side_effect = urllib.error.HTTPError(
                "https://api.xbl.io/v2/account", 403, "Forbidden", {}, io.BytesIO(b"error code: 1010"))
            with self.assertRaisesRegex(SyncError,"account: HTTP 403 cloudflare_client_1010"):
                transport("test-key")("/v2/account")
            request = opener.open.call_args.args[0]
            self.assertEqual(request.get_header("User-agent"), USER_AGENT)
            opener.open.side_effect = urllib.error.HTTPError(
                "https://api.xbl.io/v2/marketplace/titleid/9NL3WWNZLZZN", 401, "Unauthorized", {}, io.BytesIO(b"test-key"))
            with self.assertRaisesRegex(SyncError,"marketplace: HTTP 401 authorization_required"):
                transport("test-key")("/v2/marketplace/titleid/9NL3WWNZLZZN")
    def test_pagination_and_minimization(self):
        snap=run({PATH:page([("a","Achieved")],"next"),PATH+"?continuationToken=next":page([("b","InProgress")])})
        self.assertEqual(snap["achievements"],{"a":"Achieved","b":"InProgress"})
        self.assertNotIn("spoiler",str(snap));self.assertNotIn("RealName",str(snap))
    def test_no_consent_or_title(self):
        for kw in ({"consent":False},{"title":{}}):
            with self.assertRaises(SyncError):run({},**kw)
    def test_wrong_account(self):
        with self.assertRaisesRegex(SyncError,"wrong_account"):
            run({"/v2/account":{"profileUsers":[{"id":"999"}]}})
    def test_wrong_title(self):
        with self.assertRaisesRegex(SyncError,"wrong_title"):
            run({PATH:page([("a","Achieved")],title="2")})
    def test_pagination_loop(self):
        with self.assertRaisesRegex(SyncError,"pagination_loop"):
            run({PATH:page([("a","Achieved")],"next"),PATH+"?continuationToken=next":page([("b","Achieved")],"next")})
    def test_missing_paging_and_empty(self):
        for payload in ({"achievements":[]},page([])):
            with self.assertRaises(SyncError):run({PATH:payload})
    def test_duplicate(self):
        with self.assertRaisesRegex(SyncError,"duplicate_achievement"):
            run({PATH:page([("a","Achieved"),("a","Achieved")])})
    def test_proposals_preserve_manual(self):
        snap=run({PATH:page([("a","Achieved"),("b","Achieved"),("c","InProgress")])})
        base={"title_id":TITLE,"scid":SCID,"reviewed":True,"source":"synthetic test fixture"}
        mapping={"a":{**base,"kind":"chapter","completed_chapter":2},
                 "b":{**base,"kind":"exact_objectives","ids":["p1","p2","p3"]},
                 "c":{**base,"kind":"exact_objectives","ids":["p4"]}}
        p=proposals(snap,expected_xuid=XUID,reviewed_title=CONFIG,mappings=mapping,
                    active_ids={"p1","p2","p3","p4"},manual={"p1":{"value":False},"p2":{"value":True}})
        self.assertEqual(p["proposed_objective_ids"],["p3"])
        self.assertEqual(p["historical_completed_chapter"],2)
        self.assertFalse(p["applied"])
    def test_empty_mapping(self):
        snap=run({PATH:page([("a","Achieved")])})
        p=proposals(snap,expected_xuid=XUID,reviewed_title=CONFIG,mappings={},active_ids=set(),manual={})
        self.assertEqual(p["proposed_objective_ids"],[])
        self.assertIsNone(p["historical_completed_chapter"])
    def test_stale_or_unreviewed(self):
        snap=run({PATH:page([("a","Achieved")])})
        with self.assertRaisesRegex(SyncError,"stale_snapshot"):
            proposals(snap,expected_xuid=XUID,reviewed_title=CONFIG,mappings={},active_ids=set(),manual={},
                      now=dt.datetime.now(dt.timezone.utc)+dt.timedelta(days=2))
        with self.assertRaisesRegex(SyncError,"unreviewed_mapping"):
            proposals(snap,expected_xuid=XUID,reviewed_title=CONFIG,mappings={"a":{}},active_ids=set(),manual={})
if __name__=="__main__":unittest.main()
