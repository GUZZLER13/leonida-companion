"use strict";
(()=>{
 const KEY="leonida-companion-v1";
 const LEGACY_KEYS=["leonida-personal-v1","leonida-personal-before-import-v1","leonida-manual-v1","leonida-discover-v1","leonida-money-journal-v1","leonida-circuit-v1"];
 const $=id=>document.getElementById(id);
 const CATS={vehicle:"Véhicule",collectible:"Collection",weapon:"Arme",mission:"Mission",secret:"Secret",money:"Argent / butin",other:"Autre"};
 const KIND_LABELS={vehicles:"Véhicules",weapons:"Armes",collection:"Collections",money:"Argent",secrets:"Secrets",activities:"Activités",services:"Services",transport:"Transports",explore:"Exploration",geography:"Géographie"};
 const HOME_KINDS=[
  {kind:"vehicles",label:"Véhicules",map:"vehicles",art:"art-vehicles.webp"},
  {kind:"weapons",label:"Armes",map:"weapons",art:"art-weapons.webp"},
  {kind:"collection",label:"Collections",map:"collectibles",art:"art-collection.webp"},
  {kind:"money",label:"Argent",map:"atm",art:"art-money.webp"},
  {kind:"secrets",label:"Secrets",map:"secrets",art:"art-secrets.webp"},
  {kind:"activities",label:"Activités",map:"activities",art:"art-activities.webp"}
 ];
 const PAGE=60;
 const MEDIA_PATH=/^media\/[a-f0-9]{64}\.webp$/;
 const PILL_ORDER=["","secrets","weapons","collectibles","activities","vehicles","atm"];
 const empty=()=>({version:1,profile:{platform:"Xbox Series X|S",gamertag:"",chapter:0,saveName:"Ma partie principale",cutter:false,jammer:false,vault:false},goals:[],theme:"dark"});
 const safeUrl=v=>{if(!v)return "";try{const u=new URL(v);return u.protocol==="https:"&&u.hostname==="mygta6map.com"&&["/en/map/","/fr/map/","/fr/carte/","/embed/map/","/en/embed/map/"].includes(u.pathname)?u.href:""}catch{return ""}};
 function normalize(x){const s=empty();s.profile={...s.profile,...(x.profile||{})};s.profile.chapter=Math.min(5,Math.max(0,Number(s.profile.chapter)||0));for(const k of ["cutter","jammer","vault"])s.profile[k]=s.profile[k]===true;s.profile.gamertag=String(s.profile.gamertag||"").slice(0,40);s.profile.saveName=String(s.profile.saveName||"Ma partie principale").slice(0,40);s.profile.platform=["Xbox Series X|S","PlayStation 5","Autre"].includes(s.profile.platform)?s.profile.platform:"Autre";s.goals=Array.isArray(x.goals)?x.goals.filter(g=>g&&typeof g.title==="string").slice(0,1000).map(g=>({id:String(g.id||crypto.randomUUID()),title:g.title.slice(0,100),category:CATS[g.category]?g.category:"other",requiredChapter:Math.min(5,Math.max(0,Number(g.requiredChapter)||0)),note:String(g.note||"").slice(0,500),url:safeUrl(g.url),done:g.done===true,created:Number(g.created)||Date.now()})):[];s.theme=x.theme==="light"?"light":"dark";return s}
 function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.version===1)return normalize(x)}catch{}return empty()}
 let state=load();
 let coverage={total:0,groups:{},found:0,byKind:{},ready:false,source:null};
 let catalogFilter="all";
 let catalogPoints=[];
 let mediaById=Object.create(null);
 let catalogLimit=PAGE;
 function fmt(n){return Number.isFinite(n)?new Intl.NumberFormat("fr-FR").format(n):"—"}
 function fold(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
 function applyTheme(){document.documentElement.dataset.theme=state.theme;const label=$("theme-label");if(label)label.textContent=state.theme==="light"?"Clair (actif)":"Sombre (actif)"}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));applyTheme();render()}catch{$("data-status").textContent="Espace de stockage indisponible : exporte tes données."}}
 function personal(){try{return window.LeonidaPersonal?window.LeonidaPersonal.load(localStorage):null}catch{return null}}
 function stamp(){return new Date().toISOString()}
 function setCatalogStatus(msg){const el=$("catalog-status");if(el)el.textContent=msg||""}
 function mutatePersonal(mutator){
  if(!window.LeonidaPersonal){setCatalogStatus("Le suivi personnel n’est pas disponible.");return false}
  try{
   const current=window.LeonidaPersonal.load(localStorage);
   mutator(current);
   window.LeonidaPersonal.save(localStorage,current);
   setCatalogStatus("");
   return true;
  }catch{
   setCatalogStatus("Enregistrement impossible. Tes données existantes n’ont pas été modifiées.");
   return false;
  }
 }
 function recordOn(bag,id){return Boolean(bag&&bag[id]&&bag[id].value===true)}
 function toggleRecord(field,id,value){
  if(typeof id!=="string"||!id||id.length>180)return false;
  const ok=mutatePersonal(s=>{s[field][id]={value,at:stamp()}});
  if(ok)refreshProgress();
  return ok;
 }
 function legacy(){let keys=[];try{keys=Object.keys(localStorage).filter(k=>k.startsWith("leonida-")&&k!==KEY)}catch{}let completed=0;for(const k of keys){try{const v=JSON.parse(localStorage.getItem(k));for(const x of Object.values(v?.state?.progress||{}))if(x?.value===true)completed++;if(Array.isArray(v?.completed))completed=Math.max(completed,v.completed.length)}catch{}}return{keys,completed}}
 function mapUrl(){const u=new URL("https://mygta6map.com/embed/map/");u.searchParams.set("lang",$("map-language").value);u.searchParams.set("theme",state.theme==="light"?"light":"dark");u.searchParams.set("ui","full");u.searchParams.set("title","LEONIDA · Carte de Leonida");const cat=$("map-category").value;if(cat)u.searchParams.set("cat",cat);return u.href}
 function loadMap(){const f=$("reference-map"),next=mapUrl();if(f.dataset.src!==next){f.dataset.src=next;f.src=next}syncMapPills()}
 function view(name){document.querySelectorAll(".view").forEach(x=>x.hidden=x.id!=="view-"+name);document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-current",String(b.dataset.view===name)));if(name==="map")loadMap();if(name==="catalog")renderCatalog();if(name!=="map")render();try{if(name==="home"||name==="catalog")window.scrollTo({top:0,behavior:"instant"})}catch{}}
 function foundIds(){const ids=new Set();const p=personal();if(p&&p.progress){for(const [id,entry] of Object.entries(p.progress))if(entry&&entry.value===true)ids.add(id)}return ids}
 function favoriteIds(){const ids=new Set();const p=personal();if(p&&p.favorites){for(const [id,entry] of Object.entries(p.favorites))if(entry&&entry.value===true)ids.add(id)}return ids}
 function recountFound(){
  const done=foundIds();
  const byKind=Object.create(null);
  for(const k of Object.keys(coverage.groups||{}))byKind[k]={total:Number(coverage.groups[k])||0,found:0};
  let classified=false;
  if(catalogPoints.length){
   classified=true;
   for(const pt of catalogPoints){
    if(!pt||!byKind[pt.kind])continue;
    if(done.has(pt.id))byKind[pt.kind].found++;
   }
  }
  coverage={...coverage,found:done.size,byKind,classified};
 }
 function refreshProgress(){recountFound();renderCoverage();renderCatalog()}
 function icon(name){
  const paths={
   all:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
   secrets:'<path d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="6" y="11" width="12" height="9" rx="2"/>',
   weapons:'<path d="M5 19l10-10 3 3-10 10H5v-3z"/><path d="M14 8l2-2 3 3-2 2"/>',
   collectibles:'<path d="M12 4l7 4v8l-7 4-7-4V8l7-4z"/>',
   activities:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
   vehicles:'<path d="M5 16l2-7h10l2 7"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/><path d="M7 9l2-3h6l2 3"/>',
   atm:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>',
   missions:'<path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h4"/>',
   animals:'<path d="M5 16c1-5 4-8 7-8s6 3 7 8"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/>',
   landmarks:'<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2"/>',
   safehouses:'<path d="M4 11l8-7 8 7v9H4v-9z"/><path d="M10 20v-6h4v6"/>',
   clothing:'<path d="M8 6l4-2 4 2 3 3-3 2v9H8V11L5 9l3-3z"/>',
   shops:'<path d="M5 9l1-4h12l1 4v11H5V9z"/><path d="M5 9h14M9 13v4"/>',
   services:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
   restaurants:'<path d="M7 4v16M5 4h4M17 4c0 4-2 5-2 8v8"/><path d="M15 4h4"/>',
   businesses:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
   poi:'<circle cx="12" cy="12" r="3"/><path d="M12 5v2M12 17v2M5 12h2M17 12h2"/>',
   cities:'<path d="M4 20V10h5V6h6v6h5v8z"/><path d="M9 14h.01M12 14h.01M15 14h.01"/>',
   neighborhoods:'<path d="M4 20V11l4-3 4 3v9"/><path d="M12 20V8l4-3 4 3v12"/>'
  };
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("aria-hidden","true");
  svg.innerHTML=paths[name]||paths.all;
  return svg;
 }
 function mapFilterRows(){
  const sel=$("map-category");if(!sel)return[];
  const byValue=Object.create(null);
  for(const o of sel.options)byValue[o.value]={value:o.value,label:o.value?o.textContent:"Tous"};
  const rows=[];
  for(const v of PILL_ORDER)if(byValue[v])rows.push(byValue[v]);
  for(const o of sel.options)if(!PILL_ORDER.includes(o.value))rows.push({value:o.value,label:o.textContent});
  return rows;
 }
 function renderMapPills(){
  const bar=$("map-pills");if(!bar)return;
  if(!bar.dataset.ready){
   bar.replaceChildren();
   for(const row of mapFilterRows()){
    const b=document.createElement("button");b.type="button";b.dataset.cat=row.value;b.setAttribute("role","tab");
    b.append(icon(row.value||"all"),document.createTextNode(row.label));
    b.addEventListener("click",()=>{$("map-category").value=row.value;loadMap()});
    bar.append(b);
   }
   bar.dataset.ready="1";
  }
  syncMapPills();
 }
 function syncMapPills(){
  const current=$("map-category")?.value||"";
  document.querySelectorAll("#map-pills button").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.cat||"")===current)));
 }
 async function loadCoverage(){
  try{
   const rel=await fetch("/release.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
   const groups=rel?.catalogue?.groups&&typeof rel.catalogue.groups==="object"?rel.catalogue.groups:{};
   const total=Number(rel?.catalogue?.included);
   const byKind=Object.create(null);
   for(const k of Object.keys(groups))byKind[k]={total:Number(groups[k])||0,found:0};
   let classified=false;
   catalogPoints=[];
   try{
    const cat=await fetch("/activity-catalog.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(cat&&Array.isArray(cat.points)){
     catalogPoints=cat.points.filter(pt=>pt&&typeof pt.id==="string"&&typeof pt.name==="string");
     classified=true;
    }
   }catch{}
   mediaById=Object.create(null);
   try{
    const media=await fetch("/media-catalog.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(media&&media.version===1&&media.items&&typeof media.items==="object"){
     for(const [id,rows] of Object.entries(media.items)){
      if(!Array.isArray(rows))continue;
      const shot=rows.find(r=>r&&typeof r.thumb==="string"&&MEDIA_PATH.test(r.thumb));
      if(shot)mediaById[id]={thumb:shot.thumb,attribution:typeof shot.attribution==="string"?shot.attribution.slice(0,240):""};
     }
    }
   }catch{}
   coverage={total:Number.isFinite(total)?total:0,groups,found:0,byKind,ready:true,classified,source:rel?"release":null};
   recountFound();
  }catch{
   coverage={total:0,groups:{},found:foundIds().size,byKind:{},ready:true,classified:false,source:null};
  }
  renderCoverage();renderCatalog();
 }
 function renderCoverage(){
  const percentEl=$("coverage-percent"),caption=$("coverage-caption"),ring=$("coverage-ring"),bar=$("coverage-bar");
  if(!percentEl||!caption)return;
  if(!coverage.ready){percentEl.textContent="—";caption.textContent="Chargement du catalogue…";return}
  if(!coverage.total){percentEl.textContent="—";caption.textContent=coverage.found?"Progression personnelle enregistrée, catalogue indisponible pour le moment.":"Catalogue indisponible pour le moment.";return}
  const pct=Math.min(100,Math.round(coverage.found/coverage.total*100));
  percentEl.textContent=pct+" %";
  caption.textContent=fmt(coverage.found)+" / "+fmt(coverage.total)+" références";
  if(bar){const c=2*Math.PI*34;bar.style.strokeDasharray=String(c);bar.style.strokeDashoffset=String(c*(1-coverage.found/coverage.total))}
  if(ring)ring.classList.toggle("is-complete",coverage.found>0&&coverage.found>=coverage.total);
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
 }
 function chipRows(){
  const fav=favoriteIds().size;
  const rows=[{kind:"all",label:"Tous",total:coverage.total},{kind:"favorites",label:"Favoris",total:fav}];
  for(const k of HOME_KINDS)rows.push({kind:k.kind,label:k.label,total:coverage.byKind[k.kind]?.total||0});
  const seen=new Set(rows.map(r=>r.kind));
  for(const kind of Object.keys(coverage.groups||{})){
   if(seen.has(kind))continue;
   const total=Number(coverage.groups[kind])||0;
   if(!total)continue;
   rows.push({kind,label:KIND_LABELS[kind]||kind,total});
  }
  return rows;
 }
 function matchesQuery(pt,query){
  if(!query)return true;
  const hay=fold([pt.name,pt.label,pt.area,KIND_LABELS[pt.kind]||""].join(" "));
  return hay.includes(query);
 }
 function filteredPoints(){
  const query=fold(($("catalog-search")?.value||"").trim());
  const done=foundIds(),fav=favoriteIds();
  return catalogPoints.filter(pt=>{
   if(catalogFilter==="favorites"){if(!fav.has(pt.id))return false}
   else if(catalogFilter!=="all"&&pt.kind!==catalogFilter)return false;
   return matchesQuery(pt,query);
  }).sort((a,b)=>a.name.localeCompare(b.name,"fr")||a.id.localeCompare(b.id));
 }
 function thumbFor(pt){
  const media=mediaById[pt.id];
  if(media){
   const img=document.createElement("img");img.className="catalog-thumb";img.src=media.thumb;img.alt="";img.width=56;img.height=56;
   if(media.attribution)img.title=media.attribution;
   return img;
  }
  const ph=document.createElement("div");ph.className="catalog-thumb placeholder";ph.setAttribute("aria-hidden","true");
  const label=KIND_LABELS[pt.kind]||pt.label||"";
  ph.textContent=(label||"•").slice(0,3);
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
  b.append(svg);
  return b;
 }
 function renderItemRow(pt,done,fav){
  const row=document.createElement("article");row.className="catalog-row"+(done?" is-done":"")+(fav?" is-fav":"");row.dataset.id=pt.id;
  const body=document.createElement("div");
  const title=document.createElement("b");title.textContent=pt.name;
  const meta=document.createElement("small");meta.textContent=subtitleFor(pt);
  body.append(title,meta);
  const mark=actionButton("mark",done?"Retirer le marqueur trouvé":"Marquer comme trouvé",done);
  const star=actionButton("star",fav?"Retirer des favoris":"Ajouter aux favoris",fav);
  mark.addEventListener("click",()=>toggleRecord("progress",pt.id,!done));
  star.addEventListener("click",()=>toggleRecord("favorites",pt.id,!fav));
  row.append(thumbFor(pt),body,mark,star);
  return row;
 }
 function renderCategoryFallback(list,search){
  const visible=HOME_KINDS.filter(k=>(catalogFilter==="all"||catalogFilter===k.kind)&&(!search||fold(k.label).includes(search)));
  if(!visible.length){const e=document.createElement("div");e.className="empty";e.textContent="Aucune catégorie ne correspond.";list.append(e);return}
  for(const k of visible){
   const info=coverage.byKind[k.kind]||{};
   const btn=document.createElement("button");btn.className="catalog-row";btn.type="button";
   const thumb=document.createElement("img");thumb.className="catalog-thumb";thumb.src=k.art;thumb.alt="";thumb.width=56;thumb.height=56;
   const body=document.createElement("span");
   const title=document.createElement("b");title.textContent=k.label;
   const meta=document.createElement("small");
   if(info.total&&coverage.classified)meta.textContent=fmt(info.found)+" / "+fmt(info.total);
   else if(info.total)meta.textContent=fmt(info.total)+" références";
   else meta.textContent=coverage.ready?"Totaux indisponibles":"Chargement…";
   body.append(title,meta);
   const go=document.createElement("span");go.className="tag";go.textContent="Carte";
   btn.append(thumb,body,go);
   btn.addEventListener("click",()=>{$("map-category").value=k.map;view("map")});
   list.append(btn);
  }
 }
 function renderCatalog(){
  const list=$("catalog-list"),chips=$("catalog-chips"),search=($("catalog-search")?.value||"").trim();
  if(!list||!chips)return;
  const rows=chipRows();
  chips.replaceChildren();
  for(const row of rows){
   const b=document.createElement("button");b.type="button";b.dataset.kind=row.kind;
   b.setAttribute("aria-pressed",String(row.kind===catalogFilter));
   b.textContent=row.label+(row.total?" ("+fmt(row.total)+")":row.kind==="favorites"?" (0)":"");
   b.addEventListener("click",()=>{catalogFilter=row.kind;catalogLimit=PAGE;renderCatalog()});
   chips.append(b);
  }
  list.replaceChildren();
  const sub=$("catalog-subtitle");
  if(!coverage.ready){
   if(sub)sub.textContent="Chargement du catalogue…";
   const e=document.createElement("div");e.className="empty";e.textContent="Chargement du catalogue…";list.append(e);return;
  }
  if(!catalogPoints.length){
   if(sub)sub.textContent=coverage.total?fmt(coverage.total)+" références dans le catalogue publié. Le détail des fiches n’est pas disponible pour le moment.":"Les totaux apparaîtront lorsque le catalogue publié sera disponible.";
   renderCategoryFallback(list,fold(search));
   return;
  }
  const visible=filteredPoints();
  if(sub){
   const shown=Math.min(catalogLimit,visible.length);
   sub.textContent=fmt(visible.length)+(catalogFilter==="favorites"?" favori"+(visible.length>1?"s":""):" fiche"+(visible.length>1?"s":""))+" dans ce filtre"+(visible.length>shown?" · "+fmt(shown)+" affichées":"")+".";
  }
  if(!visible.length){const e=document.createElement("div");e.className="empty";e.textContent="Aucune fiche ne correspond.";list.append(e);return}
  const done=foundIds(),fav=favoriteIds();
  const page=visible.slice(0,catalogLimit);
  for(const pt of page)list.append(renderItemRow(pt,done.has(pt.id),fav.has(pt.id)));
  if(visible.length>page.length){
   const more=document.createElement("button");more.type="button";more.className="btn catalog-more";more.textContent="Afficher plus · "+fmt(visible.length-page.length)+" restantes";
   more.addEventListener("click",()=>{catalogLimit+=PAGE;renderCatalog()});
   list.append(more);
  }
 }
 document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>view(b.dataset.view)));
 document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{
  $("map-category").value=b.dataset.category;
  if(b.closest("#view-home")&&b.dataset.kind){catalogFilter=b.dataset.kind;catalogLimit=PAGE;view("catalog");return}
  view("map");
 }));
 $("map-category").addEventListener("change",loadMap);$("map-language").addEventListener("change",loadMap);$("map-reset").addEventListener("click",()=>{$("map-category").value="";loadMap()});
 $("catalog-search")?.addEventListener("input",()=>{catalogLimit=PAGE;renderCatalog()});
 $("shortcut-favorites")?.addEventListener("click",()=>{catalogFilter="favorites";catalogLimit=PAGE;view("catalog")});
 $("shortcut-notes")?.addEventListener("click",()=>{view("goals")});
 $("shortcut-backup")?.addEventListener("click",()=>{view("part");$("export-data")?.scrollIntoView({block:"center"})});
 $("shortcut-theme")?.addEventListener("click",()=>{state.theme=state.theme==="light"?"dark":"light";save();if(!document.getElementById("view-map").hidden)loadMap()});
 function bindProfile(){for(const id of ["platform","gamertag","chapter","save-name","cutter","jammer","vault"]){$(id).addEventListener("change",()=>{state.profile.platform=$("platform").value;state.profile.gamertag=$("gamertag").value.trim();state.profile.chapter=Number($("chapter").value)||0;state.profile.saveName=$("save-name").value.trim();state.profile.cutter=$("cutter").checked;state.profile.jammer=$("jammer").checked;state.profile.vault=$("vault").checked;save();$("part-status").textContent="Partie enregistrée sur cet appareil."})}}
 function accessible(g){return !g.requiredChapter||!state.profile.chapter||state.profile.chapter>=g.requiredChapter}
 function stats(){const done=state.goals.filter(x=>x.done).length,blocked=state.goals.filter(x=>!x.done&&!accessible(x)).length;return{done,blocked,active:state.goals.length-done,percent:state.goals.length?Math.round(done/state.goals.length*100):0}}
 function renderGoals(){const list=$("goal-list"),filter=$("goal-filter").value;list.replaceChildren();let rows=state.goals.filter(g=>filter==="all"||(filter==="done"&&g.done)||(filter==="open"&&!g.done&&accessible(g))||(filter==="blocked"&&!g.done&&!accessible(g))).sort((a,b)=>Number(a.done)-Number(b.done)||b.created-a.created);if(!rows.length){const e=document.createElement("div");e.className="empty";e.textContent=state.goals.length?"Aucun objectif dans ce filtre.":"Ta liste est vide. Ajoute une découverte à ne pas manquer.";list.append(e)}
 for(const g of rows){const row=document.createElement("article");row.className="goal"+(g.done?" completed":"");const check=document.createElement("input");check.type="checkbox";check.checked=g.done;check.disabled=!g.done&&!accessible(g);check.setAttribute("aria-label","Objectif terminé");check.addEventListener("change",()=>{g.done=check.checked;save()});const body=document.createElement("div"),title=document.createElement("div"),meta=document.createElement("div");title.className="goal-title";title.textContent=g.title;meta.className="goal-meta";meta.textContent=CATS[g.category]+" · "+(g.requiredChapter?"Chapitre "+g.requiredChapter+" requis":"Sans chapitre renseigné");body.append(title,meta);if(!accessible(g)){const tag=document.createElement("span");tag.className="tag blocked";tag.textContent="À débloquer · Chapitre "+g.requiredChapter;body.append(tag)}else if(g.done){const tag=document.createElement("span");tag.className="tag done";tag.textContent="Terminé";body.append(tag)}if(g.note){const note=document.createElement("div");note.className="goal-note";note.textContent=g.note;body.append(note)}if(g.url){const a=document.createElement("a");a.href=g.url;a.target="_blank";a.rel="noopener noreferrer";a.className="tag";a.textContent="Voir sur la carte ↗";body.append(a)}const actions=document.createElement("div");actions.className="goal-actions";const del=document.createElement("button");del.className="btn small";del.type="button";del.textContent="Supprimer";del.addEventListener("click",()=>{state.goals=state.goals.filter(x=>x.id!==g.id);save()});actions.append(del);row.append(check,body,actions);list.append(row)}
 const s=stats();$("goal-count-tag").textContent=state.goals.length+" objectif"+(state.goals.length>1?"s":"");$("goal-subtitle").textContent=s.done+" terminés · "+s.active+" restants · "+s.blocked+" à débloquer"}
 function render(){const p=state.profile,s=stats(),old=legacy();$("platform").value=p.platform;$("gamertag").value=p.gamertag;$("chapter").value=p.chapter?String(p.chapter):"";$("save-name").value=p.saveName;$("cutter").checked=p.cutter;$("jammer").checked=p.jammer;$("vault").checked=p.vault;$("profile-chip").textContent=(p.gamertag||p.platform)+(p.chapter?" · Ch. "+p.chapter:"");$("active-count").textContent=s.active;$("done-count").textContent=s.done;$("blocked-count").textContent=s.blocked;$("part-progress").style.width=s.percent+"%";$("part-summary").textContent=s.percent+" % de tes objectifs personnels terminés.";$("legacy-completed").textContent=old.completed;$("legacy-keys").textContent=old.keys.length+" espaces locaux détectés";$("export-legacy").disabled=!old.keys.length;renderGoals();renderCoverage()}
 function download(name,data){const blob=new Blob([data],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
 $("goal-form").addEventListener("submit",e=>{e.preventDefault();const title=$("goal-title").value.trim();if(!title)return;let url="";if($("goal-url").value){url=safeUrl($("goal-url").value.trim());if(!url){$("data-status").textContent="Le lien doit provenir de mygta6map.com.";return}}if(state.goals.length>=1000){$("data-status").textContent="Limite de 1 000 objectifs atteinte.";return}state.goals.push({id:crypto.randomUUID(),title,category:$("goal-category").value,requiredChapter:Number($("goal-chapter").value)||0,note:$("goal-note").value.trim(),url,done:false,created:Date.now()});$("goal-form").reset();save();$("data-status").textContent="Objectif ajouté."});
 $("goal-clear").addEventListener("click",()=>$("goal-form").reset());$("goal-filter").addEventListener("change",renderGoals);
 $("export-data").addEventListener("click",()=>download("leonida-companion-backup.json",JSON.stringify({format:"leonida-companion-backup",state},null,2)));
 $("export-legacy").addEventListener("click",()=>{const out={format:"leonida-legacy-export",keys:{}};for(const k of legacy().keys)out.keys[k]=localStorage.getItem(k);download("leonida-ancien-suivi.json",JSON.stringify(out,null,2))});
 $("import-data").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>2_000_000)throw Error("Fichier trop volumineux.");const raw=JSON.parse(await file.text());if(raw.format!=="leonida-companion-backup"||!raw.state)throw Error("Format de sauvegarde non reconnu.");state=normalize(raw.state);save();$("data-status").textContent="Sauvegarde restaurée."}catch(err){$("data-status").textContent=err.message||"Import impossible."}finally{e.target.value=""}});
 renderMapPills();applyTheme();render();bindProfile();view("home");loadCoverage();
})();
