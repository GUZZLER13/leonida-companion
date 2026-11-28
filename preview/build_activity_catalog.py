"""Import Open GTA 6 Map location metadata (CC BY 4.0), no screenshots.
The source uses 0–1024 map units with the same documented origin as GTADB.
Explicit source take values are extracted conservatively; no independent verification."""
import argparse,collections,hashlib,json,math,re
from pathlib import Path
from urllib.parse import urlsplit

GROUPS={
 "money":{"safe","store","towatm","bank","payday","gang","fence"},
 "vehicles":{"vehicle"},
 "weapons":{"weapon"},
 "collection":{"flamingo","card","package","waink","magazine","meteorite","streetart","bookswap","playlist","bottle","treasure","mural"},
 "activities":{"knife","event","stunt","race","hoop","arcade","drone","fishing","smash","basejump","range","leisure","meditation","hunting","bridge"},
 "services":{"shop","food","civic","safehouse"},
 "transport":{"transport"},
 "secrets":{"secret","easteregg","easter-egg","mystery"},
 "missions":{"mission","side-mission"},
}
LOOKUP={k:g for g,ks in GROUPS.items() for k in ks}
# Only explicit take ranges and narrowly matched hidden cash/valuables.
# Never interpret an arbitrary dollar value, a purchase price, a code or a general
# guide's maximum as the payout of an individual location.
AMOUNT=r"\$([0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?![\d,.kK])"
TAKE=re.compile(r"Take value:\s*"+AMOUNT+r"\s*[-–]\s*"+AMOUNT,re.I)
HIDDEN=re.compile(AMOUNT+r"\s+(?:of\s+)?(?:cash|jewell?ery|money|marked bills)\b|\b(?:cash|money|jewell?ery)\s+(?:worth\s+|of\s+)?"+AMOUNT,re.I)
def money_fields(kind,description,subtype=""):
    loot_container=subtype in ("yellow loot box","scoop container")
    if loot_container: kind="safe"
    hidden=kind in ("package","treasure","safe")
    match=TAKE.search(description)
    low=high=None;basis=None
    if match:
        a,b=(int(v.replace(",","")) for v in match.groups())
        if 0<a<=b<=10_000_000:low,high,basis=a,b,"source_take_range"
    elif hidden:
        matches=list(HIDDEN.finditer(description))
        if kind=="safe" and not matches:
            # Explicit money inside a safe, not a nearby purchase or a code.
            matches=list(re.finditer(r"(?:\bsafe(?: box)?\s+(?:with\s+|contains\s+)?"+AMOUNT+r"|"+AMOUNT+r"\s+inside\b)",description,re.I))
        if len(matches)==1:
            n=int(next(v for v in matches[0].groups() if v is not None).replace(",",""))
            if 0<n<=10_000_000:low,high,basis=n,n,"source_hidden_amount"
    eligible=subtype=="kitty litter lab" or LOOKUP.get(kind)=="money" or kind=="treasure" or (kind=="package" and (basis is not None or bool(re.search(r"\b(?:cash|money|marked bills|jewell?ery)\b|\$\d",description,re.I))))
    requirement="vault_unlock" if re.search(r"Robbery:\s*Vault\b",description,re.I) else "jammer" if re.search(r"dye pack jammer",description,re.I) else None
    return dict(money=eligible,hidden_money=hidden and eligible,gain_min=low,gain_max=high,gain_basis=basis,requirement=requirement)
def classify(kind,name,subtype):
    if subtype=="easter egg" or name.lower().startswith("easter egg:"):return "secrets"
    # Knife flights are aircraft stunts, not knife weapons. Preserve the source ID.
    if subtype=="knife flight":return "activities"
    if subtype in ("yellow loot box","scoop container"):return "money"
    if subtype in ("luxury watch","waink noflusher"):return "collection"
    if subtype in ("wyman car","car meet"):return "vehicles"
    if subtype=="helipad":return "transport"
    if subtype=="kitty litter lab":return "money"
    if subtype=="landmark":return "explore"
    if subtype=="city / town":return "geography"
    return LOOKUP.get(kind,"geography")
def convert(rows):
    if not isinstance(rows,list):raise ValueError("expected location array")
    result=[];seen=set();rejected=0
    for r in rows:
        if not isinstance(r,dict):rejected+=1;continue
        id=r.get("id");name=r.get("name");kind=r.get("kind");x=r.get("x");y=r.get("y")
        if not isinstance(id,str) or not re.fullmatch(r"[A-Za-z0-9_.-]{1,100}",id) or id in seen or not isinstance(name,str) or not name.strip() or not isinstance(kind,str) or any(type(v) not in (int,float) or not math.isfinite(v) or not 0<=v<=1024 for v in (x,y)):
            rejected+=1;continue
        seen.add(id)
        subtype=str(r.get("type") or kind).strip().lower(); group=classify(kind,name,subtype)
        confidence=r.get("confidence") or "unknown"
        sources=[]
        for u in r.get("source_urls") or []:
            if isinstance(u,str) and len(u)<=1000 and urlsplit(u).scheme=="https" and urlsplit(u).hostname:sources.append(u)
        result.append(dict(id="open-gta6:"+id,name=name[:180],kind=group,type=kind,**{"label":str(r.get("type") or kind)[:100]},x=x,y=y,area=str(r.get("area") or "")[:150],description=str(r.get("description") or "")[:2500],confidence=str(confidence)[:80],source="Open GTA 6 Map",source_urls=sources[:8],spoiler=group in ("secrets","missions","money","collection","weapons"),**money_fields(kind,str(r.get("description") or ""),subtype)))
    return result,rejected
def build(source,output):
    raw=Path(source).read_bytes();points,rejected=convert(json.loads(raw))
    # Apply editorial French text only to the exact source snapshot reviewed.
    translations=Path(__file__).with_name("secret-descriptions-fr.json")
    if translations.is_file():
        fr=json.loads(translations.read_text(encoding="utf-8"))
        if fr.get("revision")==hashlib.sha256(raw).hexdigest():
            for point in points:
                translated=fr.get("descriptions",{}).get(point["id"].split(":",1)[1])
                if point["kind"]=="secrets" and isinstance(translated,str) and translated:
                    point["description_fr"]=translated
    doc=dict(version=1,coordinate_system="gtadb-1024",source="Open GTA 6 Map (fbritoferreira), CC BY 4.0",source_url="https://github.com/fbritoferreira/gta6",license_url="https://creativecommons.org/licenses/by/4.0/",adaptation="Grouped by Leonida; no images; source claims not independently verified.",sha256=hashlib.sha256(raw).hexdigest(),points=points)
    with Path(output).open("x",encoding="utf-8") as f:json.dump(doc,f,ensure_ascii=False,separators=(",",":"))
    return dict(included=len(points),rejected=rejected,groups=dict(collections.Counter(p["kind"] for p in points)),confidence=dict(collections.Counter(p["confidence"] for p in points)))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source");p.add_argument("output");a=p.parse_args();print(json.dumps(build(a.source,a.output)))
