"""Publish the explicitly approved subset of the reserve review, preserving the fixed lot."""
import argparse, hashlib, json, shutil
from pathlib import Path
from photo_quality_gate import assess
APPROVED = {'open-gta6:standout-vehicle-086': {'name': 'Maibatsu Penumbra FF (Paul Walker tribute)', 'description': 'Paul Walker Maibatsu Penumbra FF', 'image': 'f7713d5270ff281e4e8d142f4841b7c375d7c86eb10692d9b54c019d69d7e80f.webp', 'thumb': 'b0116ce6ed1377af6e84a7c5186db855d4033c2fd58978ad9d454ec8580769b6.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-maibatsu-penumbra-ff-paul-walker-tribute-standout-vehi-a2a98ef7.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=vehicle-spawn#standout-vehicle-086', 'label': 'Photo de l’objet'}, 'open-gta6:weapon-spawn-044': {'name': 'AT-T', 'description': "On a crate in the fence's yard.", 'image': 'e65c217319b8a906560e19c837db5dc1fbc4e3c11a85be84904dcab424a58342.webp', 'thumb': '851d48fd56c72f2f2f0423f8080b712a02d59df4ff749ea862803a16f8abab97.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-at-t-weapon-spawn-28598997.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=weapon-spawn#weapon-spawn-044', 'label': 'Photo de repérage'}, 'open-gta6:ahol-street-art-082': {'name': 'Ahol Street Art: Chair (The Vault)', 'description': 'Up the stairs on the left side of the building.', 'image': 'ecaff4ed680d34981fe800903201cf9a0cb1d529430ec837806848ca420e0365.webp', 'thumb': '0b917dd320aacc952c3ba8f74758845d570ffc881e441af3ce4fd26ac5de253e.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-chair-at-the-vault-ahol-street-art-71954697.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=ahol-street-art#ahol-street-art-082', 'label': 'Photo de repérage'}, 'open-gta6:ahol-street-art-010': {'name': 'Ahol Street Art: Mattress 292', 'description': 'Behind the fence, leaning against the wall.', 'image': '9beeeb14abec754412f2bbd4521702ef6e203f714c4d73f5545c4e4065f118d3.webp', 'thumb': 'c1f469b25a97fa080bf419cb738df7ef51cfa2016d713859160767f92ffd2f9e.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-ahol-street-art-mattress-292-ahol-street-art-d220bdce.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=ahol-street-art#ahol-street-art-010', 'label': 'Photo de l’objet'}, 'open-gta6:book-swap-009': {'name': 'Book: Children of Wizard Wang', 'description': 'Children of Wizard Wang Book by Brenton Marshall', 'image': '31d0a1d02c92860210c8850bcf2565ecfc8238ebfd454bec9dd11ff02b724305.webp', 'thumb': '47df5261269164f7a26f1cca2ecbd9ea613e7b03019286cceee3403b5f1b090a.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-book-children-of-wizard-wang-magazine-0bb1032f.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=magazine#book-swap-009', 'label': 'Photo de l’objet'}, 'open-gta6:pay-n-spray-018': {'name': "Pay 'n' Spray - Grayson", 'description': 'Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.', 'image': 'a070fbeeb9cfda92d5ca2a3524c2aff2941341541009d33969111ffb04660ece.webp', 'thumb': '3a66750954d3262b46839b0bfc194a88132691bc4b50b21bfc8f66ed20bd917f.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-pay-n-spray-grayson-pay-n-spray-707eb3e3.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=pay-n-spray#pay-n-spray-018', 'label': 'Photo de repérage'}, 'open-gta6:pay-n-spray-019': {'name': "Pay 'n' Spray - Millport", 'description': 'Garage offering repairs and resprays to lower recognition. They also buy and register vehicles with standard trackers.', 'image': 'c9c04575a539a9c57e4127bf2527f6818ac46e00e942c392a4d3bf185373d4d5.webp', 'thumb': '8d6e325d57e926d98c753ff89fb31fb162dc56be925b65f5f3b36da8de389540.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-pay-n-spray-millport-pay-n-spray-0543d775.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=pay-n-spray#pay-n-spray-019', 'label': 'Photo de repérage'}, 'open-gta6:easter-egg-019': {'name': 'Alien Encounter (abandoned building)', 'description': 'Enter the abandoned building: a door has a code, a variation of 1234 (1243 for one member, 4312 for another). Make all the lights go blue. Members report a boost to all three stats; best after being abducted and finishing the dream sequence.', 'image': 'c3d65c136c120bc6db472a9f8118bde52442562d89e7b5459efa331ece62f1ac.webp', 'thumb': '22a4bc0f0179f8f782700e846a9dc3b28c24c132211ae20e596e61bd7ce17836.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-alien-encounter-abandoned-building-easter-egg-c179e70b.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=easter-eggs#easter-egg-019', 'label': 'Photo de repérage'}, 'open-gta6:hidden-package-022': {'name': 'Easter Egg: QR Code (NoFlushers)', 'description': 'A QR code on a "Stop! Don\'t flush" poster. It leads to a seized FIB page on Rockstar\'s website.', 'image': '7ae4b40698d70f82310338818ae01a43b5364e03da79ff937f62b69575ae6e02.webp', 'thumb': 'a18200a00c6a2bf361cb72392243d55fbf8b9f6bf098a7dc516cb56df7459c79.webp', 'source': 'https://www.gtabase.com/images/gta-6/maps/submissions/gta-6-easter-egg-qr-code-noflushers-hidden-package-334d19db.webp', 'page': 'https://www.gtabase.com/gta-6/map/?feature=easter-eggs#hidden-package-022', 'label': 'Photo de l’objet'}}

