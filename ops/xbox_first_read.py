#!/usr/bin/env python3
"""Interactive, read-only proof of access. Never save a key or account identifier."""
import argparse
import getpass
import json
import re
import sys
import warnings
from xbox_sync import transport, identity, content, decimal, collect, require, SyncError

PRODUCT = "9NL3WWNZLZZN"
TITLE_NAMES = {"grand theft auto vi", "grand theft auto 6"}
# Identity observed in the successful consented pilot on 2026-11-30.
# Do not silently accept another edition or service configuration.
PILOT_TITLE = "2035456122"
PILOT_SCID = "00000000-0000-0000-0000-00007952987a"

def safe_label(value):
    if not isinstance(value,str):
        return None
    return "".join(c for c in value if c.isprintable()).strip()[:500] or None

def resolve(raw):
    # The exact response schema still needs a live test.
    require(isinstance(raw,dict) and raw.get("code")==200,"store_resolution_failed")
    val=raw.get("content")
    if isinstance(val,dict):
        val=val.get("titleId")
    if type(val) is int:
        val=str(val)
    return decimal(val)

def discover(get, *, include_unlocked=False, pin_identity=False):
    account=identity(get("/v2/account"))
    title=resolve(get("/v2/marketplace/titleid/"+PRODUCT))
    first=get("/v2/achievements/title/"+title)
    rows=content(first).get("achievements")
    require(isinstance(rows,list) and bool(rows),"no_achievement_evidence")
    scids=set()
    for row in rows:
        require(isinstance(row,dict),"invalid_achievement")
        names=row.get("titleAssociations")
        require(isinstance(names,list) and any(isinstance(n,dict) and str(n.get("id"))==title
                and str(n.get("name","")).strip().casefold() in TITLE_NAMES for n in names),"game_name_unverified")
        scid=row.get("serviceConfigId")
        require(isinstance(scid,str) and re.fullmatch(r"[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}",scid),"invalid_scid")
        scids.add(scid)
    require(len(scids)==1,"ambiguous_scid")
    scid=scids.pop()
    if pin_identity:
        require(title==PILOT_TITLE and scid==PILOT_SCID,"pilot_identity_changed")
    # Ephemeral reviewed candidate only for this diagnostic; no production registration or mapping.
    config={"title_id":title,"scid":scid,"reviewed":True}
    unlocked_metadata={}
    def capture_unlocked(path):
        raw=get(path)
        if include_unlocked and path.startswith("/v2/achievements/title/"):
            for row in content(raw).get("achievements",[]):
                if isinstance(row,dict) and row.get("progressState")=="Achieved":
                    aid=row.get("id")
                    if isinstance(aid,str):
                        unlocked_metadata[aid]={"id":aid,"name":safe_label(row.get("name")),
                            "description":safe_label(row.get("description"))}
        return raw
    snap=collect(capture_unlocked,expected_xuid=account,reviewed_title=config,consent=True)
    states=snap["achievements"].values()
    result={"status":"READ_ONLY_OK","product_id":PRODUCT,"title_id":title,"scid":scid,
            "achievement_count":len(states),"unlocked_count":sum(s=="Achieved" for s in states),
            "unknown_count":sum(s=="Unknown" for s in states),
            "production_enabled":False,"objectives_applied":0}
    if include_unlocked:
        result["unlocked_achievements"]=[unlocked_metadata.get(aid,{"id":aid,"name":None,"description":None})
            for aid,state in sorted(snap["achievements"].items()) if state=="Achieved"]
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--unlocked",action="store_true",help="Include only already unlocked achievement names and descriptions")
    args=parser.parse_args()
    if not sys.stdin.isatty():
        print("Interactive terminal required.");return 1
    print("Read-only OpenXBL diagnostic: your own account, GTA VI only. No keys or account identifiers saved.")
    if input("I consent to querying my own account and have reviewed https://xbl.io/agreement (type YES): ").strip().upper()!="YES":
        print("Cancelled.");return 1
    if args.unlocked:
        print("Output includes names/descriptions of your already unlocked GTA VI achievements. No account identifier.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error",getpass.GetPassWarning)
            key=getpass.getpass("Your OpenXBL API key (hidden): ")
        get=transport(key)
        del key
        print(json.dumps(discover(get,include_unlocked=args.unlocked,pin_identity=True),indent=2,ensure_ascii=False))
    except SyncError as exc:
        print("Diagnostic stopped:",str(exc));return 1
    except (Exception,KeyboardInterrupt):
        print("Diagnostic stopped: unexpected response or cancelled.");return 1
    return 0

if __name__=="__main__":
    sys.exit(main())
