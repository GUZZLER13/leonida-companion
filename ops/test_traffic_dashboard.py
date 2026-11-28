import datetime as dt
import json
import os
import tempfile
import unittest
from pathlib import Path
from zoneinfo import ZoneInfo
from traffic_dashboard import render_dashboard, write_private

class DashboardTests(unittest.TestCase):
    def test_empty_is_not_claimed_as_zero_visitors(self):
        page = render_dashboard([], ZoneInfo("UTC"), dt.date(2026, 11, 28))
        self.assertIn("pas des visiteurs uniques", page)
        self.assertIn("ne prouve pas une absence", page)
        self.assertEqual(page.count('<tr><th scope="row">'), 30)
    def test_only_redacted_aggregate_is_rendered(self):
        zone = ZoneInfo("UTC")
        today = dt.date(2026,11,28)
        stamp = dt.datetime.combine(today, dt.time(12), zone).timestamp()
        rows = [json.dumps({"ts":stamp,"status":200})] * 3
        rows.append(json.dumps({"ts":stamp,"status":200,"request":{"remote_ip":"192.0.2.123","uri":"<script>private</script>"}}))
        page = render_dashboard(rows,zone,today)
        self.assertEqual(page.count("<strong>3</strong>"),4)
        self.assertIn('width:100.0%',page)
        self.assertNotIn("192.0.2.123",page)
        self.assertNotIn("<script>",page)
        self.assertIn("default-src 'none'",page)
    def test_private_exclusive_output(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root)/"report.html"
            write_private(path,"test")
            self.assertEqual(path.read_text(),"test")
            if os.name=="posix":
                self.assertEqual(path.stat().st_mode & 0o777,0o600)
            with self.assertRaises(FileExistsError):
                write_private(path,"new")
            self.assertEqual(path.read_text(),"test")

if __name__ == "__main__":
    unittest.main()
