/* One ranked result set shared by map and list. No invented gains or distances. */
(function(root){"use strict";
const types={essential:"L’essentiel",all:"Tout",money:"Gagner de l’argent",vehicles:"Véhicules",weapons:"Armes",collection:"Collections",secrets:"Secrets",activities:"Activités",missions:"Missions",explore:"Exploration",services:"Services",transport:"Transports",lodging:"Hébergements et planques",infrastructure:"Infrastructures",public:"Bâtiments publics",buildings:"Bâtiments",geography:"Repères géographiques",personal:"Repères personnels"};
const limits=[0,5,10,20,50,100,200],radii=[8,25,75,200,1500];
const normalize=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1024&&p.y>=0&&p.y<=1024;
// Reviewed exact-ID prerequisites from the deployed Open GTA 6 Map descriptions.
 // A chapter is not proof of completing a particular mission or owning a tool.
 const storyRules=Object.freeze({
  "open-gta6:fence-007":{min:2},
  "open-gta6:fence-008":{min:2},
  "open-gta6:fence-009":{min:3},
  "open-gta6:magazine-040":{min:1,max:1},
  "open-gta6:magazine-041":{min:1,max:1},
  "open-gta6:meditation-002":{min:1,max:1},
  "open-gta6:hidden-package-090":{min:3,tool:"cutter"},
  "open-gta6:standout-vehicle-296":{min:3,tool:"cutter"},
  "open-gta6:garage-016":{min:3}
 });
 function availability(p,o){
  const rule=Object.hasOwn(storyRules,p.id)?storyRules[p.id]:null;
  if(p.requirement==="jammer"&&!o.jammer||p.requirement==="vault_unlock"&&(!o.vault||!o.jammer))
   return {state:"locked",reason:"Équipement bancaire non renseigné comme obtenu."};
  if(!rule)return {state:"unknown",reason:"Prérequis non documentés."};
  if(o.chapter!==null&&o.chapter<rule.min)return {state:"locked",reason:"Chapitre requis non atteint."};
  if(rule.max&&o.chapter!==null&&o.chapter>rule.max)return {state:"missable",reason:"Fenêtre de disponibilité dépassée selon la source ; récupération ultérieure non vérifiée."};
  if(rule.tool==="cutter"&&o.cutter==="no")return {state:"locked",reason:"Outil de découpe non obtenu."};
  if(o.chapter===null||rule.tool==="cutter"&&o.cutter!=="yes")return {state:"unknown",reason:"Progression ou équipement à confirmer."};
  return {state:"eligible",reason:"Prérequis documentés satisfaits ; autres conditions possibles."};
 }
 function options(o){
 o=o||{};
 const spoilerLevel=["none","hints","details","solution"].includes(o.spoilerLevel)?o.spoilerLevel:o.spoilers===true?"solution":"details";
 const progress=["remaining","all","finished"].includes(o.progress)?o.progress:o.hideDone!==false?"remaining":"all";
 return {goal:Object.hasOwn(types,o.goal)?o.goal:"essential",rememberGoal:o.rememberGoal===true,
  limit:limits.includes(o.limit)?o.limit:10,radius:radii.includes(o.radius)?o.radius:25,
  progress,hideDone:progress==="remaining",spoilerLevel,spoilers:spoilerLevel==="solution",
  moneySort:["maximum","minimum","near","rate"].includes(o.moneySort)?o.moneySort:"maximum",
  hiddenMoney:o.hiddenMoney!==false,knownOnly:o.knownOnly===true,jammer:o.jammer===true,vault:o.vault===true,
  showLocked:o.showLocked===true,chapter:Number.isInteger(o.chapter)&&o.chapter>=1&&o.chapter<=5?o.chapter:null,cutter:["yes","no"].includes(o.cutter)?o.cutter:"unknown",subtype:typeof o.subtype==="string"?o.subtype.slice(0,150):"",
  repeatFilter:["all","repeatable","unique","unknown"].includes(o.repeatFilter)?o.repeatFilter:"all"};
}
function select(points,position,config,query="",done=[]){
 const o=options(config),q=normalize(query).trim(),completed=new Set(done),seen=new Set();
 const overview=!valid(position)&&(o.goal==="essential"||o.radius===1500);
 if(!valid(position)&&!overview)return {total:0,points:[]};
 const rows=[];
 for(const p of points){
  if(!valid(p)||typeof p.id!=="string"||seen.has(p.id)||typeof p.name!=="string"||!Object.hasOwn(types,p.kind)||["all","essential"].includes(p.kind))continue;
  seen.add(p.id);
  const done=completed.has(p.id),past=done||p.repeat==="repeatable"&&p.recorded===true;
  if((o.hideDone&&done)||(o.progress==="finished"&&!past)||!["all","essential"].includes(o.goal)&&(o.goal==="money"?!(p.kind==="money"||p.money===true):p.kind!==o.goal)||q&&!normalize(p.name+" "+(p.area||"")+" "+(p.label||"")).includes(q))continue;
  const known=Number.isFinite(p.gain_min)&&Number.isFinite(p.gain_max)&&p.gain_min>0&&p.gain_max>=p.gain_min&&["source_take_range","source_hidden_amount"].includes(p.gain_basis);
  const access=availability(p,o),blocked=access.state==="locked"||access.state==="missable";
  if(!done&&access.state==="locked"&&!o.showLocked)continue;
  if(o.goal==="money"&&(o.repeatFilter!=="all"&&p.repeat!==o.repeatFilter||!o.hiddenMoney&&p.hidden_money||o.knownOnly&&!known))continue;
  if(o.goal!=="essential"&&o.subtype&&p.frLabel!==o.subtype)continue;
  const distance=overview?null:Math.hypot(p.x-position.x,p.y-position.y);
  if(!overview&&distance>o.radius)continue;
  let highlight=null;
  if(o.goal==="essential"){
   if(blocked||(o.progress!=="finished"&&done))continue;
   if(known&&p.gain_max>=1000)highlight={group:"money",weight:p.gain_max>=10000?5:4,reason:"Butin chiffré par la source"};
   else if(p.kind==="weapons"&&p.frLabel==="Arme unique")highlight={group:"weapons",weight:5,reason:"Arme signalée comme unique"};
   else if(p.kind==="secrets"&&(p.description_fr||p.description))highlight={group:"secrets",weight:4,reason:"Secret documenté par la communauté"};
   else if(p.kind==="vehicles"&&p.frLabel==="Véhicule remarquable")highlight={group:"vehicles",weight:3,reason:"Véhicule signalé comme remarquable"};
   else if(p.kind==="collection"&&p.type==="treasure"&&p.description)highlight={group:"collection",weight:3,reason:"Trésor décrit par la source"};
   if(!highlight)continue;
  }
  rows.push({...p,distance,knownGain:known,blocked,access,highlight,done:completed.has(p.id)});
 }
 if(o.goal==="essential"){
  // Editorial priority, not a verified ranking of rarity or value.
  const groups=new Map();
  for(const p of rows){if(!groups.has(p.highlight.group))groups.set(p.highlight.group,[]);groups.get(p.highlight.group).push(p)}
  const order=(a,b)=>b.highlight.weight-a.highlight.weight||Number(b.confidence==="community")-Number(a.confidence==="community")||(a.distance??0)-(b.distance??0)||a.id.localeCompare(b.id);
  for(const g of groups.values())g.sort(order);
  const selected=[];while(selected.length<o.limit){
   const heads=[...groups.values()].filter(g=>g.length).sort((a,b)=>order(a[0],b[0]));if(!heads.length)break;
   for(const g of heads){if(selected.length>=o.limit)break;let i=0;if(overview&&selected.length){const diverse=g.findIndex(p=>selected.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=18));if(diverse>=0)i=diverse}selected.push(g.splice(i,1)[0])}
  }
  return {total:rows.length,known:rows.filter(p=>p.knownGain).length,points:selected,overview};
 }
 const byDistance=(a,b)=>(a.distance??0)-(b.distance??0)||a.name.localeCompare(b.name,"fr")||a.id.localeCompare(b.id);
 rows.sort((a,b)=>{if(o.goal!=="money"||o.moneySort==="near")return byDistance(a,b);if(a.blocked!==b.blocked)return Number(a.blocked)-Number(b.blocked);if(o.moneySort==="rate"){const ar=Number.isFinite(a.observation?.rate),br=Number.isFinite(b.observation?.rate);if(ar!==br)return Number(br)-Number(ar);if(ar&&a.observation.rate!==b.observation.rate)return b.observation.rate-a.observation.rate;return byDistance(a,b)}if(a.knownGain!==b.knownGain)return Number(b.knownGain)-Number(a.knownGain);if(a.knownGain){const k=o.moneySort==="minimum"?"gain_min":"gain_max";if(a[k]!==b[k])return b[k]-a[k]}return byDistance(a,b)});
 return {total:rows.length,known:rows.filter(p=>p.knownGain).length,points:rows.slice(0,o.limit)};
}
// Merge only a unique exact normalized name, same category, very close location.
function mergeCatalogs(activities,landmarks){
 const key=p=>normalize(p.name).replace(/[^\p{L}\p{N}]+/gu," ").trim();
 const index=rows=>{let m=new Map();for(const p of rows){if(!valid(p)||typeof p.name!=="string"||p.confidence==="withdrawn")continue;let k=key(p);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(p)}return m};
 const a=index(activities),b=index(landmarks),aliases=new Map(),combined=[];
 for(const [k,ps] of a){const qs=b.get(k);if(ps.length!==1||qs?.length!==1)continue;const p=ps[0],q=qs[0];if(p.kind!==q.kind||Math.hypot(p.x-q.x,p.y-q.y)>.25)continue;aliases.set(q.id,p.id)}
 // Reviewed historical links: stable IDs, same business/name (space-insensitive)
 // and category, small documented displacement. Do not generalize this rule.
 const primaryById=new Map(activities.map(p=>[p.id,p])),landmarkById=new Map(landmarks.map(p=>[p.id,p]));
 const known=[["gtadb:L393","open-gta6:food-and-drink-004"],["gtadb:L644","open-gta6:food-and-drink-007"],["gtadb:L48","open-gta6:food-and-drink-009"]];
 for(const [lid,aid] of known){
  const p=primaryById.get(aid),q=landmarkById.get(lid);
  if(!p||!q||q.confidence==="withdrawn"||!valid(p)||!valid(q)||p.kind!==q.kind||key(p).replace(/ /g,"")!==key(q).replace(/ /g,"")||Math.hypot(p.x-q.x,p.y-q.y)>1.5)continue;
  if(!aliases.has(lid)&&![...aliases.values()].includes(aid))aliases.set(lid,aid);
 }
 const reverse=new Map([...aliases].map(([k,v])=>[v,k]));
 for(const p of activities){
  const lid=reverse.get(p.id),q=landmarkById.get(lid);
  if(!q){combined.push(p);continue}
  const divergent=Math.hypot(p.x-q.x,p.y-q.y)>.25;
  combined.push({...p,aliasIds:[lid],sources:[p.source,"GTADB"],...(divergent?{sourceDisagreement:true,alternatePosition:{x:q.x,y:q.y,source:"GTADB"}}:{})});
 }
 for(const p of landmarks)if(!aliases.has(p.id))combined.push(p);
 return {points:combined,aliases};
}
const api={types,limits,radii,options,select,mergeCatalogs,availability};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LeonidaNearby=api;
})(typeof globalThis!=="undefined"?globalThis:this);
