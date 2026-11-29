/* Read-only photo coverage audit. Use the exact UI merge model, not raw totals.
   A candidate never counts as a published photo. No downloads or mutations. */
const fs=require("node:fs");
const N=require("../preview/nearby-model.js");
const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
function audit(activities,landmarks,media,inventories){
 const merged=N.mergeCatalogs(activities,landmarks);
 const active=merged.points.filter(p=>p.confidence!=="withdrawn");
 const aliases=merged.aliases;
 const canonical=id=>aliases.get(id)||id;
 const activeIds=new Set(active.map(p=>p.id));
 const candidates=new Map();
 for(const doc of inventories)for(const row of doc.rows||[]){
  const id=canonical(row.id);
  if(!activeIds.has(id)||row.status!=="candidate")continue;
  if(!candidates.has(id))candidates.set(id,[]);
  candidates.get(id).push(row);
 }
 const byKind={},queue=[];
 const summary={active:active.length,aliases:aliases.size,withdrawn:merged.points.length-active.length,published:0,illustrationOnly:0,candidateOnly:0,missing:0,orphanMedia:[]};
 // The current app resolves media by the canonical point ID only.
 // Never silently count a published image attached solely to a hidden alias.
 for(const id of Object.keys(media.items||{}))if(!activeIds.has(id))summary.orphanMedia.push(id);
 for(const p of active){
  const photos=(media.items?.[p.id]||[]).filter(r=>r.kind==="capture"&&r.thumb&&r.image&&r.source&&r.attribution&&r.rights_evidence);
  const illustrations=(media.items?.[p.id]||[]).some(r=>r.kind==="illustration");
  const cand=candidates.get(p.id)||[];
  const status=photos.length?"published":cand.length?"candidateOnly":"missing";
  const group=byKind[p.kind]||={active:0,published:0,candidateOnly:0,missing:0,illustrationOnly:0};
  group.active++;group[status]++;summary[status]++;
  if(illustrations&&!photos.length){group.illustrationOnly++;summary.illustrationOnly++}
  if(!photos.length)queue.push({id:p.id,name:p.name,kind:p.kind,status,spoiler:!!p.spoiler,candidates:cand.map(r=>({id:r.id,source:r.source,rights_evidence:r.rights_evidence}))});
 }
 return {version:1,...summary,coverage:summary.active?summary.published/summary.active:0,byKind,queue};
}
module.exports={audit};
if(require.main===module){
 const [activities,landmarks,media,output,...inventories]=process.argv.slice(2);
 if(!output)throw Error("Usage: node ops/audit_photo_coverage.cjs ACTIVITY LANDMARK MEDIA OUTPUT INVENTORY...");
 const result=audit(read(activities).points,read(landmarks).points,read(media),inventories.map(read));
 fs.writeFileSync(output,JSON.stringify(result,null,2)+"\n",{flag:"wx"});
 const {queue,...summary}=result;console.log(JSON.stringify(summary,null,2));
}
