"use strict";
(()=>{
 const KEY="leonida-companion-v1";
 const LEGACY_KEYS=["leonida-personal-v1","leonida-personal-before-import-v1","leonida-manual-v1","leonida-discover-v1","leonida-money-journal-v1","leonida-circuit-v1"];
 const $=id=>document.getElementById(id);
 const CATS={vehicle:"Véhicule",collectible:"Collection",weapon:"Arme",mission:"Mission",secret:"Secret",money:"Argent / butin",other:"Autre"};
 const HOME_KINDS=[
  {kind:"vehicles",label:"Véhicules",map:"vehicles",art:"art-vehicles.webp"},
  {kind:"weapons",label:"Armes",map:"weapons",art:"art-weapons.webp"},
  {kind:"collection",label:"Collections",map:"collectibles",art:"art-collection.webp"},
  {kind:"money",label:"Argent",map:"atm",art:"art-money.webp"},
  {kind:"secrets",label:"Secrets",map:"secrets",art:"art-secrets.webp"},
  {kind:"activities",label:"Activités",map:"activities",art:"art-activities.webp"}
 ];
 const empty=()=>({version:1,profile:{platform:"Xbox Series X|S",gamertag:"",chapter:0,saveName:"Ma partie principale",cutter:false,jammer:false,vault:false},goals:[],theme:"dark"});
 const safeUrl=v=>{if(!v)return "";try{const u=new URL(v);return u.protocol==="https:"&&u.hostname==="mygta6map.com"&&["/en/map/","/fr/map/","/fr/carte/","/embed/map/","/en/embed/map/"].includes(u.pathname)?u.href:""}catch{return ""}};
 function normalize(x){const s=empty();s.profile={...s.profile,...(x.profile||{})};s.profile.chapter=Math.min(5,Math.max(0,Number(s.profile.chapter)||0));for(const k of ["cutter","jammer","vault"])s.profile[k]=s.profile[k]===true;s.profile.gamertag=String(s.profile.gamertag||"").slice(0,40);s.profile.saveName=String(s.profile.saveName||"Ma partie principale").slice(0,40);s.profile.platform=["Xbox Series X|S","PlayStation 5","Autre"].includes(s.profile.platform)?s.profile.platform:"Autre";s.goals=Array.isArray(x.goals)?x.goals.filter(g=>g&&typeof g.title==="string").slice(0,1000).map(g=>({id:String(g.id||crypto.randomUUID()),title:g.title.slice(0,100),category:CATS[g.category]?g.category:"other",requiredChapter:Math.min(5,Math.max(0,Number(g.requiredChapter)||0)),note:String(g.note||"").slice(0,500),url:safeUrl(g.url),done:g.done===true,created:Number(g.created)||Date.now()})):[];s.theme=x.theme==="light"?"light":"dark";return s}
 function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.version===1)return normalize(x)}catch{}return empty()}
 let state=load();
 let coverage={total:0,groups:{},found:0,byKind:{},ready:false,source:null};
 let catalogFilter="all";
 function fmt(n){return Number.isFinite(n)?new Intl.NumberFormat("fr-FR").format(n):"—"}
 function applyTheme(){document.documentElement.dataset.theme=state.theme;const label=$("theme-label");if(label)label.textContent=state.theme==="light"?"Clair (actif)":"Sombre (actif)"}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(state));applyTheme();render()}catch{$("data-status").textContent="Espace de stockage indisponible : exporte tes données."}}
 function personal(){try{return window.LeonidaPersonal?window.LeonidaPersonal.load(localStorage):null}catch{return null}}
 function legacy(){let keys=[];try{keys=Object.keys(localStorage).filter(k=>k.startsWith("leonida-")&&k!==KEY)}catch{}let completed=0;for(const k of keys){try{const v=JSON.parse(localStorage.getItem(k));for(const x of Object.values(v?.state?.progress||{}))if(x?.value===true)completed++;if(Array.isArray(v?.completed))completed=Math.max(completed,v.completed.length)}catch{}}return{keys,completed}}
 function mapUrl(){const u=new URL("https://mygta6map.com/embed/map/");u.searchParams.set("lang",$("map-language").value);u.searchParams.set("theme",state.theme==="light"?"light":"dark");u.searchParams.set("ui","full");u.searchParams.set("title","LEONIDA · Carte de Leonida");const cat=$("map-category").value;if(cat)u.searchParams.set("cat",cat);return u.href}
 function loadMap(){const f=$("reference-map"),next=mapUrl();if(f.dataset.src!==next){f.dataset.src=next;f.src=next}}
 function view(name){document.querySelectorAll(".view").forEach(x=>x.hidden=x.id!=="view-"+name);document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-current",String(b.dataset.view===name)));if(name==="map")loadMap();if(name==="catalog")renderCatalog();if(name!=="map")render();try{if(name==="home")window.scrollTo({top:0,behavior:"instant"})}catch{}}
 function foundIds(){const ids=new Set();const p=personal();if(p&&p.progress){for(const [id,entry] of Object.entries(p.progress))if(entry&&entry.value===true)ids.add(id)}return ids}
 async function loadCoverage(){
  try{
   const rel=await fetch("/release.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
   const groups=rel?.catalogue?.groups&&typeof rel.catalogue.groups==="object"?rel.catalogue.groups:{};
   const total=Number(rel?.catalogue?.included);
   const done=foundIds();
   const byKind=Object.create(null);
   for(const k of Object.keys(groups))byKind[k]={total:Number(groups[k])||0,found:0};
   let classified=false;
   try{
    const cat=await fetch("/activity-catalog.json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
    if(cat&&Array.isArray(cat.points)){
     classified=true;
     for(const pt of cat.points){
      if(!pt||!byKind[pt.kind])continue;
      if(done.has(pt.id))byKind[pt.kind].found++;
     }
    }
   }catch{}
   coverage={total:Number.isFinite(total)?total:0,groups,found:done.size,byKind,ready:true,classified,source:rel?"release":null};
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
 function renderCatalog(){
  const list=$("catalog-list"),chips=$("catalog-chips"),search=($("catalog-search")?.value||"").trim().toLowerCase();
  if(!list||!chips)return;
  const rows=[{kind:"all",label:"Tous",total:coverage.total,found:coverage.found},...HOME_KINDS.map(k=>({kind:k.kind,label:k.label,total:coverage.byKind[k.kind]?.total||0,found:coverage.byKind[k.kind]?.found||0,map:k.map,art:k.art}))];
  if(!chips.dataset.ready){
   chips.replaceChildren();
   for(const row of rows){
    const b=document.createElement("button");b.type="button";b.dataset.kind=row.kind;
    b.setAttribute("aria-pressed",String(row.kind===catalogFilter));
    b.textContent=row.label+(row.total?" ("+fmt(row.total)+")":"");
    b.addEventListener("click",()=>{catalogFilter=row.kind;renderCatalog()});
    chips.append(b);
   }
   chips.dataset.ready="1";
  }else{
   chips.querySelectorAll("button").forEach(b=>{
    const row=rows.find(r=>r.kind===b.dataset.kind);
    b.setAttribute("aria-pressed",String(b.dataset.kind===catalogFilter));
    if(row)b.textContent=row.label+(row.total?" ("+fmt(row.total)+")":"");
   });
  }
  list.replaceChildren();
  const visible=HOME_KINDS.filter(k=>(catalogFilter==="all"||catalogFilter===k.kind)&&(!search||k.label.toLowerCase().includes(search)));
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
  const sub=$("catalog-subtitle");
  if(sub)sub.textContent=coverage.total?fmt(coverage.total)+" références dans le catalogue publié.":"Les totaux apparaîtront lorsque le catalogue publié sera disponible.";
 }
 document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>view(b.dataset.view)));
 document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{
  $("map-category").value=b.dataset.category;
  if(b.closest("#view-home")&&b.dataset.kind){catalogFilter=b.dataset.kind;view("catalog");return}
  view("map");
 }));
 $("map-category").addEventListener("change",loadMap);$("map-language").addEventListener("change",loadMap);$("map-reset").addEventListener("click",()=>{$("map-category").value="";loadMap()});
 $("catalog-search")?.addEventListener("input",renderCatalog);
 $("shortcut-favorites")?.addEventListener("click",()=>{view("catalog")});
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
 applyTheme();render();bindProfile();view("home");loadCoverage();
})();
