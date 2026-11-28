"""Report aggregate document requests from a dedicated Caddy JSON access log.

Read-only: raw records are never exported or stored by this program.
Not a unique visitor counter. Cached/offline PWA opens are not observable.
"""
import argparse
import collections
import datetime as dt
import json
import re
import sys
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

BOT = re.compile(r"bot|crawler|spider|slurp|headless|uptime|monitor|curl/|wget/|python-requests|httpx/|lighthouse|preview", re.I)

def header(request, name):
    headers = request.get("headers", {})
    if not isinstance(headers, dict):
        return ""
    for key, value in headers.items():
        if key.lower() == name.lower():
            return " ".join(v for v in value if isinstance(v, str)) if isinstance(value, list) else value if isinstance(value, str) else ""
    return ""

def classify(event, zone, sanitized=False):
    if not isinstance(event, dict):
        return None
    if sanitized:
        # Dedicated Caddy log: request matching occurred before redaction.
        if "request" in event or event.get("status") not in (200, 304):
            return None
        stamp = event.get("ts")
        if type(stamp) not in (int, float):
            return None
        return dt.datetime.fromtimestamp(stamp, zone).date().isoformat(), "unspecified"
    request = event.get("request")
    if not isinstance(request, dict) or request.get("method") != "GET":
        return None
    if event.get("status") not in (200, 304):
        return None
    uri = request.get("uri")
    if not isinstance(uri, str) or len(uri) > 4096 or urlsplit(uri).path not in ("/", "/index.html"):
        return None
    purpose = " ".join(header(request, h) for h in ("Purpose", "Sec-Purpose", "X-Purpose"))
    if "prefetch" in purpose.lower() or "prerender" in purpose.lower():
        return None
    agent = header(request, "User-Agent")
    if not agent or BOT.search(agent):
        return None
    dest = header(request, "Sec-Fetch-Dest")
    if dest and dest != "document":
        return None
    if not dest and "text/html" not in header(request, "Accept").lower():
        return None
    stamp = event.get("ts")
    if type(stamp) not in (int, float):
        return None
    day = dt.datetime.fromtimestamp(stamp, zone).date().isoformat()
    device = "mobile_or_tablet" if re.search(r"mobile|android|iphone|ipad|tablet", agent, re.I) else "other"
    return day, device

def report(lines, zone, today=None, sanitized=False):
    today = today or dt.datetime.now(zone).date()
    days = collections.defaultdict(collections.Counter)
    malformed = 0
    for line in lines:
        if len(line) > 131072:
            malformed += 1
            continue
        try:
            row = classify(json.loads(line), zone, sanitized)
            if row:
                day, device = row
                if day <= today.isoformat():
                    days[day][device] += 1
        except (ValueError, TypeError, OverflowError, OSError):
            malformed += 1
    def total_since(start):
        return sum(sum(c.values()) for d,c in days.items() if start.isoformat() <= d <= today.isoformat())
    return {
        "metric": "eligible_document_requests_not_unique_visitors",
        "timezone": str(zone),
        "today": total_since(today),
        "last_7_days": total_since(today - dt.timedelta(days=6)),
        "last_30_days": total_since(today - dt.timedelta(days=29)),
        "total_in_input": sum(sum(c.values()) for c in days.values()),
        "daily": {day: {"visits": sum(counts.values()), **dict(counts)} for day, counts in sorted(days.items())},
        "malformed_lines": malformed,
        "limitations": ["Heuristic bot filtering; not all bots can be recognized.", "Reloads count again; cached and offline opens are not counted.", "Only the supplied log interval is represented."],
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--timezone", default="UTC")
    parser.add_argument("--sanitized", action="store_true", help="Only use with a dedicated prefiltered and redacted log")
    args = parser.parse_args()
    print(json.dumps(report(sys.stdin, ZoneInfo(args.timezone), sanitized=args.sanitized), indent=2, ensure_ascii=False))
