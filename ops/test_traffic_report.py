import datetime as dt
import json
import unittest
from zoneinfo import ZoneInfo
from traffic_report import report

class TrafficTests(unittest.TestCase):
    def test_filter_and_windows(self):
        zone=ZoneInfo("UTC")
        today=dt.date(2026,11,28)
        def line(day, **overrides):
            event={"ts":dt.datetime.combine(day,dt.time(12),zone).timestamp(),"status":200,
                   "request":{"method":"GET","uri":"/","headers":{"User-Agent":["Mozilla/5.0"],"Sec-Fetch-Dest":["document"]},"remote_ip":"192.0.2.1"}}
            event.update(overrides)
            return json.dumps(event)
        def request(uri="/",ua="Mozilla/5.0",method="GET",dest="document",**headers):
            return {"uri":uri,"method":method,"headers":{"User-Agent":[ua],"Sec-Fetch-Dest":[dest],**headers}}
        rows=[line(today),line(today,status=304,request=request(ua="Mozilla/5.0 iPhone")),line(today-dt.timedelta(days=6)),
              line(today-dt.timedelta(days=29)),line(today-dt.timedelta(days=30)),
              line(today,request=request("/sw.js")),line(today,request=request(ua="Googlebot")),
              line(today,request=request(method="HEAD")),line(today,request=request(dest="script")),
              line(today,request=request(**{"Sec-Purpose":["prefetch"]})),line(today,status=404),
              line(today+dt.timedelta(days=1)), "not json"]
        r=report(rows,zone,today)
        self.assertEqual((r["today"],r["last_7_days"],r["last_30_days"],r["total_in_input"]),(2,3,4,5))
        self.assertEqual(r["daily"][today.isoformat()]["mobile_or_tablet"],1)
        self.assertEqual(r["malformed_lines"],1)
        self.assertNotIn("192.0.2.1",json.dumps(r))
        self.assertNotIn("Mozilla",json.dumps(r))
    def test_empty_and_malformed(self):
        r=report(["null","{}","[]","bad"],ZoneInfo("UTC"),dt.date(2026,11,28))
        self.assertEqual(r["total_in_input"],0)
        self.assertEqual(r["malformed_lines"],1)
    def test_redacted_log(self):
        zone=ZoneInfo("UTC")
        today=dt.date(2026,11,28)
        stamp=dt.datetime.combine(today,dt.time(12),zone).timestamp()
        rows=[json.dumps({"ts":stamp,"status":200}),json.dumps({"ts":stamp,"status":304}),json.dumps({"ts":stamp,"status":404}),json.dumps({"ts":stamp,"status":200,"request":{"remote_ip":"192.0.2.1"}})]
        r=report(rows,zone,today,sanitized=True)
        self.assertEqual(r["today"],2)
        self.assertEqual(r["daily"][today.isoformat()]["unspecified"],2)
        self.assertNotIn("192.0.2.1",json.dumps(r))
if __name__=="__main__":unittest.main()
