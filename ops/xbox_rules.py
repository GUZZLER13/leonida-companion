"""Reviewed mapping for GTA VI Xbox. Account history is not active save proof."""
from xbox_sync import proposals, require

TITLE = {"title_id":"2035456122","scid":"00000000-0000-0000-0000-00007952987a","reviewed":True}
STORY_SOURCE = "https://www.gtabase.com/articles/gta-6/gta-6-achievements-trophies-list-ps5-xbox-series"
BOWLING_SOURCES = (
    "https://www.powerpyx.com/gta-6-hit-kingpin-bowling-walkthrough/",
    "https://www.pushsquare.com/guides/gta-6-lets-go-bowling-trophy-walkthrough",
)
def rule(kind, source, **fields):
    return {**TITLE,"kind":kind,"source":source,"reviewed_at":"2026-11-30",**fields}
# Only exact IDs observed through an authorized Xbox diagnostic.
# An achievement for a repeatable operation does not establish current availability.
MAPPINGS = {
    "2":rule("chapter",STORY_SOURCE,completed_chapter=1),
    "3":rule("chapter",STORY_SOURCE,completed_chapter=2),
    "45":rule("exact_objectives",BOWLING_SOURCES[1],ids=[
        "open-gta6:luxury-watch-006","open-gta6:unique-weapon-002"
    ]),
}
HISTORY = {
    "1":("mission","Gone Fishing"),
    "7":("mission","Breakfast Run"),
    "32":("challenge","Hot Together"),
    "34":("aggregate","100 véhicules découverts"),
    "45":("historical_operation","Kingpin Bowling"),
}

def preview(snapshot, *, expected_xuid, active_ids, manual, now=None):
    result = proposals(snapshot,expected_xuid=expected_xuid,reviewed_title=TITLE,
                       mappings=MAPPINGS,active_ids=active_ids,manual=manual,now=now)
    chapter=result["historical_completed_chapter"]
    result["suggested_minimum_chapter"]=min(5,chapter+1) if chapter is not None else None
    result["historical_milestones"]=[
        {"achievement_id":aid,"kind":kind,"label":label}
        for aid,(kind,label) in HISTORY.items()
        if snapshot["achievements"].get(aid)=="Achieved"]
    result["account_history_only"]=True
    return result