def stage(current, work, output):
    current,work,output=map(Path,(current,work,output))
    ids={r["id"] for r in json.loads((work/"lot001-five-categories.json").read_text())["rows"]}
    assert len(ids)==500
    points={p["id"]:p for f in ("activity-catalog.json","landmark-catalog.json") for p in json.loads((current/f).read_text())["points"]}
    old=json.loads((current/"media-catalog.json").read_text())["items"]
    output.mkdir(exist_ok=False);(output/"media").mkdir()
    items={}
    def copy_asset(src):
        assert src.is_file() and not src.is_symlink() and hashlib.sha256(src.read_bytes()).hexdigest()==src.stem
        dst=output/"media"/src.name
        if not dst.exists():shutil.copyfile(src,dst)
        return src.name
    for id,rows in old.items():
        items[id]=[dict(r,reviewed=True,thumb=copy_asset(current/r["thumb"]),image=copy_asset(current/r["image"])) for r in rows]
    review=work/"lot001-unpublished-review-20261201"/"media"
    additions=[]
    used={r["image"] for rows in items.values() for r in rows}
    for id,r in APPROVED.items():
        assert id in ids and id not in items and points[id]["name"]==r["name"] and points[id]["description"]==r["description"]
        assert r["image"] not in used
        assert not assess(review/r["image"])["reasons"]
        row=dict(thumb=copy_asset(review/r["thumb"]),image=copy_asset(review/r["image"]),reviewed=True,license="permission",kind="capture",spoiler=bool(points[id].get("spoiler")),source=r["source"],rights_evidence=r["page"],attribution="GTABase — capture communautaire ; autorisation déclarée par le propriétaire de LEONIDA",caption=r["label"]+" — "+r["name"])
        used.add(row["image"]);items[id]=[row]
        additions.append({"id":id,"source":r["source"],"image":row["image"],"thumb":row["thumb"],"photo_type":r["label"]})
    assert len(additions)==len(APPROVED)
    (output/"manifest.json").write_text(json.dumps({"version":1,"items":items},ensure_ascii=False))
    result={"lot":len(ids),"lot_with_photo":len(ids&set(items)),"previous":len(old),"records":len(items),"added":len(additions)}
    (output/"report.json").write_text(json.dumps({"summary":result,"additions":additions},ensure_ascii=False,indent=2))
    print(json.dumps(result))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("current","work","output"):p.add_argument(n,type=Path)
    a=p.parse_args();stage(a.current,a.work,a.output)
