"""Isolated, in-memory Xbox session pilot. Not a deployed HTTP service.
Provider interface must independently demonstrate OAuth state binding before activation.
No persistent keys, no raw account responses, no changes to the PWA's local save.
"""
import datetime as dt
import hashlib
import hmac
import secrets
import threading
import time
from urllib.parse import quote, urlencode
from xbox_sync import collect, identity, content, require, SyncError, transport
from xbox_rules import TITLE, preview

ORIGIN = "https://leonida.guzzler-bot.cloud"
CALLBACK = ORIGIN + "/api/xbox/callback"
AUTH = "https://api.xbl.io/app/auth/"
COOKIE = "__Host-leonida-xbox"
LOGIN_TTL = 300
SESSION_TTL = 8 * 3600
SYNC_INTERVAL = 300
MAX_SESSIONS = 128

def token():
    return secrets.token_urlsafe(32)

def digest(value):
    require(isinstance(value, str) and 1 <= len(value) <= 256, "invalid_session")
    return hashlib.sha256(value.encode()).digest()

def cookie(value="", *, clear=False):
    return f"{COOKIE}={value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age={0 if clear else SESSION_TTL}"

def same_origin(origin, marker):
    require(origin == ORIGIN and marker == "1", "cross_origin_request")

def gamertag(raw):
    users = content(raw).get("profileUsers")
    settings = users[0].get("settings", []) if isinstance(users,list) and len(users)==1 else []
    if isinstance(settings,list):
        for item in settings:
            if isinstance(item,dict) and item.get("id")=="Gamertag":
                val=item.get("value")
                if isinstance(val,str):
                    return "".join(c for c in val if c.isprintable())[:64] or None
    return None

class Sessions:
    """Single-worker pilot; caller must never log cookies, callback queries or provider keys."""
    def __init__(self, *, public_key, claim, provider_state_verified=False, get_factory=transport, clock=time.monotonic):
        self.public_key=public_key
        self.claim=claim
        self.enabled=provider_state_verified is True
        self.get_factory=get_factory
        self.clock=clock
        self.pending={}
        self.live={}
        self.lock=threading.RLock()

    def _prune(self, now):
        for table in (self.pending,self.live):
            for key,row in list(table.items()):
                if row["expires"]<=now:
                    del table[key]

    def start(self, *, origin, marker):
        same_origin(origin,marker)
        require(self.enabled,"oauth_state_not_verified")
        require(isinstance(self.public_key,str) and 1<=len(self.public_key)<=256,"app_not_configured")
        sid,state=token(),token()
        with self.lock:
            now=self.clock()
            self._prune(now)
            require(len(self.pending)+len(self.live)<MAX_SESSIONS,"session_capacity")
            self.pending[digest(sid)]={"state":digest(state),"expires":now+LOGIN_TTL}
        # Candidate only: actual provider must echo the exact state, including negative tests.
        return {"cookie":cookie(sid),"redirect":AUTH+quote(self.public_key,safe="")+"?"+urlencode({"state":state})}

    def callback(self, sid, *, state, code):
        require(self.enabled,"oauth_state_not_verified")
        require(isinstance(code,str) and 1<=len(code)<=4096,"invalid_code")
        with self.lock:
            now=self.clock()
            self._prune(now)
            key=digest(sid)
            row=self.pending.get(key)
            require(row is not None and hmac.compare_digest(row["state"],digest(state)),"invalid_oauth_state")
            # Consume once before any upstream exchange; do not retry a consumed callback.
            del self.pending[key]
        app_key=self.claim(code)
        require(isinstance(app_key,str) and 1<=len(app_key)<=2048,"invalid_provider_key")
        get=self.get_factory(app_key)
        raw=get("/v2/account")
        xuid=identity(raw)
        tag=gamertag(raw)
        new_sid=token()
        with self.lock:
            now=self.clock()
            self._prune(now)
            require(len(self.pending)+len(self.live)<MAX_SESSIONS,"session_capacity")
            self.live[digest(new_sid)]={"expires":now+SESSION_TTL,"key":app_key,"xuid":xuid,
                "tag":tag,"last_attempt":None,"busy":False,"snapshot":None}
        return {"cookie":cookie(new_sid),"redirect":ORIGIN+"/"}

    def _row(self, sid):
        self._prune(self.clock())
        row=self.live.get(digest(sid))
        require(row is not None,"not_connected")
        return row

    def status(self,sid):
        with self.lock:
            row=self._row(sid)
            snapshot=row["snapshot"]
            return {"connected":True,"gamertag":row["tag"],"last_sync":snapshot["observed_at"] if snapshot else None}

    def sync(self,sid,*,origin,marker,active_ids,manual):
        same_origin(origin,marker)
        with self.lock:
            row=self._row(sid)
            now=self.clock()
            require(not row["busy"],"sync_in_progress")
            require(row["last_attempt"] is None or now-row["last_attempt"]>=SYNC_INTERVAL,"sync_cooldown")
            row["last_attempt"]=now
            row["busy"]=True
            key,xuid=row["key"],row["xuid"]
        try:
            snapshot=collect(self.get_factory(key),expected_xuid=xuid,reviewed_title=TITLE,consent=True)
            result=preview(snapshot,expected_xuid=xuid,active_ids=active_ids,manual=manual)
            with self.lock:
                require(self._row(sid) is row,"session_changed")
                row["snapshot"]=snapshot
            return {**result,"achievement_count":len(snapshot["achievements"]),
                    "unlocked_count":sum(v=="Achieved" for v in snapshot["achievements"].values()),
                    "observed_at":snapshot["observed_at"]}
        finally:
            with self.lock:
                row["busy"]=False

    def logout(self,sid,*,origin,marker):
        same_origin(origin,marker)
        with self.lock:
            key=digest(sid)
            self.live.pop(key,None)
            self.pending.pop(key,None)
        return {"cookie":cookie(clear=True),"connected":False}
