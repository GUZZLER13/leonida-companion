"""Read-only Xbox pilot. No public routes, persistence, OAuth callbacks or writes to Xbox.
OpenXBL is unofficial. Live use requires reviewed title identity, provider terms and consent.
All network access is explicit and restricted to the authenticated user's own title.
"""
import datetime as dt
import json
import re
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://api.xbl.io"
USER_AGENT = "Leonida-Companion/0.1 (Xbox read-only diagnostic; https://github.com/GUZZLER13/leonida-companion)"
MAX_BODY = 2_000_000
MAX_PAGES = 10
MAX_ROWS = 1000

class SyncError(Exception):
    pass

def require(ok, code):
    if not ok:
        raise SyncError(code)

def decimal(value):
    require(isinstance(value, str) and re.fullmatch(r"[1-9][0-9]{0,19}", value), "invalid_identity")
    return value

def stable(value):
    require(isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,100}", value), "invalid_identifier")
    return value

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def transport(key):
    require(isinstance(key, str) and 1 <= len(key) <= 2048 and key.isascii()
            and all(33 <= ord(c) <= 126 for c in key), "invalid_key")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    def get(path):
        require(path in ("/v2/account", "/v2/marketplace/titleid/9NL3WWNZLZZN") or re.fullmatch(
            r"/v2/achievements/title/[1-9][0-9]{0,19}(?:\?continuationToken=[A-Za-z0-9_.~%=-]{1,8192})?", path),
            "unapproved_endpoint")
        req = urllib.request.Request(BASE + path, headers={
            "X-Authorization": key, "Accept": "application/json", "Accept-Language": "en-US",
            "User-Agent": USER_AGENT
        }, method="GET")
        try:
            with opener.open(req, timeout=12) as response:
                require(response.status == 200, "provider_error")
                data = response.read(MAX_BODY + 1)
                require(len(data) <= MAX_BODY, "response_too_large")
                return json.loads(data)
        except urllib.error.HTTPError as exc:
            # Never expose response body, URLs, credentials or upstream errors.
            stage = ("account" if path == "/v2/account" else "marketplace" if path.startswith("/v2/marketplace/") else "achievements")
            code = {401:"authorization_required",403:"access_denied",429:"rate_limited"}.get(exc.code,"provider_error")
            if exc.code == 403:
                try:
                    body = exc.read(128).decode("ascii", "replace").strip()
                    if body == "error code: 1010":
                        code = "cloudflare_client_1010"
                except OSError:
                    pass
            raise SyncError(f"{stage}: HTTP {exc.code} {code}") from None
        except (OSError, ValueError):
            raise SyncError("provider_unavailable") from None
    return get

def content(raw):
    require(isinstance(raw, dict), "invalid_payload")
    if "content" in raw:
        require(raw.get("code") == 200 and isinstance(raw["content"], dict), "provider_error")
        return raw["content"]
    return raw

def identity(raw):
    users = content(raw).get("profileUsers")
    require(isinstance(users, list) and len(users) == 1 and isinstance(users[0], dict), "ambiguous_account")
    return decimal(users[0].get("id"))

def parse_page(raw, title_id, scid):
    data = content(raw)
    rows = data.get("achievements")
    paging = data.get("pagingInfo")
    require(isinstance(rows,list) and len(rows) <= MAX_ROWS and isinstance(paging,dict)
            and "continuationToken" in paging, "unverified_payload")
    token = paging["continuationToken"]
    require(token is None or isinstance(token,str) and len(token) <= 2048, "invalid_pagination")
    result = []
    for row in rows:
        require(isinstance(row,dict), "invalid_achievement")
        aid = stable(row.get("id"))
        titles = row.get("titleAssociations")
        require(isinstance(titles,list) and any(isinstance(t,dict) and str(t.get("id")) == title_id for t in titles)
                and row.get("serviceConfigId") == scid, "wrong_title")
        require(row.get("isRevoked", False) is False, "revoked_achievement")
        state = row.get("progressState")
        require(state in ("Achieved","NotStarted","InProgress","Unknown"), "unknown_achievement_state")
        progress = row.get("progression")
        if isinstance(progress,dict) and progress.get("achievementState") is not None:
            require(progress["achievementState"] == state, "conflicting_achievement_state")
        # No names, descriptions, unrelated profile fields or raw responses are retained.
        result.append({"id":aid,"state":state})
    return result, token or None

