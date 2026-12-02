"use strict";
(()=>{
 const KEY="leonida-companion-v1";
 const $=id=>document.getElementById(id);
 const CATS={vehicle:"Véhicule",collectible:"Collection",weapon:"Arme",mission:"Mission",secret:"Secret",money:"Argent / butin",other:"Autre"};
 const KIND_LABELS={vehicles:"Véhicules",weapons:"Armes",collection:"Collections",money:"Argent",secrets:"Secrets",activities:"Activités",services:"Services",transport:"Transports",explore:"Exploration",geography:"Géographie"};
 const HOME_KINDS=[
  {kind:"vehicles",label:"Véhicules",map:"vehicles",art:"art-vehicles.webp"},
  {kind:"weapons",label:"Armes",map:"weapons",art:"art-weapons.webp"},
  {kind:"collection",label:"Collections",map:"collectibles",art:"art-collection.webp"},
  {kind:"money",label:"Argent",map:"atm",art:"art-money.webp"},
  {kind:"secrets",label:"Secrets",map:"secrets",art:"art-secrets.webp"}
 ];
 const RADIUS_LABELS={8:"Très proche",25:"Quartier",75:"Secteur",200:"Grande zone",1500:"Toute la carte"};
 const RADII=[8,25,75,200,1500];
 const PAGE=60;
 const MEDIA_PATH=/^media\/[a-f0-9]{64}\.webp$/;
 const COLORS={money:"#e5b63f",vehicles:"#d52b8f",weapons:"#ef8936",collection:"#28b9d4",secrets:"#a660e7",activities:"#22bfa1",missions:"#e6c957",explore:"#4d96e9",services:"#618db6",transport:"#37b5c7",geography:"#679ac7"};
 const M=()=>window.LeonidaMap, N=()=>window.LeonidaNearby, G=()=>window.LeonidaGeography, P=()=>window.LeonidaPersonal;
 const empty=()=>({version:1,profile:{platform:"Xbox Series X|S",gamertag:"",chapter:0,saveName:"Ma partie principale",cutter:false,jammer:false,vault:false},goals:[],theme:"dark",mapStyle:"neon"});
 const safeUrl=v=>{if(!v)return "";try{const u=new URL(v);return u.protocol==="https:"&&u.hostname==="mygta6map.com"&&["/en/map/","/fr/map/","/fr/carte/","/embed/map/","/en/embed/map/"].includes(u.pathname)?u.href:""}catch{return ""}};
 function normalize(x){const s=empty();s.profile={...s.profile,...(x.profile||{})};s.profile.chapter=Math.min(5,Math.max(0,Number(s.profile.chapter)||0));for(const k of ["cutter","jammer","vault"])s.profile[k]=s.profile[k]===true;s.profile.gamertag=String(s.profile.gamertag||"").slice(0,40);s.profile.saveName=String(s.profile.saveName||"Ma partie principale").slice(0,40);s.profile.platform=["Xbox Series X|S","PlayStation 5","Autre"].includes(s.profile.platform)?s.profile.platform:"Autre";s.goals=Array.isArray(x.goals)?x.goals.filter(g=>g&&typeof g.title==="string").slice(0,1000).map(g=>({id:String(g.id||crypto.randomUUID()),title:g.title.slice(0,100),category:CATS[g.category]?g.category:"other",requiredChapter:Math.min(5,Math.max(0,Number(g.requiredChapter)||0)),note:String(g.note||"").slice(0,500),url:safeUrl(g.url),done:g.done===true,created:Number(g.created)||Date.now()})):[];s.theme=x.theme==="light"?"light":"dark";s.mapStyle=x.mapStyle==="atlas"?"atlas":"neon";return s}
 function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.version===1)return normalize(x)}catch{}return empty()}
 let state=load();
 let coverage={total:0,groups:{},found:0,byKind:{},ready:false,source:null};
 let catalogFilter="all",catalogPoints=[],landmarkPoints=[],mediaById=Object.create(null),catalogLimit=PAGE;
 let mapFilter="all",aroundRadius=25,mapPosition=null,geography=null,detailReturn="home",detailPoint=null,mapFocusPoint=null;
 let view={x:400.25,y:488.315,scale:1.2},pending=false,markerHits=[],pointers=new Map(),starts=new Map(),dragged=false,atlasFrame=null,atlasSettle=null,atlasRefine=false;
 const canvas=$("leonida-map");
 const ctx=canvas?canvas.getContext("2d"):null;

 function fmt(n){return Number.isFinite(n)?new Intl.NumberFormat("fr-FR").format(n):"—"}
 function fold(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
 function stamp(){return new Date().toISOString()}
 function applyTheme(){document.documentElement.dataset.theme=state.theme;const label=$("theme-label");if(label)label.textContent=state.theme==="light"?"Clair (actif)":"Sombre (actif)";schedule()}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));applyTheme();render()}catch{const s=$("data-status");if(s)s.textContent="Espace de stockage indisponible : exporte tes données."}}
 function personal(){try{return P()?P().load(localStorage):null}catch{return null}}
 function setCatalogStatus(msg){const el=$("catalog-status");if(el)el.textContent=msg||""}
 function mutatePersonal(mutator){
  if(!P())return false;
  try{const current=P().load(localStorage);mutator(current);P().save(localStorage,current);return true}
  catch{setCatalogStatus("Enregistrement impossible. Tes données existantes n’ont pas été modifiées.");return false}
 }
 function persistMapPrefs(){
  mutatePersonal(s=>{
   if(mapPosition&&M()&&M().valid(mapPosition))s.map.position=mapPosition;
   if(N())s.prefs=N().options({...s.prefs,radius:aroundRadius,goal:mapFilter==="all"?"all":mapFilter,rememberGoal:true,progress:"remaining"});
   s.theme=state.theme;
  });
 }
 function hydratePrefs(){
  const p=personal();if(!p)return;
  if(p.map&&p.map.position&&M()&&M().valid(p.map.position))mapPosition=p.map.position;
  if(p.prefs){
   if(RADII.includes(p.prefs.radius))aroundRadius=p.prefs.radius;
   if(p.prefs.goal==="all"||HOME_KINDS.some(k=>k.kind===p.prefs.goal))mapFilter=p.prefs.goal;
  }
 }
 function recordOn(bag,id){return Boolean(bag&&bag[id]&&bag[id].value===true)}
 function idsOf(field){const ids=new Set();const p=personal();if(p&&p[field]){for(const [id,entry] of Object.entries(p[field]))if(entry&&entry.value===true)ids.add(id)}return ids}
 function foundIds(){return idsOf("progress")}
 function favoriteIds(){return idsOf("favorites")}
 function isDone(id){return foundIds().has(id)}
 function isFav(id){return favoriteIds().has(id)}
 function toggleRecord(field,id,value){
  if(typeof id!=="string"||!id||id.length>180)return false;
  const ok=mutatePersonal(s=>{s[field][id]={value,at:stamp()}});
  if(ok){refreshProgress();if(detailPoint&&detailPoint.id===id)renderDetail(detailPoint)}
  return ok;
 }
 function legacy(){let keys=[];try{keys=Object.keys(localStorage).filter(k=>k.startsWith("leonida-")&&k!==KEY)}catch{}let completed=0;for(const k of keys){try{const v=JSON.parse(localStorage.getItem(k));for(const x of Object.values(v?.state?.progress||{}))if(x?.value===true)completed++;if(Array.isArray(v?.completed))completed=Math.max(completed,v.completed.length)}catch{}}return{keys,completed}}
 function allMergedPoints(){
  if(N()&&N().mergeCatalogs){
   try{return N().mergeCatalogs(catalogPoints,landmarkPoints).points||catalogPoints}catch{}
  }
  return catalogPoints.length?catalogPoints:landmarkPoints;
 }
 function mergedPoints(){return window.LeonidaGuide.visiblePoints(allMergedPoints())}
 function validPoint(p){return p&&typeof p.id==="string"&&typeof p.name==="string"&&M()&&M().valid(p)}
 function profileFilterActive(){
  const p=state.profile;
  return p.chapter>=1||p.cutter||p.jammer||p.vault||Boolean((p.gamertag||"").trim());
 }
 function nearbyConfig(){
  const p=state.profile,active=profileFilterActive();
  const base={goal:mapFilter==="all"?"all":mapFilter,radius:aroundRadius,limit:200,progress:"remaining",showLocked:!active,spoilerLevel:"details",chapter:p.chapter>=1?p.chapter:null,cutter:active?(p.cutter?"yes":"no"):"unknown",jammer:active&&p.jammer,vault:active&&p.vault};
  return N()?N().options(base):base;
 }
 function pointsAround(){
  const pts=mergedPoints().filter(validPoint);
  const done=[...foundIds()];
  if(N()&&mapPosition&&M().valid(mapPosition)){
   const result=N().select(pts,mapPosition,nearbyConfig(),"",done);
   return {total:result.total,points:result.points};
  }
  if(N()&&aroundRadius===1500){
   const result=N().select(pts,null,{...nearbyConfig(),radius:1500},"",done);
   return {total:result.total,points:result.points};
  }
  // Fallback without the model: unfound points in radius, sorted by distance — no invented units.
  if(!mapPosition||!M()||!M().valid(mapPosition))return {total:0,points:[]};
  const rows=[];
  for(const p of pts){
   if(done.includes(p.id))continue;
   if(mapFilter!=="all"&&p.kind!==mapFilter)continue;
   const distance=Math.hypot(p.x-mapPosition.x,p.y-mapPosition.y);
   if(aroundRadius!==1500&&distance>aroundRadius)continue;
   rows.push({...p,distance});
  }
  rows.sort((a,b)=>a.distance-b.distance||a.name.localeCompare(b.name,"fr")||a.id.localeCompare(b.id));
  return {total:rows.length,points:rows.slice(0,200)};
 }

 function sheetHeights(){
  const sheet=$("around-sheet");
  const wrap=sheet&&sheet.parentElement;
  const h=wrap&&wrap.clientHeight?wrap.clientHeight:(window.innerHeight||800);
  return {peek:96,mid:Math.round(h*.44),full:Math.round(Math.min(h*.78,Math.max(140,h-8)))};
 }
 function applySheetHeight(px,animate,snapName){
  const sheet=$("around-sheet");
  if(!sheet)return;
  const wrap=sheet.parentElement;
  const s=sheetHeights();
  const max=(wrap&&wrap.clientHeight?wrap.clientHeight:window.innerHeight)-4;
  px=Math.max(s.peek,Math.min(max,Math.round(px)));
  sheet.style.transition=animate?"height .28s ease":"none";
  sheet.style.height=px+"px";
  if(snapName)sheet.dataset.snap=snapName;
  else{
   let n="custom",best=1e9;
   for(const k of ["peek","mid","full"]){const d=Math.abs(px-s[k]);if(d<best){best=d;n=k}}
   if(best<=48){px=s[n];sheet.style.height=px+"px";sheet.dataset.snap=n}
   else sheet.dataset.snap="custom";
  }

 }
 function applySheetSnap(name,animate){
  const s=sheetHeights();
  const n=s[name]!=null?name:"mid";
  applySheetHeight(s[n],animate!==false,n);
 }

 function viewName(name,point=null){
  const sheet=$("around-sheet");
  const nearbyOpen=name==="nearby";
  if(nearbyOpen)name="map";
  mapFocusPoint=name==="map"&&validPoint(point)&&point.confidence!=="withdrawn"?point:null;
  const focused=Boolean(mapFocusPoint);
  if(sheet)sheet.hidden=focused;
  $("map-filter-pills").hidden=focused;
  $("map-focus-controls").hidden=!focused;
  canvas?.setAttribute("aria-label",focused?"Carte de Leonida · "+mapFocusPoint.name:"Carte de Leonida. Touche pour indiquer où tu es.");
  document.querySelectorAll(".view").forEach(x=>x.hidden=x.id!=="view-"+name);
  if(nearbyOpen&&sheet)applySheetSnap("full");
  document.querySelectorAll("nav [data-view]").forEach(b=>{
   b.setAttribute("aria-current",String(nearbyOpen?b.dataset.view==="map":b.dataset.view===name));
  });
  if(name==="catalog")renderCatalog();
  if(name==="map"){
   if(mapFocusPoint)focus(mapFocusPoint);
   else{renderAround();renderFilterPills();renderRadii()}
   schedule();
  }
  if(name==="detail")renderDetail(detailPoint);
  if(name!=="detail")render();
  try{if(name==="home"||name==="catalog"||name==="part"||name==="goals")window.scrollTo({top:0,behavior:"instant"})}catch{}
 }

 function recountFound(){
  const done=foundIds();
  const pts=mergedPoints();
  if(pts.length){
   const byKind=Object.create(null);
   let found=0;
   for(const pt of pts){
    if(!pt||typeof pt.kind!=="string")continue;
    if(!byKind[pt.kind])byKind[pt.kind]={total:0,found:0};
    byKind[pt.kind].total++;
    if(done.has(pt.id)){byKind[pt.kind].found++;found++}
   }
   coverage={...coverage,total:pts.length,found,byKind,classified:true};
   return;
  }
  const byKind=Object.create(null);
  for(const k of Object.keys(coverage.groups||{}))byKind[k]={total:Number(coverage.groups[k])||0,found:0};
  coverage={...coverage,found:0,byKind,classified:false};
 }
 function refreshProgress(){recountFound();renderCoverage();renderCatalog();renderAround();schedule();syncPlayerCard()}

 async function loadCoverage(){
  try{
   const rel=await fetch("/release.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
   const rawGroups=rel?.catalogue?.groups||{};
   const groups=Object.fromEntries(HOME_KINDS.map(k=>[k.kind,Number(rawGroups[k.kind])||0]));
   const total=Object.values(groups).reduce((a,b)=>a+b,0);
   catalogPoints=[];landmarkPoints=[];
   try{
    const cat=await fetch("/activity-catalog.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(cat&&Array.isArray(cat.points))catalogPoints=cat.points.filter(pt=>pt&&typeof pt.id==="string"&&typeof pt.name==="string");
   }catch{}
   try{
    const land=await fetch("/landmark-catalog.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(land&&Array.isArray(land.points))landmarkPoints=land.points.filter(pt=>pt&&typeof pt.id==="string"&&typeof pt.name==="string");
   }catch{}
   mediaById=Object.create(null);
   try{
    const media=await fetch("/media-catalog.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(media&&media.version===1&&media.items&&typeof media.items==="object"){
     for(const [id,rows] of Object.entries(media.items)){
      if(!Array.isArray(rows))continue;
      const shot=rows.find(r=>r&&typeof r.thumb==="string"&&MEDIA_PATH.test(r.thumb));
      if(shot)mediaById[id]={thumb:shot.thumb,image:typeof shot.image==="string"&&MEDIA_PATH.test(shot.image)?shot.image:shot.thumb,attribution:typeof shot.attribution==="string"?shot.attribution.slice(0,240):"",caption:typeof shot.caption==="string"?shot.caption.slice(0,180):"",source:typeof shot.source==="string"?shot.source:"",license:typeof shot.license==="string"?shot.license:""};
     }
    }
   }catch{}
   coverage={total:Number.isFinite(total)?total:0,groups,found:0,byKind:Object.create(null),ready:true,classified:Boolean(catalogPoints.length),source:rel?"release":null};
   for(const k of Object.keys(groups))coverage.byKind[k]={total:Number(groups[k])||0,found:0};
   recountFound();verifyCalibration();
  }catch{
   coverage={total:0,groups:{},found:0,byKind:{},ready:true,classified:false,source:null};
  }
  renderCoverage();renderCatalog();renderAround();renderFilterPills();schedule();
 }
 let calibrationOk=false;
 function verifyCalibration(){
  const Neon=window.LeonidaNeon;
  if(!Neon||!geography||!Array.isArray(geography.labels)||!mergedPoints().length)return;
  const report=Neon.calibrate(geography.labels,allMergedPoints().filter(validPoint));
  calibrationOk=report.ok===true;
  if(!calibrationOk)atlasFrame=null;
  syncStyleToggle();
 }
 function loadGeography(){
  fetch("/geography.json",{cache:"force-cache"}).then(r=>{if(!r.ok)throw Error("geography");return r.json()}).then(d=>{
   if(d.version!==1||!Array.isArray(d.land)||!d.roads)throw Error("geography");
   geography=d;verifyCalibration();if(!mapFocusPoint){if(mapPosition)focus(mapPosition);else overview()}schedule();
  }).catch(()=>{syncStyleToggle();schedule()});
 }
 function syncStyleToggle(){
  const attr=$("map-attrib");
  if(attr)attr.textContent="Néon LEONIDA · géométrie Open GTA 6 Map (CC BY 4.0)";
 }

 function renderCoverage(){
  const caption=$("coverage-caption"),line=$("coverage-bar-line"),percentEl=$("coverage-percent");
  if(!caption)return;
  if(!coverage.ready||!coverage.total){caption.textContent=coverage.found?fmt(coverage.found)+" / —":"— / —";if(line)line.style.width="0%";return}
  const pct=Math.min(100,Math.round(coverage.found/coverage.total*100));
  caption.textContent=fmt(coverage.found)+" / "+fmt(coverage.total);
  if(line)line.style.width=pct+"%";
  if(percentEl)percentEl.textContent=pct+" %";
  if($("dashboard-progress"))$("dashboard-progress").textContent=caption.textContent+" · "+pct+" %";
  if($("dashboard-progress-bar"))$("dashboard-progress-bar").value=pct;
  for(const row of HOME_KINDS){
   const el=document.querySelector('[data-count-for="'+row.kind+'"]');
   const card=document.querySelector('.home-category[data-kind="'+row.kind+'"]');
   const info=coverage.byKind[row.kind];
   if(el){
    if(!info||!info.total)el.textContent="Catalogue";
    else if(coverage.classified)el.textContent=fmt(info.found)+" / "+fmt(info.total);
    else el.textContent=fmt(info.total)+" références";
   }
   if(card)card.classList.toggle("is-complete",Boolean(info&&coverage.classified&&info.total&&info.found>=info.total));
  }
  syncPlayerCard();
 }
 function syncPlayerCard(){
  const av=$("player-avatar"),pct=$("player-percent");
  const name=(state.profile.gamertag||"L").trim();
  if(av)av.textContent=(name.replace(/[^A-Za-z0-9À-ÿ]/g,"")||"L").slice(0,2).toUpperCase();
  if(pct)pct.textContent=coverage.total?Math.min(100,Math.round(coverage.found/coverage.total*100))+" %":"—";
  document.querySelectorAll("#player-platforms button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.platform===state.profile.platform)));
  document.querySelectorAll("#chapter-frieze button").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.chapter||"")===(state.profile.chapter?String(state.profile.chapter):""))));
  for(const id of ["cutter","jammer","vault"]){
   const tile=$("equip-"+id),on=state.profile[id]===true;
   if(tile){tile.classList.toggle("is-on",on);const st=tile.querySelector(".equip-state");if(st)st.textContent=on?"Obtenu":"Non obtenu"}
  }
 }

 function iconSvg(name){
  const paths={
   all:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
   secrets:'<path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="6" y="11" width="12" height="9" rx="2"/>',
   weapons:'<path d="M5 19l10-10 3 3-10 10H5v-3z"/><path d="M14 8l2-2 3 3-2 2"/>',
   collectibles:'<path d="M12 4l7 4v8l-7 4-7-4V8l7-4z"/>',collection:'<path d="M12 4l7 4v8l-7 4-7-4V8l7-4z"/>',
   activities:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
   vehicles:'<path d="M5 16l2-7h10l2 7"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/>',
   atm:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>',money:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>'
  };
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("aria-hidden","true");
  svg.innerHTML=paths[name]||paths.all;
  return svg;
 }
 function renderFilterPills(){
  const bar=$("map-filter-pills");if(!bar)return;
  if(!bar.dataset.ready){
   bar.replaceChildren();
   const rows=[{kind:"all",label:"Tous"},...HOME_KINDS.map(k=>({kind:k.kind,label:k.label}))];
   for(const row of rows){
    const b=document.createElement("button");b.type="button";b.dataset.kind=row.kind;b.setAttribute("role","tab");
    b.append(iconSvg(row.kind),document.createTextNode(row.label));
    b.addEventListener("click",()=>{mapFilter=row.kind;persistMapPrefs();renderFilterPills();renderAround();schedule()});
    bar.append(b);
   }
   bar.dataset.ready="1";
  }
  bar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kind===mapFilter)));
 }
 function renderRadii(){
  const bar=$("around-radii");if(!bar)return;
  if(!bar.dataset.ready){
   bar.replaceChildren();
   for(const r of RADII){
    const b=document.createElement("button");b.type="button";b.dataset.radius=String(r);b.textContent=RADIUS_LABELS[r];
    b.addEventListener("click",()=>{aroundRadius=r;persistMapPrefs();renderRadii();renderAround();schedule()});
    bar.append(b);
   }
   bar.dataset.ready="1";
  }
  bar.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.radius)===aroundRadius)));
 }
 function positionGroups(){
  const groups=new Map();
  for(const p of mergedPoints()){
   if(!validPoint(p)||!p.area)continue;
   const parts=String(p.area).split(", ").map(s=>s.trim()).filter(Boolean);
   for(let i=0;i<parts.length;i++){
    const name=parts.slice(i).join(", ");
    if(name==="Leonida"||name.includes("?"))continue;
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(p);
   }
  }
  const list=[];
  for(const [name,ps] of groups){
   if(ps.length<2)continue;
   const x=ps.reduce((a,p)=>a+p.x,0)/ps.length,y=ps.reduce((a,p)=>a+p.y,0)/ps.length;
   const nearest=ps.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a);
   list.push({id:"area:"+name,name,x:nearest.x,y:nearest.y,approximate:true});
  }
  return list.sort((a,b)=>a.name.localeCompare(b.name,"fr"));
 }
 function setPosition(x,y,label,approximate){
  if(!M()||!M().valid({x,y}))return;
  mapPosition={x,y,at:stamp(),...(label?{label:String(label).slice(0,180),approximate:true}:{})};
  persistMapPrefs();
  focus(mapPosition);
  const sheet=$("around-sheet");if(sheet&&(sheet.dataset.snap==="peek"||sheet.getBoundingClientRect().height<=sheetHeights().peek+24)){applySheetSnap("mid")}
  renderAround();schedule();
 }
 function mediaFor(pt){
  if(!pt)return null;
  for(const id of [pt.id,...(pt.aliasIds||[])]){if(mediaById[id])return mediaById[id]}
  return null;
 }
 function thumbFor(pt,large){
  const media=mediaFor(pt);
  if(media){
   const img=document.createElement("img");img.className=large?"detail-photo":"catalog-thumb";img.src=large?(media.image||media.thumb):media.thumb;img.alt=media.caption||pt.name||"";
   if(media.attribution)img.title=media.attribution;
   return img;
  }
  const ph=document.createElement("div");ph.className=(large?"detail-photo ":"")+"catalog-thumb placeholder";
  ph.setAttribute("role","img");ph.setAttribute("aria-label","Pas de photo");
  const badge=document.createElement("span");badge.className="no-photo-badge";badge.textContent="Pas de photo";
  ph.append(badge);
  return ph;
 }
 function subtitleFor(pt){
  const bits=[];
  if(pt.label)bits.push(pt.label);
  else if(KIND_LABELS[pt.kind])bits.push(KIND_LABELS[pt.kind]);
  if(pt.area)bits.push(pt.area);
  return bits.join(" · ");
 }
 function actionButton(kind,label,on){
  const b=document.createElement("button");b.type="button";b.className="catalog-act catalog-"+kind;b.setAttribute("aria-label",label);b.setAttribute("aria-pressed",String(on));
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill",on?"currentColor":"none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","2");svg.setAttribute("aria-hidden","true");
  svg.innerHTML=kind==="mark"?'<path d="M5 13l4 4L19 7"/>':'<path d="M12 4l2.3 5.4L20 10.3l-4.3 3.8L16.9 20 12 16.8 7.1 20l1.2-5.9L4 10.3l5.7-.9z"/>';
  b.append(svg);return b;
 }
 function renderItemRow(pt,done,fav,opts){
  const row=document.createElement("article");row.className="catalog-row"+(done?" is-done":"")+(fav?" is-fav":"");row.dataset.id=pt.id;
  const body=document.createElement("button");body.type="button";body.style.cssText="all:unset;display:block;min-width:0;cursor:pointer";
  const title=document.createElement("b");title.textContent=pt.name;
  const meta=document.createElement("small");meta.textContent=subtitleFor(pt);
  body.append(title,meta);
  body.addEventListener("click",()=>openDetail(pt,opts&&opts.from||"home"));
  const mark=actionButton("mark",done?"Retirer le marqueur trouvé":"Marquer comme trouvé",done);
  const star=actionButton("star",fav?"Retirer des favoris":"Ajouter aux favoris",fav);
  mark.addEventListener("click",e=>{e.stopPropagation();toggleRecord("progress",pt.id,!done)});
  star.addEventListener("click",e=>{e.stopPropagation();toggleRecord("favorites",pt.id,!fav)});
  row.append(thumbFor(pt),body,mark,star);
  return row;
 }
 function renderAround(){
  const list=$("around-list"),status=$("around-status");
  if(!list)return;
  renderRadii();
  list.replaceChildren();
  if(!mapPosition||!M()||!M().valid(mapPosition)){
   if(status)status.textContent="Touche la carte pour indiquer où tu es";
   const e=document.createElement("div");e.className="empty";e.textContent="Choisis un point sur la carte, ou cherche un lieu.";list.append(e);return;
  }
  const label=mapPosition.label?mapPosition.label:"Position sur la carte";
  const result=pointsAround();
  if(status)status.textContent=fmt(result.total)+" à faire · "+label;
  if(!result.points.length){const e=document.createElement("div");e.className="empty";e.textContent=aroundRadius===1500?"Rien à faire dans ce filtre.":"Rien dans ce rayon. Essaie un rayon plus large.";list.append(e);return}
  const fav=favoriteIds();
  for(const pt of result.points)list.append(renderItemRow(pt,false,fav.has(pt.id),{from:"home"}));
  if(result.total>result.points.length){const e=document.createElement("div");e.className="empty";e.textContent=fmt(result.total-result.points.length)+" autres dans ce rayon.";list.append(e)}
 }
 function renderPlaceSuggest(query){
  const box=$("around-suggest");if(!box)return;
  const q=fold(query);
  if(!q){box.hidden=true;box.replaceChildren();return}
  const areas=positionGroups().filter(a=>fold(a.name).includes(q)).slice(0,6);
  const places=mergedPoints().filter(p=>validPoint(p)&&(fold(p.name).includes(q)||fold(p.area||"").includes(q))).sort((a,b)=>a.name.localeCompare(b.name,"fr")).slice(0,8);
  box.replaceChildren();
  const add=(row,kind)=>{
   const b=document.createElement("button");b.type="button";
   b.textContent=row.name+(row.area?" · "+row.area:kind==="area"?" · quartier":"");
   b.addEventListener("click",()=>{setPosition(row.x,row.y,row.name,true);box.hidden=true;$("around-search").value="";});
   box.append(b);
  };
  areas.forEach(a=>add(a,"area"));
  places.forEach(p=>add(p,"place"));
  box.hidden=!box.childElementCount;
 }

 function chipRows(){
  const favorites=favoriteIds(),fav=mergedPoints().filter(p=>favorites.has(p.id)).length;
  const rows=[{kind:"all",label:"Tous",total:coverage.total},{kind:"favorites",label:"Favoris",total:fav}];
  for(const k of HOME_KINDS)rows.push({kind:k.kind,label:k.label,total:coverage.byKind[k.kind]?.total||0});
  return rows;
 }
 function filteredPoints(){
  const query=fold(($("catalog-search")?.value||"").trim());
  const done=foundIds(),fav=favoriteIds();
  return mergedPoints().filter(pt=>{
   if(!pt||typeof pt.name!=="string")return false;
   if(catalogFilter==="favorites"){if(!fav.has(pt.id))return false}
   else if(catalogFilter!=="all"&&pt.kind!==catalogFilter)return false;
   if(!query)return true;
   return fold([pt.name,pt.label,pt.area,KIND_LABELS[pt.kind]||""].join(" ")).includes(query);
  }).sort((a,b)=>a.name.localeCompare(b.name,"fr")||a.id.localeCompare(b.id));
 }
 function renderCatalog(){
  const list=$("catalog-list"),chips=$("catalog-chips"),search=($("catalog-search")?.value||"").trim();
  if(!list||!chips)return;
  const rows=chipRows();
  chips.replaceChildren();
  for(const row of rows){
   const b=document.createElement("button");b.type="button";b.dataset.kind=row.kind;
   b.setAttribute("aria-pressed",String(row.kind===catalogFilter));
   b.textContent=row.label+(row.kind==="favorites"||row.total?" ("+fmt(row.total||0)+")":"");
   b.addEventListener("click",()=>{catalogFilter=row.kind;catalogLimit=PAGE;renderCatalog()});
   chips.append(b);
  }
  list.replaceChildren();
  const sub=$("catalog-subtitle");
  if(!coverage.ready){if(sub)sub.textContent="Chargement…";return}
  const source=mergedPoints();
  if(!source.length){if(sub)sub.textContent=coverage.total?fmt(coverage.total)+" références dans le catalogue publié.":"";return}
  const visible=filteredPoints();
  if(sub)sub.textContent=fmt(visible.length)+" fiche"+(visible.length>1?"s":"");
  if(!visible.length){const e=document.createElement("div");e.className="empty";e.textContent="Aucune fiche ne correspond.";list.append(e);return}
  const done=foundIds(),fav=favoriteIds();
  const page=visible.slice(0,catalogLimit);
  for(const pt of page)list.append(renderItemRow(pt,done.has(pt.id),fav.has(pt.id),{from:"catalog"}));
  if(visible.length>page.length){
   const more=document.createElement("button");more.type="button";more.className="btn catalog-more";more.textContent="Afficher plus · "+fmt(visible.length-page.length)+" restantes";
   more.addEventListener("click",()=>{catalogLimit+=PAGE;renderCatalog()});
   list.append(more);
  }
 }

 function openDetail(pt,from){detailPoint=pt;detailReturn=from==="home"?"map":from||"map";viewName("detail")}
 function closeDetail(){const back=detailReturn||"map";detailPoint=null;viewName(back)}
 function renderDetail(pt){
  const card=$("detail-card");if(!card)return;
  card.replaceChildren();
  if(!pt){closeDetail();return}
  const back=document.createElement("button");back.type="button";back.className="btn small detail-back";back.textContent="Retour";back.addEventListener("click",closeDetail);
  const photo=thumbFor(pt,true);
  const heading=document.createElement("div");heading.className="detail-heading";
  const h=document.createElement("h2");h.textContent=pt.name;heading.append(h);
  const star=actionButton("star",isFav(pt.id)?"Retirer des favoris":"Ajouter aux favoris",isFav(pt.id));
  star.addEventListener("click",()=>toggleRecord("favorites",pt.id,!isFav(pt.id)));
  heading.append(star);
  const chips=document.createElement("div");chips.className="detail-chips";
  for(const label of [KIND_LABELS[pt.kind],pt.label,pt.area].filter(Boolean)){
   const c=document.createElement("span");c.className="tag";c.textContent=label;chips.append(c);
  }
  const actions=document.createElement("div");actions.className="detail-actions";
  const mark=document.createElement("button");mark.type="button";mark.className="btn primary";mark.textContent=isDone(pt.id)?"Marquer non trouvé":"Trouvé";
  mark.addEventListener("click",()=>toggleRecord("progress",pt.id,!isDone(pt.id)));
  actions.append(mark);
  const section=document.createElement("section");section.className="detail-section";
  const sh=document.createElement("h3");sh.textContent="Description";
  const desc=document.createElement("p");
  const guide=window.LeonidaGuide.guide(pt,N(),nearbyConfig(),isDone(pt.id));
  desc.textContent=guide.french||guide.original||guide.summary;
  section.append(sh,desc);
  const provenance=document.createElement("small");provenance.className="muted";provenance.textContent=guide.french||guide.original?"Informations de la source communautaire, non vérifiées en jeu.":"Résumé du repère ; détails de jeu non documentés.";section.append(provenance);
  for(const [url,label] of [[guide.vehicleSource,"Guide du véhicule — GTABase"],[guide.vehicleExtraSource,"Guide d’accès — GoBlink"],[guide.reserveSource,"Guide complémentaire — GTABase"],[guide.billboardSource,"Guide WAiNK — PowerPyx"],[guide.wrestlingSource,"Guide de récupération — LeonidaGuide"]]){if(url){const link=document.createElement("a");link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.textContent=label;section.append(document.createElement("br"),link);}}
  if(guide.cardSource){const link=document.createElement("a");link.href=guide.cardSource;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Guide de récupération — PowerPyx";section.append(document.createElement("br"),link);}

  if(guide.supplement){const extra=document.createElement("details");extra.className="detail-source-note";const title=document.createElement("summary");title.textContent="Complément MyGTA6Map";const text=document.createElement("p");text.textContent=guide.supplement.text;const caution=document.createElement("small");caution.textContent="Correspondance par nom, catégorie et secteur ; indications non vérifiées en jeu, à confronter à la source principale.";const link=document.createElement("a");link.href=guide.supplement.url;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Consulter la source";extra.append(title,text,caution,document.createElement("br"),link);section.append(extra)}
  const objective=document.createElement("section");objective.className="detail-section guide-objective";
  const oh=document.createElement("h3");oh.textContent="Mon objectif";
  const op=document.createElement("p");op.textContent=guide.objective;
  const os=document.createElement("small");os.textContent=guide.objectiveStatus+" · Suggestion LEONIDA";objective.append(oh,op,os);
  const noteSection=document.createElement("section");noteSection.className="detail-section";
  const nh=document.createElement("h3");nh.textContent="Mes notes";
  const note=document.createElement("textarea");note.maxLength=1000;note.rows=3;note.setAttribute("aria-label","Note personnelle");note.placeholder="Ajoute tes observations…";note.value=personal()?.notes?.[pt.id]?.value||"";
  const saveNote=document.createElement("button");saveNote.type="button";saveNote.className="btn small";saveNote.textContent="Enregistrer ma note";
  const noteStatus=document.createElement("small");noteStatus.setAttribute("role","status");saveNote.addEventListener("click",()=>{const ok=mutatePersonal(s=>{s.notes[pt.id]={value:note.value.trim(),at:stamp()}});noteStatus.textContent=ok?"Note enregistrée.":"Enregistrement impossible."});noteSection.append(nh,note,saveNote,noteStatus);
  if(validPoint(pt)&&pt.confidence!=="withdrawn"){
   const mapButton=document.createElement("button");mapButton.type="button";mapButton.className="btn";mapButton.textContent="Voir sur la carte";mapButton.addEventListener("click",()=>{viewName("map",pt);$("map-show-all").focus()});actions.append(mapButton);
  }
  const gridWrap=document.createElement("section");gridWrap.className="detail-section";
  const gh=document.createElement("h3");gh.textContent="Caractéristiques";
  const grid=document.createElement("div");grid.className="detail-grid";
  const facts=[["Catégorie",N()?.types?.[pt.kind]||KIND_LABELS[pt.kind]||""],["Type",pt.label||""],["Zone",pt.area||""],["Accès",guide.access.reason]];
  if(Number.isFinite(pt.gain_min)&&Number.isFinite(pt.gain_max)&&pt.gain_min>0)facts.push(["Gain documenté",fmt(pt.gain_min)+" – "+fmt(pt.gain_max)]);
  if(pt.requirement)facts.push(["Prérequis",({jammer:"Brouilleur de marquage",vault_unlock:"Accès au coffre et brouilleur"})[pt.requirement]||String(pt.requirement)]);
  for(const [k,v] of facts){
   if(!v)continue;
   const cell=document.createElement("div");
   const dt=document.createElement("dt");dt.textContent=k;
   const dd=document.createElement("dd");dd.textContent=v;
   cell.append(dt,dd);grid.append(cell);
  }
  gridWrap.append(gh,grid);
  const cred=document.createElement("div");cred.className="detail-credits";
  const media=mediaFor(pt);
  if(media){
   cred.append(document.createTextNode([media.caption,media.attribution,media.license].filter(Boolean).join(" · ")));
   if(media.source){try{const u=new URL(media.source);if(u.protocol==="https:"){const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=" Source";cred.append(a)}}catch{}}
  }else if(pt.source){cred.textContent="Source : "+pt.source}
  const photoLabel=document.createElement("small");
  photoLabel.className="muted";
  const mediaCaption=mediaFor(pt)?.caption||"";
  if(mediaCaption.startsWith("Photo de repérage — "))photoLabel.textContent="Photo de repérage : accès ou environnement utile";
  else if(mediaCaption.startsWith("Photo de l’objet — "))photoLabel.textContent="Photo de l’objet";
  else if(mediaCaption.startsWith("Visuel du véhicule — "))photoLabel.textContent="Visuel de référence : emplacement non représenté";
  else photoLabel.hidden=true;
  card.append(back,photo,photoLabel,heading,chips,actions,objective,section,grid.children.length?gridWrap:document.createTextNode(""),noteSection,cred);
 }

 /* —— Carte vectorielle : rendu néon LEONIDA, atlas historique en repli. —— */
 function size(){return canvas?[canvas.clientWidth,canvas.clientHeight]:[0,0]}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw()})}}
 function overview(){const [w,h]=size();if(!w||!h)return;view={x:400.25,y:488.315,scale:Math.min(Math.max(1,w-28)/378,Math.max(1,h-28)/547)};schedule()}
 let viewAnim=null;
 function animateTo(target){
  if(!M())return;
  const [w,h]=size(),to=M().constrain(target,w,h),from={...view},t0=performance.now(),dur=280;
  if(viewAnim)cancelAnimationFrame(viewAnim);
  const step=now=>{
   const t=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-t,3);
   view={x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,scale:from.scale+(to.scale-from.scale)*e};
   schedule();
   if(t<1)viewAnim=requestAnimationFrame(step);else viewAnim=null;
  };
  viewAnim=requestAnimationFrame(step);
 }
 function focus(p){if(!p||!M()||!M().valid(p))return;animateTo({x:p.x,y:p.y,scale:Math.max(view.scale,4)})}
 function zoom(f,x,y){if(!M())return;const [w,h]=size();view=M().constrain(M().zoomAt(view,w,h,x??w/2,y??h/2,f,Math.min(w,h)/1200,64),w,h);schedule()}
 function local(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 function activeRenderer(){
  if(window.LeonidaNeon)return window.LeonidaNeon;
  return G();
 }
 function drawAtlas(w,h,ratio){
  if(!geography)return false;
  const renderer=activeRenderer();if(!renderer||!renderer.draw)return false;
  const theme=state.theme==="light"?"light":"dark",pad=72,styleId=renderer===window.LeonidaNeon?"neon":"vector";
  let frame=atlasFrame;
  const matching=frame&&frame.atlas===geography&&frame.theme===theme&&frame.styleId===styleId&&frame.dpr===ratio&&frame.viewportW===w&&frame.viewportH===h;
  const exact=matching&&frame.x===view.x&&frame.y===view.y&&frame.scale===view.scale;
  let transform=matching&&G()&&G().rasterTransform?G().rasterTransform(frame,view,w,h):null;
  const preview=transform&&transform.covered&&transform.ratio>=.8&&transform.ratio<=1.65&&!atlasRefine;
  if(!exact&&!preview){
   clearTimeout(atlasSettle);atlasSettle=null;atlasRefine=false;
   const width=w+pad*2,height=h+pad*2,bitmap=frame?.bitmap||document.createElement("canvas");
   bitmap.width=Math.round(width*ratio);bitmap.height=Math.round(height*ratio);
   const target=bitmap.getContext("2d");if(!target)return false;
   target.setTransform(ratio,0,0,ratio,0,0);
   try{renderer.draw(target,geography,view,width,height,theme)}
   catch(err){
    if(renderer!==G()&&G()&&G().draw){
     try{G().draw(target,geography,view,width,height,theme)}catch{return false}
    }else return false;
   }
   atlasFrame=frame={atlas:geography,theme,styleId,dpr:ratio,viewportW:w,viewportH:h,bitmap,width,height,...view};
   transform=G()&&G().rasterTransform?G().rasterTransform(frame,view,w,h):{x: -72, y: -72, w: width, h: height, covered:true, ratio:1};
  }else if(!exact){
   clearTimeout(atlasSettle);
   atlasSettle=setTimeout(()=>{atlasRefine=true;atlasSettle=null;schedule()},120);
  }else if(atlasRefine)atlasRefine=false;
  if(frame&&transform){ctx.drawImage(frame.bitmap,transform.x,transform.y,transform.w,transform.h);return true}
  return false;
 }
 function drawMarkers(w,h){
  markerHits=[];
  if(!M())return;
  const done=foundIds(),visible=[];
  for(const p of mapFocusPoint?[mapFocusPoint]:mergedPoints()){
   if(!validPoint(p)||p.confidence==="withdrawn")continue;
   if(!mapFocusPoint&&mapFilter!=="all"&&p.kind!==mapFilter)continue;
   const a=M().screenAt(view,w,h,p);
   if(a.x<-16||a.x>w+16||a.y<-16||a.y>h+16)continue;
   visible.push(p);
  }
  const cell=window.LeonidaNeon?window.LeonidaNeon.clusterCell(view.scale):(view.scale<1.2?42:view.scale<2.4?28:0);
  const groups=window.LeonidaNeon?window.LeonidaNeon.cluster(visible,p=>M().screenAt(view,w,h,p),cell):visible.map(p=>{const a=M().screenAt(view,w,h,p);return {type:"point",point:p,x:a.x,y:a.y}});
  for(const g of groups){
   if(g.type==="cluster"){
    const r=14+Math.min(10,Math.log2(g.count));
    ctx.beginPath();ctx.arc(g.x,g.y,r+4,0,Math.PI*2);ctx.fillStyle="#fa4ba733";ctx.fill();
    ctx.beginPath();ctx.arc(g.x,g.y,r,0,Math.PI*2);ctx.fillStyle="#1a0a28";ctx.fill();ctx.strokeStyle="#fa4ba7";ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle="#f7f2fb";ctx.font="700 11px Inter,system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(String(g.count),g.x,g.y);
    markerHits.push({x:g.x,y:g.y,r:r+8,type:"cluster",cx:g.cx,cy:g.cy,count:g.count,points:g.points});
   }else{
    const p=g.point,a={x:g.x,y:g.y},color=COLORS[p.kind]||"#618db6",r=mapPosition&&Math.hypot(p.x-mapPosition.x,p.y-mapPosition.y)<=aroundRadius?10:8,on=done.has(p.id);
    if(window.LeonidaNeon&&window.LeonidaNeon.drawMarker)window.LeonidaNeon.drawMarker(ctx,p.kind,a.x,a.y,r,color,on);
    else{
     ctx.beginPath();ctx.arc(a.x,a.y,r,0,Math.PI*2);
     ctx.fillStyle=on?"#00e58a":color;ctx.globalAlpha=on?.55:.9;ctx.fill();ctx.globalAlpha=1;
     ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.stroke();
    }
    markerHits.push({x:a.x,y:a.y,r:r+8,type:"point",point:p});
   }
  }
  if(!mapFocusPoint&&mapPosition&&M().valid(mapPosition)){
   const a=M().screenAt(view,w,h,mapPosition);
   ctx.beginPath();ctx.arc(a.x,a.y,aroundRadius===1500?0:aroundRadius*view.scale,0,Math.PI*2);
   ctx.strokeStyle="#fa4ba788";ctx.lineWidth=2;if(aroundRadius!==1500)ctx.stroke();
   ctx.beginPath();ctx.arc(a.x,a.y,9,0,Math.PI*2);ctx.fillStyle="#fa4ba7";ctx.fill();
   ctx.beginPath();ctx.arc(a.x,a.y,4,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
  }
 }
 function draw(){
  if(!canvas||!ctx||!M())return;
  const [w,h]=size();if(!w||!h)return;
  const ratio=Math.min(2,window.devicePixelRatio||1);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle="#001018";ctx.fillRect(0,0,w,h);
  try{
   if(!drawAtlas(w,h,ratio)&&!geography){
    ctx.fillStyle="#d4d7e3";ctx.font="14px Inter,system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText("Chargement de la carte…",w/2,h/2);
   }
   drawMarkers(w,h);
  }catch(err){
   ctx.fillStyle="#d4d7e3";ctx.font="13px Inter,system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
   ctx.fillText("La carte n’a pas pu être dessinée.",w/2,h/2);
  }
 }
 function hitMarker(x,y){
  let best=null,bestD=Infinity;
  for(const h of markerHits){const d=Math.hypot(h.x-x,h.y-y);if(d<=h.r&&d<bestD){best=h;bestD=d}}
  return best;
 }
 function bindMap(){
  if(!canvas||!M())return;
  canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;if(!pointers.size)dragged=false;pointers.set(e.pointerId,local(e));starts.set(e.pointerId,local(e));if(pointers.size>1)dragged=true;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{
   if(!pointers.has(e.pointerId))return;
   const old=pointers.get(e.pointerId),p=local(e),s=starts.get(e.pointerId);
   if(Math.hypot(p[0]-s[0],p[1]-s[1])>5)dragged=true;
   if(pointers.size===2){
    const other=[...pointers].find(([id])=>id!==e.pointerId)[1];
    const a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(p[0]-other[0],p[1]-other[1]);
    if(a>2&&b>2)zoom(b/a,(old[0]+other[0])/2,(old[1]+other[1])/2);
    view.x-=(p[0]-old[0])/2/view.scale;view.y-=(p[1]-old[1])/2/view.scale;
   }else if(pointers.size===1&&dragged){view.x-=(p[0]-old[0])/view.scale;view.y-=(p[1]-old[1])/view.scale}
   view=M().constrain(view,...size());pointers.set(e.pointerId,p);schedule();
  });
  canvas.addEventListener("pointerup",e=>{
   if(!pointers.has(e.pointerId))return;
   const p=local(e);
   if(!dragged&&pointers.size===1){
    const hit=hitMarker(...p);
    if(hit&&hit.type==="cluster")animateTo({x:hit.cx,y:hit.cy,scale:Math.min(64,Math.max(view.scale*2.2,3))});
    else if(hit&&hit.point)openDetail(hit.point,"home");
    else if(!mapFocusPoint){const q=M().worldAt(view,...size(),...p);if(M().valid(q))setPosition(q.x,q.y,null,false)}
   }
   pointers.delete(e.pointerId);starts.delete(e.pointerId);
  });
  canvas.addEventListener("pointercancel",e=>{pointers.delete(e.pointerId);starts.delete(e.pointerId);dragged=true});
  canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-Math.max(-500,Math.min(500,e.deltaY))*.0015),...local(e))},{passive:false});
  let mapSized=false;
  new ResizeObserver(()=>{
   const [w,h]=size();
   if(!mapSized&&w&&h){mapSized=true;if(mapPosition||mapFocusPoint)schedule();else overview()}
   else schedule();
  }).observe(canvas);
 }

 function bindSheet(){
  const handle=$("around-handle"),sheet=$("around-sheet");
  if(!handle||!sheet)return;
  const head=sheet.querySelector(".around-head");
  const cycle={peek:"mid",mid:"full",full:"peek"};
  let dragging=false,moved=false,startY=0,startH=0,pointerId=null;
  const onDown=e=>{
   if(e.pointerType==="mouse"&&e.button!==0)return;
   if(e.target.closest("input,textarea,a,button:not(#around-handle)"))return;
   dragging=true;moved=false;startY=e.clientY;startH=sheet.getBoundingClientRect().height;pointerId=e.pointerId;
   try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
   sheet.style.transition="none";
   e.preventDefault();
  };
  const onMove=e=>{
   if(!dragging||e.pointerId!==pointerId)return;
   const dy=startY-e.clientY;
   if(Math.abs(dy)>6)moved=true;
   if(moved)applySheetHeight(startH+dy,false);
  };
  const onUp=e=>{
   if(!dragging||(e.pointerId!==pointerId&&e.type!=="pointercancel"))return;
   dragging=false;
   const h=startH+(startY-e.clientY);
   if(!moved)applySheetSnap(cycle[sheet.dataset.snap]||"mid",true);
   else{
    const s=sheetHeights();
    const snaps=[["peek",s.peek],["mid",s.mid],["full",s.full]];
    let nearest=snaps[0],best=1e9;
    for(const item of snaps){const d=Math.abs(h-item[1]);if(d<best){best=d;nearest=item}}
    if(best<=48)applySheetSnap(nearest[0],true);
    else applySheetHeight(h,true);
   }
   pointerId=null;
  };
  for(const el of [handle,head].filter(Boolean)){
   el.addEventListener("pointerdown",onDown,{passive:false});
   el.addEventListener("pointermove",onMove);
   el.addEventListener("pointerup",onUp);
   el.addEventListener("pointercancel",onUp);
  }
  $("around-search")?.addEventListener("input",e=>renderPlaceSuggest(e.target.value));

  applySheetSnap(sheet.dataset.snap||"mid",false);
 }

 document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>viewName(b.dataset.view)));
 $("map-show-all")?.addEventListener("click",()=>{viewName("map");canvas?.focus()});
 document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{
   if(b.closest("#view-home")&&b.dataset.kind){catalogFilter=b.dataset.kind;catalogLimit=PAGE;viewName("catalog");$("catalog-list")?.scrollIntoView({block:"start",behavior:"smooth"});return}
  if(b.dataset.kind){mapFilter=b.dataset.kind;persistMapPrefs();viewName("map")}
 }));
 $("catalog-search")?.addEventListener("input",()=>{catalogLimit=PAGE;renderCatalog()});
 $("shortcut-favorites")?.addEventListener("click",()=>{catalogFilter="favorites";catalogLimit=PAGE;viewName("catalog")});
 $("shortcut-notes")?.addEventListener("click",()=>viewName("goals"));
 $("shortcut-backup")?.addEventListener("click",()=>{viewName("part");$("export-data")?.closest("details")?.setAttribute("open","");$("export-data")?.scrollIntoView({block:"center"})});
 $("shortcut-theme")?.addEventListener("click",()=>{state.theme=state.theme==="light"?"dark":"light";save();persistMapPrefs();schedule()});


 function writeProfile(){
  state.profile.platform=$("platform").value;
  state.profile.gamertag=$("gamertag").value.trim();
  state.profile.chapter=Number($("chapter").value)||0;
  state.profile.saveName=$("save-name").value.trim();
  state.profile.cutter=$("cutter").checked;
  state.profile.jammer=$("jammer").checked;
  state.profile.vault=$("vault").checked;
  save();
  $("part-status").textContent="Enregistré sur cet appareil.";
  renderAround();schedule();
 }
 function bindProfile(){
  for(const id of ["platform","gamertag","chapter","save-name","cutter","jammer","vault"]){$(id)?.addEventListener("change",writeProfile);$(id)?.addEventListener("input",()=>{if(id==="gamertag"||id==="save-name"){/* live avatar */}syncPlayerCard()})}
  $("gamertag")?.addEventListener("change",writeProfile);
  document.querySelectorAll("#player-platforms button").forEach(b=>b.addEventListener("click",()=>{$("platform").value=b.dataset.platform;writeProfile();syncPlayerCard()}));
  document.querySelectorAll("#chapter-frieze button").forEach(b=>b.addEventListener("click",()=>{$("chapter").value=b.dataset.chapter||"";writeProfile();syncPlayerCard()}));
 }
 function accessible(g){return !g.requiredChapter||!state.profile.chapter||state.profile.chapter>=g.requiredChapter}
 function visibleGoals(){return state.goals.filter(g=>["vehicle","collectible","weapon","secret","money"].includes(g.category))}
 function stats(){const goals=visibleGoals(),done=goals.filter(x=>x.done).length,blocked=goals.filter(x=>!x.done&&!accessible(x)).length;return{done,blocked,active:goals.length-done,percent:goals.length?Math.round(done/goals.length*100):0}}
 function renderGoals(){const list=$("goal-list"),filter=$("goal-filter").value;list.replaceChildren();let rows=visibleGoals().filter(g=>filter==="all"||(filter==="done"&&g.done)||(filter==="open"&&!g.done&&accessible(g))||(filter==="blocked"&&!g.done&&!accessible(g))).sort((a,b)=>Number(a.done)-Number(b.done)||b.created-a.created);if(!rows.length){const e=document.createElement("div");e.className="empty";e.textContent=state.goals.length?"Aucun objectif dans ce filtre.":"Ta liste est vide. Ajoute une découverte à ne pas manquer.";list.append(e)}
 for(const g of rows){const row=document.createElement("article");row.className="goal"+(g.done?" completed":"");const check=document.createElement("input");check.type="checkbox";check.checked=g.done;check.disabled=!g.done&&!accessible(g);check.setAttribute("aria-label","Objectif terminé");check.addEventListener("change",()=>{g.done=check.checked;save()});const body=document.createElement("div"),title=document.createElement("div"),meta=document.createElement("div");title.className="goal-title";title.textContent=g.title;meta.className="goal-meta";meta.textContent=CATS[g.category]+" · "+(g.requiredChapter?"Chapitre "+g.requiredChapter+" requis":"Sans chapitre renseigné");body.append(title,meta);if(!accessible(g)){const tag=document.createElement("span");tag.className="tag blocked";tag.textContent="À débloquer · Chapitre "+g.requiredChapter;body.append(tag)}else if(g.done){const tag=document.createElement("span");tag.className="tag done";tag.textContent="Terminé";body.append(tag)}if(g.note){const note=document.createElement("div");note.className="goal-note";note.textContent=g.note;body.append(note)}if(g.url){const a=document.createElement("a");a.href=g.url;a.target="_blank";a.rel="noopener noreferrer";a.className="tag";a.textContent="Voir sur la carte ↗";body.append(a)}const actions=document.createElement("div");actions.className="goal-actions";const del=document.createElement("button");del.className="btn small";del.type="button";del.textContent="Supprimer";del.addEventListener("click",()=>{state.goals=state.goals.filter(x=>x.id!==g.id);save()});actions.append(del);row.append(check,body,actions);list.append(row)}
 const s=stats();$("goal-count-tag").textContent=visibleGoals().length+" objectif"+(visibleGoals().length>1?"s":"");$("goal-subtitle").textContent=s.done+" terminés · "+s.active+" restants · "+s.blocked+" à débloquer"}
 function render(){const p=state.profile,s=stats(),old=legacy();if($("platform"))$("platform").value=p.platform;if($("gamertag"))$("gamertag").value=p.gamertag;if($("chapter"))$("chapter").value=p.chapter?String(p.chapter):"";if($("save-name"))$("save-name").value=p.saveName;if($("cutter"))$("cutter").checked=p.cutter;if($("jammer"))$("jammer").checked=p.jammer;if($("vault"))$("vault").checked=p.vault;if($("profile-chip"))$("profile-chip").textContent=(p.gamertag||p.platform)+(p.chapter?" · Ch. "+p.chapter:"");if($("active-count"))$("active-count").textContent=s.active;if($("done-count"))$("done-count").textContent=s.done;if($("blocked-count"))$("blocked-count").textContent=s.blocked;if($("part-progress"))$("part-progress").style.width=s.percent+"%";if($("part-summary"))$("part-summary").textContent=s.percent?s.percent+" % de tes objectifs personnels.":"";if($("legacy-completed"))$("legacy-completed").textContent=old.completed;if($("legacy-keys"))$("legacy-keys").textContent=old.keys.length?old.keys.length+" espaces locaux détectés":"";if($("export-legacy"))$("export-legacy").disabled=!old.keys.length;if($("goal-list"))renderGoals();renderCoverage();syncPlayerCard()}
 function download(name,data){const blob=new Blob([data],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 $("goal-form")?.addEventListener("submit",e=>{e.preventDefault();const title=$("goal-title").value.trim();if(!title)return;let url="";if($("goal-url").value){url=safeUrl($("goal-url").value.trim());if(!url){$("data-status").textContent="Le lien doit provenir de mygta6map.com.";return}}if(state.goals.length>=1000){$("data-status").textContent="Limite de 1 000 objectifs atteinte.";return}state.goals.push({id:crypto.randomUUID(),title,category:$("goal-category").value,requiredChapter:Number($("goal-chapter").value)||0,note:$("goal-note").value.trim(),url,done:false,created:Date.now()});$("goal-form").reset();save();$("data-status").textContent="Objectif ajouté."});
 $("goal-clear")?.addEventListener("click",()=>$("goal-form").reset());
 $("goal-filter")?.addEventListener("change",renderGoals);
 $("export-data")?.addEventListener("click",()=>download("leonida-companion-backup.json",JSON.stringify({format:"leonida-companion-backup",state},null,2)));
 $("export-legacy")?.addEventListener("click",()=>{const out={format:"leonida-legacy-export",keys:{}};for(const k of legacy().keys)out.keys[k]=localStorage.getItem(k);download("leonida-ancien-suivi.json",JSON.stringify(out,null,2))});
 $("import-data")?.addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>2_000_000)throw Error("Fichier trop volumineux.");const raw=JSON.parse(await file.text());if(raw.format!=="leonida-companion-backup"||!raw.state)throw Error("Format de sauvegarde non reconnu.");state=normalize(raw.state);save();$("data-status").textContent="Sauvegarde restaurée."}catch(err){$("data-status").textContent=err.message||"Import impossible."}finally{e.target.value=""}});

 hydratePrefs();
 renderFilterPills();
 renderRadii();
 bindMap();
 bindSheet();
 bindProfile();
 applyTheme();
 syncStyleToggle();
 render();
 viewName("home");
 loadCoverage();
 loadGeography();
 if(mapPosition)focus(mapPosition);else overview();
})();