def collect(get, *, expected_xuid, reviewed_title, consent):
    """Explicit one-shot sync; reviewed_title is trusted server configuration, never browser input."""
    require(consent is True, "consent_required")
    xuid = decimal(expected_xuid)
    require(isinstance(reviewed_title,dict) and reviewed_title.get("reviewed") is True, "title_unverified")
    title_id = decimal(reviewed_title.get("title_id"))
    scid = reviewed_title.get("scid")
    require(isinstance(scid,str) and re.fullmatch(r"[0-9a-fA-F-]{36}",scid), "invalid_scid")
    require(identity(get("/v2/account")) == xuid, "wrong_account")
    path = "/v2/achievements/title/" + title_id
    seen_tokens, rows = set(), {}
    token = None
    for _ in range(MAX_PAGES):
        page, token = parse_page(get(path if token is None else path+"?continuationToken="+urllib.parse.quote(token,safe="")),title_id,scid)
        for row in page:
            require(row["id"] not in rows,"duplicate_achievement")
            rows[row["id"]] = row["state"]
        require(len(rows) <= MAX_ROWS,"too_many_achievements")
        if token is None:
            require(bool(rows),"empty_unverified")
            require(identity(get("/v2/account")) == xuid,"wrong_account")
            return {"source":"openxbl","xuid":xuid,"title_id":title_id,"scid":scid,
                    "complete":True,"observed_at":dt.datetime.now(dt.timezone.utc).isoformat(),
                    "achievements":rows}
        require(token not in seen_tokens,"pagination_loop")
        seen_tokens.add(token)
    raise SyncError("pagination_limit")

def proposals(snapshot, *, expected_xuid, reviewed_title, mappings, active_ids, manual, now=None):
    """Pure preview. Never updates local saves. Mappings are an operator-reviewed allowlist."""
    require(snapshot.get("source")=="openxbl" and snapshot.get("complete") is True, "incomplete_snapshot")
    require(snapshot.get("xuid")==decimal(expected_xuid), "wrong_account")
    require(reviewed_title.get("reviewed") is True and snapshot.get("title_id")==reviewed_title.get("title_id")
            and snapshot.get("scid")==reviewed_title.get("scid"),"wrong_title")
    try:
        observed = dt.datetime.fromisoformat(snapshot["observed_at"])
        age = ((now or dt.datetime.now(dt.timezone.utc))-observed).total_seconds()
    except (TypeError,ValueError,KeyError):
        raise SyncError("invalid_timestamp") from None
    require(0 <= age <= 86400,"stale_snapshot")
    unlocked=snapshot.get("achievements")
    require(isinstance(unlocked,dict),"invalid_snapshot")
    candidates=set()
    chapter=None
    for aid, rule in mappings.items():
        if unlocked.get(aid)!="Achieved":
            continue
        require(rule.get("reviewed") is True and rule.get("title_id")==snapshot["title_id"]
                and rule.get("scid")==snapshot["scid"] and bool(rule.get("source")), "unreviewed_mapping")
        if rule.get("kind")=="chapter":
            n=rule.get("completed_chapter")
            require(type(n) is int and 1<=n<=5,"invalid_chapter")
            chapter=max(chapter or 0,n)
        elif rule.get("kind")=="exact_objectives":
            ids=rule.get("ids")
            require(isinstance(ids,list) and bool(ids) and all(isinstance(i,str) and i in active_ids for i in ids),
                    "invalid_objective_mapping")
            # A recorded manual False is a deliberate override, not missing data.
            candidates.update(i for i in ids if i not in manual)
        else:
            raise SyncError("unreviewed_mapping_kind")
    return {"historical_completed_chapter":chapter,"proposed_objective_ids":sorted(candidates),
            "requires_active_save_confirmation":True,"applied":False}
