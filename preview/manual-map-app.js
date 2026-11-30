"use strict";
const C=window.LeonidaCircuit,J=window.LeonidaJournal,N=window.LeonidaNearby,M=window.LeonidaMap,P=window.LeonidaPersonal,G=window.LeonidaGeography,$=id=>document.getElementById(id),c=$("atlas"),ctx=c.getContext("2d");
let personal = P.empty();
try { personal = P.load(localStorage); } catch { /* Keep the app usable if storage is unavailable. */ }
let data=personal.map,view={x:416,y:480,scale:1},mode=null,draft=null,formPoint=null,manifest=null,geography=null,ready=false,pending=false,dragged=false,starts=new Map(),pointers=new Map();
const categories={all:"Tout",money:"Argent",discovery:"Explorer",collection:"Collections",other:"Repères personnels"},colors={money:"#a6e4a4",discovery:"#f4cf88",collection:"#cbb6ff",other:"#fff"};
let circuitEnabled=false,circuit=null,mapStyle="tropical";let areas=[],positionChoices=new Map(),catalog=[],catalogSelection=null,activities=[],nearResult=[],nearSelected=null,activityLoaded=false;
let prefs=personal.prefs,journal=personal.journal,lastCompletion=null,detailReturn="catalog",detailScroll=0,detailSource=null,mapInitialized=false;
if(!prefs.rememberGoal)prefs=N.options({...prefs,goal:"essential",subtype:""});
const spoilerReveals=new Set();
const visibleSpoiler=point=>!point.spoiler||spoilerReveals.has(point.id)||["details","solution"].includes(prefs.spoilerLevel);

const catalogLabels={explore:"Découverte",services:"Commerces et services",transport:"Transports",lodging:"Hébergements et planques",infrastructure:"Infrastructures",public:"Bâtiments publics",buildings:"Bâtiments",geography:"Repères géographiques"};
const hint=s=>$("hint").textContent=s;
function currentPersonal(){return {...personal,map:data,prefs,journal,circuit:{enabled:circuitEnabled}}}
function store(){try{P.save(localStorage,currentPersonal());return true}catch{hint("Stockage local indisponible : les changements ne seront pas conservés.");return false}}

// Original category illustrations, deliberately not screenshots or claimed in-game photos.
// A future reviewed media catalogue can replace these placeholders by stable location ID.
const visualIcons={money:'<path d="M4 7h16v12H4zM8 7V4h8v3M4 12h16"/><circle cx="12" cy="13" r="2"/>',vehicles:'<path d="m3 14 2-6h14l2 6v4H3zM7 8l1-3h8l1 3M3 18v2m18-2v2"/><circle cx="7" cy="15" r="1"/><circle cx="17" cy="15" r="1"/>',weapons:'<path d="M3 6h18v6H11l-2 7H5l1-7H3zM12 12v3h3v-3"/>',collection:'<path d="M3 9 7 4h10l4 5-9 11zM3 9h18M7 4l5 16 5-16"/>',secrets:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',activities:'<path d="M5 21V3m0 1h13l-3 4 3 4H5"/>',explore:'<path d="M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13z"/><circle cx="12" cy="9" r="2"/>',home:'<path d="m3 10 9-7 9 7v11H3zM9 21v-8h6v8"/>',map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',progress:'<path d="M4 20h16M6 17v-5m6 5V8m6 9V3"/>'};
Object.assign(visualIcons,{
 essential:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
 all:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 missions:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
 services:'<path d="M3 9h18l-2-6H5zM5 9v12h14V9M9 21v-6h6v6"/>',
 transport:'<path d="M5 3h14v15H5zM5 12h14M8 18l-2 3m10-3 2 3"/><circle cx="8" cy="15" r="1"/><circle cx="16" cy="15" r="1"/>',
 lodging:'<path d="M3 19V6m0 10h18v5m0-5v-6H9v6M3 12h6"/>',
 personal:'<path d="M12 22s7-7 7-13a7 7 0 1 0-14 0c0 6 7 13 7 13z"/><circle cx="12" cy="9" r="2"/>',
 infrastructure:'<path d="M3 20h18M3 15h18M5 15V5m14 10V5M5 7q7 8 14 0"/>',
 public:'<path d="m3 8 9-5 9 5v2H3zM5 12v7m5-7v7m4-7v7m5-7v7M3 21h18"/>',
 buildings:'<path d="M5 21V3h14v18M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M3 21h18"/>',
 geography:'<path d="m2 20 7-13 4 7 3-5 6 11z"/>',
 safe:'<path d="M3 4h18v16H3zM16 8v8"/><circle cx="10" cy="12" r="4"/>',
 bank:'<path d="m3 8 9-5 9 5v2H3zM6 12v7m6-7v7m6-7v7M3 21h18"/>',
 box:'<path d="m3 7 9-4 9 4v12l-9 3-9-3zM3 7l9 4 9-4M12 11v11"/>',
 card:'<path d="M5 3h14v18H5zM8 7h8M8 17h8"/><circle cx="12" cy="12" r="2"/>',
 mural:'<path d="M3 4h18v16H3zM3 17l6-7 4 5 3-3 5 5"/><circle cx="16" cy="8" r="1"/>',
 meteorite:'<path d="m4 13 5-5 8 2 3 7-6 4-8-2zM13 3l-2 4m8-3-3 4"/>',
 race:'<path d="M5 22V3h15v12H5M5 9h15M10 3v12m5-12v12"/>',
 plane:'<path d="m12 2 2 8 7 5v3l-7-2v4l2 2h-8l2-2v-4l-7 2v-3l7-5z"/>',
 boat:'<path d="M3 15h18l-4 5H7zM12 3v12m0-11 6 8h-6"/>',
 fuel:'<path d="M4 21V3h10v18M4 11h10M14 13h2l2 2v3h3v-9l-3-3M2 21h14"/>',
 food:'<path d="M5 3v7m3-7v7m3-7v7M5 8q3 5 6 0M8 12v9M19 3q-6 5-3 10h3v8"/>',
 hospital:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
 garage:'<path d="m3 8 9-5 9 5v13H3zM6 21V11h12v10M6 15h12"/>',
});
const visualColors={money:"#e5b63f",vehicles:"#d52b8f",weapons:"#ef8936",collection:"#28b9d4",secrets:"#a660e7",activities:"#22bfa1",missions:"#e6c957",explore:"#4d96e9",services:"#618db6",transport:"#37b5c7",lodging:"#c6a78a",personal:"#dc73c7",infrastructure:"#7d9bb2",public:"#8a9bb9",buildings:"#92a3b7",geography:"#679ac7",essential:"#e640a5",all:"#b7a4d6"};
function iconKey(p){
 if(typeof p==="string")return p;
 if(p.hintOnly)return "secrets";
 const label=String(p.originalLabel||p.label||"").toLowerCase(),type=p.type;
 if(p.kind==="money"){if(type==="safe")return "safe";if(type==="bank"||type==="towatm")return "bank";if(/loot box|container|caisse|conteneur/.test(label))return "box"}
 if(p.kind==="collection"){if(type==="card")return "card";if(["package","treasure"].includes(type))return "box";if(["mural","streetart"].includes(type))return "mural";if(type==="meteorite")return "meteorite"}
 if(p.kind==="activities"){if(type==="race"||type==="drone")return "race";if(type==="knife"||type==="basejump")return "plane"}
 if(p.kind==="transport"){if(/airport|helipad|aéroport|héliport/.test(label))return "plane";if(/marina|ferry|port de plaisance/.test(label))return "boat"}
 if(p.kind==="services"){if(/hospital|hôpital/.test(label))return "hospital";if(/gas station|station-service|ev charger|borne de recharge/.test(label))return "fuel";if(/garage|mod shop|atelier/.test(label))return "garage";if(/safehouse|planque/.test(label))return "lodging";if(type==="food")return "food"}
 return p.kind;
}
function visualIcon(kind){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.65");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");svg.innerHTML=visualIcons[iconKey(kind)]||visualIcons.explore;return svg}
const ambientKinds=new Set(["vehicles","secrets","weapons","collection","money","activities"]);
let approvedMedia=Object.create(null);
const mediaPath=v=>typeof v==="string"&&/^media\/[a-f0-9]{64}\.(png|jpg|webp)$/.test(v);
function mediaFor(point){
 if(point.hintOnly||(point.spoiler&&prefs.spoilerLevel!=="solution"&&!spoilerReveals.has(point.id)))return [];
 const rows=approvedMedia[point.id];
 return Array.isArray(rows)?rows.filter(row=>row&&mediaPath(row.thumb)&&mediaPath(row.image)&&["capture","illustration"].includes(row.kind)&&typeof row.caption==="string"&&typeof row.attribution==="string"&&typeof row.license==="string"&&typeof row.spoiler==="boolean"&&(!row.spoiler||prefs.spoilerLevel==="solution"||spoilerReveals.has(point.id))).slice(0,5):[];
}
function objectiveVisual(point,detail=false){
 const thumb=document.createElement("span");thumb.className="objective-thumb"+(detail?" detail-visual":"");thumb.style.setProperty("--thumb-color",visualColors[point.kind]||"#56718a");thumb.setAttribute("role","img");thumb.setAttribute("aria-label","Illustration de catégorie, pas une capture du jeu");const tag=document.createElement("span");tag.className="thumb-caption";tag.textContent="Illustration";thumb.append(visualIcon(point),tag);
 const row=mediaFor(point)[0];if(!row){
  if(!point.hintOnly&&ambientKinds.has(point.kind)){
   const img=document.createElement("img");img.className="ambient-photo";img.alt="";img.loading="lazy";img.decoding="async";
   img.hidden=true;img.addEventListener("load",()=>{thumb.classList.add("ambient");tag.textContent="Ambiance · hors jeu";img.hidden=false},{once:true});
   img.addEventListener("error",()=>img.remove(),{once:true});thumb.prepend(img);img.loading="eager";img.src="./art-"+point.kind+".webp";
  }
  return thumb;
 }
 const img=document.createElement("img");img.alt=row.caption;img.loading="lazy";img.decoding="async";img.hidden=true;thumb.prepend(img);img.loading="eager";img.addEventListener("load",()=>{img.hidden=false;thumb.replaceChildren(img,tag);tag.textContent=row.source?.includes("github.com/rolux/gtadb.org/")?"GTADB":row.kind==="capture"?"Capture":"Illustration";thumb.removeAttribute("role");thumb.removeAttribute("aria-label")},{once:true});img.addEventListener("error",()=>img.remove(),{once:true});img.src="./"+(detail?row.image:row.thumb);return thumb;
}
function mediaGallery(point){
 const rows=mediaFor(point);if(!rows.length)return objectiveVisual(point,true);
 const gallery=document.createElement("section");gallery.className="photo-gallery";const frame=document.createElement("div");frame.className="gallery-frame";frame.setAttribute("role","button");frame.tabIndex=0;frame.setAttribute("aria-label","Agrandir la photo");frame.setAttribute("aria-haspopup","dialog");const caption=document.createElement("details");caption.className="gallery-credit";if(rows.length===1)gallery.classList.add("single-photo");const picks=document.createElement("div");picks.className="gallery-picks";gallery.append(frame,picks,caption);
 const lightbox=document.createElement("dialog");lightbox.className="photo-lightbox";lightbox.setAttribute("aria-label","Aperçu de la photographie");
 const close=document.createElement("button");close.type="button";close.className="photo-lightbox-close";close.textContent="Fermer";close.setAttribute("aria-label","Fermer l’aperçu");
 const enlarged=document.createElement("img");enlarged.alt="";enlarged.decoding="async";lightbox.append(close,enlarged);gallery.append(lightbox);
 close.onclick=()=>lightbox.close();lightbox.addEventListener("click",event=>{if(event.target===lightbox)lightbox.close()});
 const controls=[];let generation=0,currentRow=null;
 function openLightbox(){if(!currentRow)return;enlarged.src="./"+currentRow.image;enlarged.alt=currentRow.caption;if(typeof lightbox.showModal==="function")lightbox.showModal();else window.open("./"+currentRow.image,"_blank","noopener")}
 frame.addEventListener("click",openLightbox);frame.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();openLightbox()}});
 function show(i){const row=rows[i],g=++generation;currentRow=row;for(const [j,b] of controls.entries())b.setAttribute("aria-pressed",String(j===i));frame.replaceChildren(objectiveVisual({...point,id:""},true));const img=document.createElement("img");img.alt=row.caption;img.decoding="async";img.onload=()=>{if(g===generation)frame.replaceChildren(img)};img.src="./"+row.image;const creditTitle=document.createElement("summary");creditTitle.textContent=row.source?.includes("github.com/rolux/gtadb.org/")?"GTADB · Image communautaire · CC BY 4.0":row.kind==="capture"?"Capture · Crédits et source":"Illustration · Crédits et source";caption.replaceChildren(creditTitle,document.createTextNode(row.caption+" · "+row.attribution+" · "+row.license));try{const u=new URL(row.source);if(u.protocol==="https:"&&!u.username&&!u.password){const a=document.createElement("a");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Source de l’image";caption.append(a)}if(row.license==="CC-BY-4.0"){const l=document.createElement("a");l.href="https://creativecommons.org/licenses/by/4.0/";l.target="_blank";l.rel="noopener noreferrer";l.textContent="Licence CC BY 4.0";caption.append(document.createTextNode(" · "),l)}}catch{}}
 rows.forEach((row,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Image "+(i+1)+" : "+row.caption);const img=document.createElement("img");img.src="./"+row.thumb;img.alt="";img.loading="lazy";img.onerror=()=>b.replaceChildren(visualIcon(point.kind));b.append(img);b.onclick=()=>show(i);controls.push(b);picks.append(b)});show(0);return gallery;
}
$("map-style").onclick=()=>{mapStyle=mapStyle==="tropical"?"atlas":mapStyle==="atlas"?"hd":"tropical";syncMapStyle();schedule()};
function syncMapStyle(){
 const label=mapStyle==="tropical"?"HD tropical":mapStyle==="hd"?"HD original":"Atlas vectoriel";
 const b=$("map-style");b.title=label+" · changer de fond";b.setAttribute("aria-label",b.title);b.dataset.style=mapStyle;
}
syncMapStyle();
function navigate(view){
 const headings={map:"Carte de Leonida",catalog:"Catalogue",favorites:"Mes favoris",progress:"Ma progression",settings:"Réglages",home:"Leonida"};
 $("view-heading").textContent=headings[view]||"Leonida";
 $("view-symbol").replaceChildren(visualIcon(({map:"map",catalog:"collection",favorites:"favorite",progress:"progress",settings:"settings"})[view]||"home"));
 const quick=$("quickgoals"),toolbar=$("discovery-toolbar"),filters=$("catalog-filters");
 if(view==="catalog"){$("catalog-grid").parentElement.after(toolbar);filters.querySelector("summary").after(quick);filters.open=false}
 else{document.querySelector("main.layout").before(toolbar);if(view==="map")$("map").after(quick);else toolbar.append(quick)}
 if(view==="settings"){
  document.body.dataset.view="settings";nearSelected=null;detailSource=null;
  for(const q of document.querySelectorAll(".bottom-nav button"))q.removeAttribute("aria-current");
  $("position-panel").open=true;window.scrollTo({top:0,behavior:"instant"});return;
 }
 const items=[...document.querySelectorAll(".bottom-nav button")],b=items.find(x=>x.dataset.view===view);if(!b)return;
 for(const q of items)q.removeAttribute("aria-current");b.setAttribute("aria-current","true");document.body.dataset.view=view;nearSelected=null;detailSource=null;
 const target=$(b.dataset.section);
 if(view==="home")window.scrollTo({top:0,behavior:"instant"});
 else if(view==="favorites"){target.closest("details").open=true;target.closest("details").scrollIntoView({block:"start",behavior:"instant"})}
 else if(view==="catalog"){if(prefs.goal==="essential"){$("goal").value="all";$("radius").value="1500";$("goal").dispatchEvent(new Event("change"))}window.scrollTo({top:0,behavior:"instant"})}
 else if(view==="map"){if(!mapInitialized){if(data.position)focus(data.position);else overview();mapInitialized=true}window.scrollTo({top:0,behavior:"instant"})}
 else target.scrollIntoView({block:"start",behavior:"instant"});
 renderNearby();schedule();
}
function initNavigation(){
 const items=[...document.querySelectorAll(".bottom-nav button")];
 const favorite='<path d="m12 21-8-8C-2 6 7 1 12 8c5-7 14-2 8 5z"/>';
 visualIcons.favorite=favorite;
 visualIcons.settings='<circle cx="12" cy="12" r="3"/><path d="M12 2l2 3 3-.5 2.5 2.5-.5 3 3 2-3 2 .5 3-2.5 2.5-3-.5-2 3-2-3-3 .5-2.5-2.5.5-3-3-2 3-2-.5-3L7.5 4.5l3 .5z"/>';
 for(const [i,b] of items.entries()){b.prepend(visualIcon(["home","map","collection","favorite","progress"][i]));b.onclick=()=>navigate(b.dataset.view)}
 $("hero-map").onclick=$("home-map-shortcut").onclick=()=>navigate("map");
 $("home-progress").onclick=()=>navigate("progress");
 $("story-context-shortcut").onclick=()=>{navigate("catalog");$("catalog-filters").open=true;$("story-context").open=true;$("storychapter").focus();$("story-context").scrollIntoView({block:"center",behavior:"instant"})};
 $("home-catalog").onclick=()=>{navigate("catalog");$("goal").value="all";$("radius").value="1500";$("goal").dispatchEvent(new Event("change"))};
 $("home-favorites-shortcut").onclick=()=>navigate("favorites");
 $("home-backup-shortcut").onclick=()=>{navigate("progress");$("backup-panel").open=true;$("backup-panel").scrollIntoView({block:"start",behavior:"instant"})};
 $("home-settings-shortcut").onclick=()=>navigate("settings");
 $("home-backup-shortcut").prepend(visualIcon("collection"));$("home-settings-shortcut").prepend(visualIcon("settings"));
 $("home-map-shortcut").prepend(visualIcon("map"));$("home-favorites-shortcut").prepend(visualIcon("favorite"));
 for(const layout of ["list","grid"]){$("catalog-"+layout).onclick=()=>{$("nearby").dataset.layout=layout;for(const kind of ["list","grid"])$("catalog-"+kind).setAttribute("aria-pressed",String(kind===layout))}}
 $("home-settings").onclick=()=>navigate("settings");
 const menu=$("home-menu-dialog"),trigger=$("home-menu");
 trigger.onclick=()=>{if(!menu.open){menu.showModal();trigger.setAttribute("aria-expanded","true");$("home-menu-close").focus()}};
 $("home-menu-close").onclick=()=>menu.close();
 menu.addEventListener("close",()=>{trigger.setAttribute("aria-expanded","false");if(document.body.dataset.view==="home")trigger.focus({preventScroll:true})});
 menu.addEventListener("click",e=>{if(e.target===menu){const r=menu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close()}});
 for(const b of menu.querySelectorAll("[data-menu-view]")){
  const view=b.dataset.menuView;b.prepend(visualIcon(({catalog:"collection",favorites:"favorite",backup:"collection"})[view]||view));
  b.onclick=()=>{menu.close();if(view==="backup")$("home-backup-shortcut").click();else navigate(view)};
 }
 for(const b of $("catalog-status").querySelectorAll("[data-progress-filter]"))b.onclick=()=>{$("hidedone").value=b.dataset.progressFilter;$("hidedone").dispatchEvent(new Event("change"))};
 $("catalog-favorites-shortcut").onclick=()=>navigate("favorites");
 $("catalog-filter-toggle").onclick=()=>{$("catalog-filters").open=!$("catalog-filters").open};
 $("catalog-filters").addEventListener("toggle",()=>{$("catalog-filter-toggle").setAttribute("aria-expanded",String($("catalog-filters").open))});
 $("catalog-more").onclick=()=>{const next=N.limits.find(x=>x>prefs.limit);if(next){$("pointlimit").value=String(next);$("pointlimit").dispatchEvent(new Event("change"))}};
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.dataset.view==="detail")closeDetail()});

}

function applyTheme(){
 const dark=personal.theme!=="light",toggle=$("theme-toggle");
 document.documentElement.dataset.theme=dark?"dark":"light";
 toggle.setAttribute("aria-pressed",String(dark));toggle.textContent=dark?"☀":"☾";
 document.querySelector('meta[name="theme-color"]').content=dark?"#0c101c":"#f6f1f5";
 schedule();
}
$("theme-toggle").onclick=()=>{personal.theme=personal.theme==="light"?"dark":"light";applyTheme();store()};
function size(){return [c.clientWidth,c.clientHeight]}
function overview(){let [w,h]=size();if(!w||!h)return;view={x:400.25,y:488.315,scale:Math.min(Math.max(1,w-28)/378,Math.max(1,h-28)/547)};schedule()}
function zoom(f,x=c.clientWidth/2,y=c.clientHeight/2){let [w,h]=size();view=M.constrain(M.zoomAt(view,w,h,x,y,f,Math.min(w,h)/1200,64),w,h);schedule()}
function focus(p){let [w,h]=size();view={x:p.x,y:p.y,scale:Math.max(view.scale,4)};schedule()}
function schedule(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;draw()})}}
function button(t,fn){let b=document.createElement("button");b.textContent=t;b.onclick=fn;return b}
function msg(parent,text){let p=document.createElement("p");p.textContent=text;parent.append(p)}
function setMode(next){mode=next;draft=null;formPoint=null;$("pointform").classList.add("hidden");$("confirm").classList.toggle("hidden",!mode);$("pick").classList.toggle("hidden",!!mode);$("add").classList.toggle("hidden",!!mode);$("cancel").classList.toggle("hidden",!mode);$("map").classList.toggle("select-mode",!!mode);c.classList.toggle("selecting",!!mode);$("confirm").textContent=mode==="position"?"Confirmer ma position":"Confirmer le repère";hint(mode?"Appuie sur le point souhaité ou place-le au centre, puis confirme.":"Glisse et zoome librement. Choisis « Me positionner » pour indiquer où tu es.");schedule()}
function selected(){return draft||{x:view.x,y:view.y}}
function confirmPoint(){let p=selected();if(!ready||!M.valid(p)){hint("Attends le chargement du fond et sélectionne un point valide.");return}
 if(mode==="position"){data.position={x:p.x,y:p.y,at:new Date().toISOString()};setMode(null);store();render();hint("Position manuelle enregistrée.");}
 else if(mode==="point"){formPoint={...p};mode=null;draft=null;$("confirm").classList.add("hidden");$("pick").classList.add("hidden");$("add").classList.add("hidden");$("map").classList.remove("select-mode");c.classList.remove("selecting");$("pointform").classList.remove("hidden");$("pointform").closest("details").open=true;$("name").focus();hint("Donne un nom à ce repère.");schedule()}
}
function render(){
 $("position").textContent=data.position?(data.position.label||"Position choisie sur la carte"):"Non renseignée";
 $("positiondetail").textContent=data.position?(data.position.approximate?"Position approximative · ":"Dernière position manuelle · ")+(data.position.at?new Date(data.position.at).toLocaleString("fr-FR"):"date inconnue"):"Sélectionne ta position sur la carte.";
 $("forget").classList.toggle("hidden",!data.position);
 renderNearby();
 const list=$("points");list.replaceChildren();if(!data.points.length)msg(list,"Aucun repère enregistré.");
 for(let p of data.points)list.append(row(p,true));
 renderProgress();
 renderCatalog();
 schedule();
}
const savePrefs=store;

function stateRecord(point, field){
 const book=personal[field];
 return [point.id,...(point.aliasIds||[])].map(id=>book[id]).filter(Boolean)
  .reduce((latest,value)=>!latest||(Date.parse(value.at)||0)>(Date.parse(latest.at)||0)?value:latest,null);
}
function checked(point){return stateRecord(point,"progress")?.value===true}
function setChecked(point,value){
 const key=point.id,previous=stateRecord(point,"progress");
 lastCompletion={key,previous,repeatable:journal.entries[key]?.repeat==="repeatable"};
 personal.progress[key]={value,at:new Date().toISOString()};
 const saved=store();render();
 if(saved)hint(value?(lastCompletion.repeatable?"Passage noté. L’activité reste disponible.":"Objectif terminé."):"Objectif rouvert.");
 if(document.body.dataset.view!=="detail")undoNearby.focus({preventScroll:true});
}
function completionButton(point){
 const done=checked(point),repeatable=point.repeat==="repeatable";
 const b=button(done?"✓":"○",()=>setChecked(point,!done));
 b.className="progress-check";
 b.setAttribute("aria-pressed",String(done));
 b.setAttribute("aria-label",(done?"Rouvrir « ":repeatable?"Noter un passage pour « ":"Terminer « ")+point.name+" »");
 return b;
}
const trackedCategories=[["collection","Collections"],["money","Argent"],["weapons","Armes"],["vehicles","Véhicules"],["activities","Activités"],["secrets","Secrets"],["missions","Missions"]];
function browseProgress(kind){
 $("catalog-photos-only").checked=false;
 const tab=document.querySelector('[data-section="discover-panel"]');
 tab.click();$("goal").value=kind;$("radius").value="1500";$("hidedone").value="remaining";$("nearquery").value="";$("goal").dispatchEvent(new Event("change"));
 window.scrollTo({top:0,behavior:"instant"});
}
function updateReferenceRing(id,done,total){
 const host=$(id),arc=host.querySelector(".ring-filled");
 const ratio=total>0?Math.min(100,Math.max(0,100*done/total)):0;
 arc.style.strokeDasharray=ratio+" 100";
 arc.style.opacity=ratio>0?"1":"0";
 // A full ring should close without a visible seam.
 arc.style.strokeLinecap=ratio===100?"butt":"round";
}
function renderHomeDashboard(tracking,done,total,percent){
 const fmt=n=>n.toLocaleString("fr-FR");
 $("home-percent").textContent=total?percent+" %":"—";
 updateReferenceRing("home-ring",done,total);
 $("home-total").textContent=fmt(done)+" / "+fmt(total)+" objectifs cochés";
 $("home-bar").max=total||1;$("home-bar").value=done;
 $("home-remaining").textContent=fmt(total-done)+" restants";
 const grid=$("home-categories");grid.replaceChildren();
 for(const kind of ["secrets","weapons","collection","activities","vehicles","money","missions"]){
  const points=tracking.filter(p=>p.kind===kind);if(!points.length)continue;
  const n=points.filter(checked).length,pct=Math.floor(n/points.length*100),name=trackedCategories.find(x=>x[0]===kind)[1];
  const card=button("",()=>browseProgress(kind));card.className="home-category"+(ambientKinds.has(kind)?" has-art":"");card.dataset.kind=kind;card.style.setProperty("--category-color",visualColors[kind]);
  const art=visualIcon(kind);art.classList.add("category-art");
  const title=document.createElement("span");title.className="home-category-title";title.append(visualIcon(kind),document.createTextNode(name));
  const meta=document.createElement("span");meta.className="home-category-meta";const number=document.createElement("strong");number.textContent=pct+" %";meta.append(document.createTextNode(fmt(n)+" / "+fmt(points.length)),number);
  const bar=document.createElement("progress");bar.max=points.length;bar.value=n;bar.setAttribute("aria-label",name);
  card.setAttribute("aria-label",name+" : "+fmt(n)+" sur "+fmt(points.length)+" objectifs cochés");const info=document.createElement("span");info.className="home-category-info";info.append(title,meta,bar);card.append(art,info);if(n===points.length){const check=document.createElement("span");check.className="home-category-complete";check.textContent="✓";check.setAttribute("aria-hidden","true");card.append(check)}grid.append(card);
 }
}
function renderProgressDashboard(known,favorites){
 const tracking=known.filter(p=>trackedCategories.some(([k])=>k===p.kind));
 const total=tracking.length,done=tracking.filter(checked).length;
 const percent=total?Math.floor(done/total*100):0,fmt=n=>n.toLocaleString("fr-FR");
 renderHomeDashboard(tracking,done,total,percent);
 $("progress-percent").textContent=total?percent+" %":"—";
 updateReferenceRing("progress-ring",done,total);
 $("progress-total-bar").max=total||1;$("progress-total-bar").value=done;
 $("progress-ring").setAttribute("aria-label",total?fmt(done)+" sur "+fmt(total)+" objectifs cochés":"Catalogue indisponible");
 $("progress-total").textContent=fmt(done)+" / "+fmt(total)+" objectifs";
 $("progress-remaining").textContent=fmt(total-done)+" restants";
 $("progress-favorites").textContent=fmt(favorites)+" favoris";
 const grid=$("progress-categories");grid.replaceChildren();
 for(const [kind,label] of trackedCategories){
  const points=tracking.filter(p=>p.kind===kind);if(!points.length)continue;
  const n=points.filter(checked).length,pct=Math.floor(n/points.length*100);
  const card=button("",()=>browseProgress(kind));card.className="progress-category";card.style.setProperty("--category-color",visualColors[kind]||"#56718a");
  const header=document.createElement("span");header.className="category-heading";header.append(visualIcon(kind));const name=document.createElement("strong");name.textContent=label;header.append(name);
  const value=document.createElement("span");value.className="category-value";value.textContent=pct+" %";
  const count=document.createElement("span");count.className="category-count";count.textContent=fmt(n)+" / "+fmt(points.length)+" cochés";
  const bar=document.createElement("progress");bar.max=points.length;bar.value=n;bar.setAttribute("aria-label",label);
  card.setAttribute("aria-label",label+" : "+count.textContent+". Afficher les objectifs restants");card.append(header,value,count,bar);grid.append(card);
 }
}

function renderProgress(){
 const known=pool();
 const completed=known.filter(checked).length;
 const favorites=known.filter(point=>stateRecord(point,"favorites")?.value===true).length;
 renderProgressDashboard(known,favorites);
 $("progress-count").textContent=`${completed} objectifs cochés · ${favorites} favoris`;
 $("undo-progress").disabled=!lastCompletion;
 undoNearby.hidden=!lastCompletion;
 const collection=known.filter(point=>point.kind==="collection");
 $("collection-progress-region").hidden=!collection.length;
 if(collection.length){
  const found=collection.filter(checked).length;
  $("collection-progress").max=collection.length;
  $("collection-progress").value=found;
  $("collection-count").textContent=`Collections du catalogue · ${found}/${collection.length}`;
 }
 const favoriteList=$("favorite-results");favoriteList.replaceChildren();
 const points=known.filter(point=>stateRecord(point,"favorites")?.value&&visibleSpoiler(point));
 for(const point of points.slice(0,50)){
  const item=document.createElement("li");item.append(button(point.name,()=>chooseNearby(point)));favoriteList.append(item);
 }
 if(!points.length){const empty=document.createElement("li");empty.textContent="Aucun favori à afficher.";favoriteList.append(empty)}
 try{$("restore-backup").disabled=!localStorage.getItem(P.recoveryKey)}catch{$("restore-backup").disabled=true}
}
function undoCompletion(){
 if(!lastCompletion)return;
 const {key,previous}=lastCompletion;
 personal.progress[key]={value:previous?.value===true,at:new Date().toISOString()};
 lastCompletion=null;
 const saved=store();render();if(saved)hint("Dernière modification annulée.");
}
$("undo-progress").onclick=undoCompletion;
const undoNearby=button("Annuler la dernière coche",undoCompletion);
undoNearby.id="undo-nearby";undoNearby.hidden=true;$("nearby").before(undoNearby);

let pendingImport=null;
const backupStatus=message=>{$("backup-status").textContent=message};
function describeBackup(state){
 const stats=P.summary(state);
 return `${stats.points} repères, ${stats.objectives} objectifs cochés, ${stats.favorites} favoris, ${stats.notes} notes, ${stats.observations} relevés${stats.position?" et une position enregistrée":""}.`;
}
function importResult(){
 return $("import-strategy").value==="merge"?P.merge(currentPersonal(),pendingImport):pendingImport;
}
function previewImport(){
 $("backup-preview").hidden=!pendingImport;
 if(!pendingImport)return;
 $("backup-summary").textContent="Contenu du fichier · "+describeBackup(pendingImport);
 try{
  const result=importResult();P.encode(result);
  $("backup-impact").textContent="Après import · "+describeBackup(result);
  $("apply-backup").disabled=false;
 }catch{
  $("backup-impact").textContent="La fusion dépasse les limites de stockage. Tu peux choisir le remplacement ou conserver tes données.";
  $("apply-backup").disabled=true;
 }
}
function usePersonal(next){
 personal=next;data=next.map;prefs=next.prefs;journal=next.journal;circuitEnabled=false;applyTheme();
 lastCompletion=null;nearSelected=null;
 syncNearbyFields();refreshPositionPlaces();
 if(document.body.dataset.view==="detail")navigate("catalog");if(data.position)focus(data.position);else overview();
 render();
}
$("export-backup").onclick=()=>{
 try{
  const blob=new Blob([P.encode(currentPersonal())],{type:"application/json"});
  const url=URL.createObjectURL(blob),download=document.createElement("a");
  download.href=url;download.download=`leonida-sauvegarde-${new Date().toISOString().slice(0,10)}.json`;
  document.body.append(download);download.click();download.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  backupStatus("Sauvegarde prête à conserver sur ton appareil.");
 }catch{backupStatus("Impossible d’exporter la sauvegarde.")}
};
$("import-backup").onchange=async()=>{
 const file=$("import-backup").files[0];
 pendingImport=null;previewImport();backupStatus("");
 if(!file)return;
 try{
  if(file.size>P.maxBytes)throw Error("size");
  const parsed=P.decode(await file.text());
  if($("import-backup").files[0]!==file)return;
  pendingImport=parsed;$("import-strategy").value="merge";previewImport();
 }catch{
  if($("import-backup").files[0]===file)backupStatus("Ce fichier n’est pas une sauvegarde Leonida v1 valide.");
 }
};
$("import-strategy").onchange=previewImport;
$("apply-backup").onclick=()=>{
 if(!pendingImport)return;
 try{
  const before=currentPersonal(),next=importResult();
  P.apply(localStorage,before,next);
  pendingImport=null;$("import-backup").value="";previewImport();usePersonal(next);
  backupStatus("Import terminé. L’état précédent peut être restauré.");
 }catch{backupStatus("Import impossible. Tes données actives sont conservées.")}
};
$("restore-backup").onclick=()=>{
 try{
  const next=P.decode(localStorage.getItem(P.recoveryKey));
  P.apply(localStorage,currentPersonal(),next);usePersonal(next);
  backupStatus("Sauvegarde précédente restaurée.");
 }catch{backupStatus("Restauration impossible. Tes données actives sont conservées.")}
};
window.addEventListener("storage",event=>{
 if(event.key!==P.key)return;
 try{usePersonal(P.load(localStorage));previewImport()}catch{hint("Impossible de relire la sauvegarde locale.")}
});
const typeFR={safe:"Coffre",store:"Magasin",towatm:"Distributeur",bank:"Banque",payday:"Paiement",gang:"Gang",fence:"Receleur",vehicle:"Véhicule",weapon:"Arme",knife:"Couteau",card:"Carte à collectionner",package:"Colis",waink:"Objet à collectionner",magazine:"Magazine",meteorite:"Météorite",streetart:"Art de rue",bookswap:"Échange de livres",playlist:"Playlist",bottle:"Bouteille",treasure:"Trésor",mural:"Fresque",event:"Événement",stunt:"Cascade",race:"Course",hoop:"Panier",arcade:"Arcade",drone:"Drone",fishing:"Pêche",smash:"Objet à détruire",basejump:"Saut en parachute",range:"Stand de tir",leisure:"Loisir",meditation:"Méditation",hunting:"Chasse",bridge:"Pont",shop:"Commerce",food:"Restauration",civic:"Service public",safehouse:"Planque",transport:"Transport",secret:"Secret",easteregg:"Clin d’œil",mystery:"Mystère",mission:"Mission",other:"Repère géographique",building:"Bâtiment"};
function syncNearbyFields(){
 const values={goal:prefs.goal,pointlimit:prefs.limit,radius:prefs.radius,moneysort:prefs.moneySort,repeatfilter:prefs.repeatFilter,
  hidedone:prefs.progress,spoilers:prefs.spoilerLevel,storychapter:prefs.chapter??"",storycutter:prefs.cutter};
 for(const [id,value] of Object.entries(values))$(id).value=value;
 const toggles={remembergoal:prefs.rememberGoal,hiddenmoney:prefs.hiddenMoney,knownonly:prefs.knownOnly,
  jammer:prefs.jammer,vault:prefs.vault,showlocked:prefs.showLocked};
 for(const [id,value] of Object.entries(toggles))$(id).checked=value;
}
const subtypeFR={"easter egg":"Secret / clin d’œil","yellow loot box":"Caisse de butin jaune","scoop container":"Conteneur Scoop","unique weapon":"Arme unique","weapon pickup":"Arme à récupérer","luxury watch":"Montre de luxe","wyman car":"Véhicule Wyman","standout vehicle":"Véhicule remarquable","cocaine flamingo":"Flamant à collectionner","waink noflusher":"Scan WAiNK NoFlusher","helipad":"Héliport","kitty litter lab":"Laboratoire Kitty Litter","car meet":"Rassemblement automobile","landmark":"Lieu remarquable","city / town":"Ville ou commune"};
Object.assign(subtypeFR,{"1010 mural":"Fresque 1010","atm":"Distributeur de billets","ahol street art":"Art de rue Ahol","airport":"Aéroport","ammu-nation":"Ammu-Nation","arcade":"Salle d’arcade","base jump":"BASE jump","bank":"Banque","bar":"Bar","basketball hoop":"Panier de basket","book swap":"Échange de livres","bus stop":"Arrêt de bus","cafe takeout":"Café et vente à emporter","café and takeout":"Café et vente à emporter","car wash":"Station de lavage","cinema":"Cinéma","clothes shop":"Boutique de vêtements","collectible card":"Carte à collectionner","comic":"Bande dessinée","comics":"Bande dessinée","convenience store":"Supérette","drone race":"Course de drones","ev charger":"Borne de recharge","electronics":"Électronique","fence":"Receleur","ferry":"Ferry","fire station":"Caserne de pompiers","fishing spot":"Lieu de pêche","food and drink":"Restauration","gang operation":"Activité de gang","gang compound":"Repère de gang","garage":"Garage","gas station":"Station-service","golf":"Golf","gym":"Salle de sport","hair salon":"Salon de coiffure","hidden package":"Colis caché","hospital":"Hôpital","hunting":"Chasse","knife flight":"Vol sur la tranche","liquor store":"Magasin de boissons alcoolisées","magazine":"Magazine","marina":"Port de plaisance","meditation spot":"Lieu de méditation","message in a bottle":"Message dans une bouteille","meteorite":"Météorite","mini golf":"Mini-golf","mod shop":"Atelier de personnalisation","nightclub":"Boîte de nuit","parachuting":"Parachutisme","pay 'n' spray":"Pay 'n' Spray","payday loan":"Prêt sur salaire","police station":"Commissariat","pool":"Piscine","race":"Course","random event":"Événement aléatoire","safe":"Coffre","safehouse":"Planque","shoe shop":"Magasin de chaussures","shooting range":"Stand de tir","smash 'n' grab":"Vol à la vitrine","station":"Gare ou station","street food":"Restauration de rue","stunt jump":"Saut acrobatique","style magazine":"Magazine de mode","tattoo parlour":"Salon de tatouage","towable atm":"Distributeur remorquable","treasure":"Trésor","under the bridge":"Passage sous un pont","unique playlist":"Playlist unique","vehicle rental":"Location de véhicules","vehicle request":"Demande de véhicule","vehicle spawn":"Point d’apparition de véhicule","waink curiosity":"Curiosité WAiNK","waink landmark":"Lieu remarquable WAiNK","waink sculpture":"Sculpture WAiNK"});
function translatedType(p){if(p.frLabel)return p.frLabel;if(typeof p.label==="string"&&/ card$/i.test(p.label)&&p.label.toLowerCase()!=="collectible card")return "Carte — "+p.label.replace(/ card$/i,"");return subtypeFR[String(p.label||"").toLowerCase()]||(p.kind==="secrets"?"Secret / clin d’œil":typeFR[p.type]||N.types[p.kind]||"Lieu")}
function initNearby(){
 const primary=["essential","all","money","vehicles","weapons","collection","secrets","activities","missions","explore"];
 const groups=[["Objectifs de jeu",primary],["Lieux et services",Object.keys(N.types).filter(v=>!primary.includes(v))]];
 for(const [label,ids] of groups){const group=document.createElement("optgroup");group.label=label;for(const id of ids)group.append(new Option(N.types[id],id));$("goal").append(group)}
 for(const goal of ["essential","all","money","vehicles","weapons","collection","secrets","activities","missions","services","transport","explore"]){
  const action=button(goal==="money"?"Argent":N.types[goal],()=>{$("goal").value=goal;if(!data.position&&goal!=="essential")$("radius").value="1500";$("goal").dispatchEvent(new Event("change"))});action.prepend(visualIcon(goal));action.style.setProperty("--category-color",visualColors[goal]);action.dataset.goal=goal;$("quickgoals").append(action);
 }
 for(const limit of N.limits)$("pointlimit").add(new Option(limit===0?"Aucun":String(limit),limit));
 for(const radius of N.radii)$("radius").add(new Option(({8:"Très proche",25:"Quartier",75:"Secteur",200:"Grande zone",1500:"Toute la carte"})[radius],radius));
 syncNearbyFields();
 $("subtype").onchange=()=>{prefs=N.options({...prefs,subtype:$("subtype").value});savePrefs();renderNearby()};
 function change(){
  if($("spoilers").value!==prefs.spoilerLevel){spoilerReveals.clear();nearSelected=null;detailSource=null;catalogSelection=null}
  prefs=N.options({goal:$("goal").value,rememberGoal:$("remembergoal").checked,limit:+$("pointlimit").value,radius:+$("radius").value,
   progress:$("hidedone").value,spoilerLevel:$("spoilers").value,moneySort:$("moneysort").value,hiddenMoney:$("hiddenmoney").checked,
   chapter:$("storychapter").value?+$("storychapter").value:null,cutter:$("storycutter").value,knownOnly:$("knownonly").checked,jammer:$("jammer").checked,vault:$("vault").checked,showLocked:$("showlocked").checked,
   repeatFilter:$("repeatfilter").value,subtype:$("goal").value===prefs.goal?prefs.subtype:""});
  savePrefs();refreshPositionPlaces();renderNearby();renderProgress();
 }
 for(const id of ["goal","pointlimit","radius","hidedone","spoilers","moneysort","hiddenmoney","knownonly","jammer","vault","showlocked","storychapter","storycutter","repeatfilter","remembergoal"])$(id).onchange=change;
 $("nearquery").oninput=renderNearby;
 $("catalog-photos-only").onchange=()=>{renderNearby()};
 $("catalog-photo-reset").onclick=()=>{$("catalog-photos-only").checked=false;renderNearby()};
}
let mergedCache=null,mergedA=null,mergedB=null;
function merged(){if(mergedA!==activities||mergedB!==catalog){mergedCache=N.mergeCatalogs(activities,catalog);mergedA=activities;mergedB=catalog}return mergedCache}
function pool(){return [...merged().points,...data.points.filter(p=>!p.id.startsWith("gtadb:")&&!p.id.startsWith("open-gta6:")).map(p=>({...p,kind:p.kind==="discovery"?"explore":p.kind==="other"?"personal":p.kind,source:"Repère personnel",confidence:"personal",spoiler:false}))]}
const dollars=n=>new Intl.NumberFormat("fr-FR",{maximumFractionDigits:0}).format(n)+" $";
function gainLabel(p){if(prefs.moneySort==="rate")return p.observation?dollars(Math.round(p.observation.rate))+"/min · "+p.observation.n+" relevé(s)":"Rentabilité non mesurée";return p.knownGain?(p.gain_min===p.gain_max?dollars(p.gain_max):dollars(p.gain_min)+" – "+dollars(p.gain_max)):"Butin inconnu";}
function renderNearby(){
 $("cluster-panel").hidden=true;
 $("explorertitle").textContent=document.body.dataset.view==="catalog"?(prefs.goal==="all"?"Catalogue":N.types[prefs.goal]||"Catalogue"):prefs.goal==="essential"?(data.position?"L’essentiel autour de moi":"L’essentiel de Leonida"):"Que faire autour de moi ?";
 $("essentialhint").classList.toggle("hidden",prefs.goal!=="essential");
 $("essentialhint").textContent=data.position?"Sélection de points importants dans ta zone, selon les informations communautaires disponibles.":"Sélection sur l’ensemble de la carte. Indique ta position pour l’adapter à ton quartier.";
 for(const b of $("quickgoals").children)b.setAttribute("aria-pressed",String(b.dataset.goal===prefs.goal));
 const source=pool().filter(p=>visibleSpoiler(p)||prefs.spoilerLevel==="hints").map(p=>{
  if(!visibleSpoiler(p))return J.enrich({...p,name:"Secret à découvrir",area:"",label:"Secret",frLabel:"Secret",hintOnly:true,recorded:checked(p)},journal);
  return J.enrich({...p,originalLabel:p.label,label:translatedType(p),frLabel:translatedType(p),recorded:checked(p)},journal);
 });
 const types=[...new Set(source.filter(p=>prefs.goal==="money"?(p.money||p.kind==="money"):p.kind===prefs.goal).map(p=>p.frLabel))].sort((a,b)=>a.localeCompare(b,"fr"));
 $("subtypefield").classList.toggle("hidden",types.length<2);
 $("subtype").replaceChildren(new Option("Tous les types",""),...types.map(type=>new Option(type,type)));
 if(activityLoaded&&catalog.length&&!types.includes(prefs.subtype))prefs.subtype="";
 $("subtype").value=prefs.subtype;
 $("moneysettings").classList.toggle("hidden",prefs.goal!=="money");
 const done=source.filter(p=>checked(p)&&p.repeat!=="repeatable").map(p=>p.id);
 const photoOnly=document.body.dataset.view==="catalog"&&$("catalog-photos-only").checked;
 const visibleSource=photoOnly?source.filter(p=>mediaFor(p).some(r=>r.kind==="capture")):source;
 $("catalog-photo-reset").hidden=!photoOnly;
 const result=N.select(visibleSource,data.position,prefs,$("nearquery").value,done);
 nearResult=result.points;
 const el=$("nearby");el.replaceChildren();
 $("coverage").textContent=(activityLoaded?activities.length+" fiches Open GTA 6 Map":"Catalogue d’activités indisponible")+" · "+catalog.length+" lieux GTADB · "+merged().aliases.size+" doublons d’affichage rapprochés. Sources communautaires non vérifiées individuellement.";
 $("nearcount").textContent=!data.position&&prefs.goal!=="essential"&&prefs.radius!==1500?"Indique ta position ou choisis Toute la carte.":nearResult.length+" affichés / "+result.total+" trouvés"+(photoOnly?" · avec photo":"")+(prefs.goal==="money"?" · "+result.known+" montants documentés":"");
 if((data.position||prefs.goal==="essential"||prefs.radius===1500)&&!nearResult.length)msg(el,prefs.limit===0?"Affichage des points désactivé.":photoOnly?"Aucune photo disponible pour ces filtres. Affiche aussi les fiches sans photo.":"Aucun résultat. Essaie un rayon plus large ou une autre catégorie.");
 if(nearSelected&&!nearResult.some(p=>p.id===nearSelected)&&document.body.dataset.view!=="detail")nearSelected=null;
 if(document.body.dataset.view==="detail"){
 const point=source.find(p=>p.id===nearSelected);
 detailSource=point?N.select([point],null,{...prefs,goal:"all",radius:1500,limit:5,progress:"all",subtype:""},"",done).points[0]||point:null;
 }
 const title=$("catalog-category-title"),hero=$("catalog-hero"),kind=prefs.goal;
 if(document.body.dataset.view==="catalog"){$("view-heading").textContent=kind==="all"?"Catalogue":N.types[kind]||"Catalogue";$("view-symbol").replaceChildren(visualIcon(kind==="all"?"collection":kind))}
 title.textContent=kind==="all"?"Catalogue":N.types[kind]||"Catalogue";
 $("catalog-category-icon").replaceChildren(visualIcon(kind));
 hero.style.setProperty("--category-color",visualColors[kind]||"#ff70bd");
 hero.dataset.all=String(kind==="all");
 const categoryPoints=merged().points.filter(p=>p.kind===kind),categoryDone=categoryPoints.filter(checked).length,categoryPercent=categoryPoints.length?Math.floor(100*categoryDone/categoryPoints.length):0;
 hero.dataset.progress=String(kind!=="all"&&categoryPoints.length>0);updateReferenceRing("catalog-category-ring",categoryDone,categoryPoints.length);$("catalog-category-percent").textContent=categoryPercent+" %";$("catalog-category-done").textContent=categoryDone.toLocaleString("fr-FR")+" / "+categoryPoints.length.toLocaleString("fr-FR")+" cochés";
 hero.dataset.art=String(ambientKinds.has(kind));hero.style.setProperty("--catalog-photo",ambientKinds.has(kind)?'url("./art-'+kind+'.webp")':"none");
 const intros={secrets:"Mystères, lieux insolites et découvertes à travers Leonida.",vehicles:"Véhicules et lieux associés répertoriés dans Leonida.",weapons:"Armes et emplacements documentés par les sources communautaires.",collection:"Objets et collections à découvrir.",activities:"Activités et expériences à travers Leonida.",money:"Opportunités et butins documentés."};
 $("catalog-category-count").textContent=intros[kind]||result.total.toLocaleString("fr-FR")+" résultats · sources communautaires";
 for(const b of $("catalog-status").querySelectorAll("[data-progress-filter]")){
  const mode=b.dataset.progressFilter;b.setAttribute("aria-pressed",String(mode===prefs.progress));
  if(document.body.dataset.view==="catalog"){
   const count=mode===prefs.progress?result.total:N.select(visibleSource,data.position,{...prefs,progress:mode,limit:0},$("nearquery").value,done).total;
   b.textContent=({all:"Tous",remaining:"À faire",finished:"Terminés"})[mode]+" ("+count.toLocaleString("fr-FR")+")";
  }
 }
 $("catalog-more").hidden=result.total<=nearResult.length||prefs.limit>=Math.max(...N.limits);
 for(const [i,p] of nearResult.entries()){
  const row=document.createElement("div"),b=button("",()=>chooseNearby(p));
  row.className="nearby-row";row.style.setProperty("--row-accent",visualColors[p.kind]||"#83a8ce");row.dataset.done=String(checked(p));b.className="nearitem";b.setAttribute("aria-pressed",String(nearSelected===p.id));
  const content=document.createElement("div"),name=document.createElement("strong"),sub=document.createElement("small");
  name.textContent=p.name;
  sub.textContent=translatedType(p)+(p.area?" · "+p.area:"")+(p.done?" · Terminé":checked(p)?" · Passage noté":"")+(prefs.goal==="money"?" · "+gainLabel(p)+(p.hidden_money?" · Caché":"")+(p.blocked?" · Prérequis non rempli":""):"");
  const richCard=document.body.dataset.view==="catalog"&&!p.hintOnly;
  if(richCard)sub.textContent=[p.area,p.done?"Terminé":checked(p)?"Passage noté":"",prefs.goal==="money"?gainLabel(p)+(p.hidden_money?" · Caché":"")+(p.blocked?" · Prérequis non rempli":""):""].filter(Boolean).join(" · ");
  content.append(name);if(sub.textContent)content.append(sub);
  if(!p.hintOnly&&p.access&&p.access.state!=="unknown"&&!checked(p)){const access=document.createElement("small");access.className="highlight-reason";access.textContent=p.access.reason;content.append(access)}
  if(richCard){
   const allowed=!p.spoiler||prefs.spoilerLevel==="solution"||spoilerReveals.has(p.id);
   if(allowed&&typeof p.description_fr==="string"&&p.description_fr.trim()){
    const summary=document.createElement("small");summary.className="catalog-card-description";summary.textContent=p.description_fr.trim();content.append(summary);
   }
   const tag=document.createElement("span");tag.className="catalog-card-type";tag.textContent=translatedType(p);content.append(tag);
  }
  if(p.highlight){const reason=document.createElement("small");reason.className="highlight-reason";reason.textContent=p.highlight.reason+(p.knownGain?" · "+dollars(p.gain_max)+" max annoncé":"");content.append(reason)}
  b.append(objectiveVisual(p),content);row.append(b);if(!p.hintOnly){const actions=document.createElement("div");actions.className="catalog-row-actions";actions.append(completionButton(p),favoriteButton(p,true));row.append(actions)}el.append(row);
 }
 renderDetails();schedule()}

function favoriteButton(p,compact=false){
 const starred=stateRecord(p,"favorites")?.value===true;
 const b=button(compact?"":starred?"Favori":"Favoris",()=>{
  personal.favorites[p.id]={value:!starred,at:new Date().toISOString()};store();renderNearby();renderProgress();
 });
 b.className=compact?"row-favorite":"detail-favorite";b.prepend(visualIcon("favorite"));b.setAttribute("aria-pressed",String(starred));b.setAttribute("aria-label",(starred?"Retirer des favoris : ":"Ajouter aux favoris : ")+p.name);return b;
}
function chooseNearby(p){
 const current=document.body.dataset.view;
 if(current!=="detail"){detailReturn=["map","catalog","favorites"].includes(current)?current:"catalog";detailScroll=window.scrollY}
 nearSelected=p.id;detailSource=p;document.body.dataset.view="detail";renderNearby();window.scrollTo({top:0,behavior:"instant"});
}
function closeDetail(){const target=detailReturn,scroll=detailScroll;nearSelected=null;detailSource=null;navigate(target);window.scrollTo({top:scroll,behavior:"instant"})}
function detailSection(kind,title){const section=document.createElement("section"),h=document.createElement("h4");section.className="detail-section";h.append(visualIcon(kind),document.createTextNode(title));section.append(h);return section}
let detailMapActive=null,detailMapPending=false;
function queueDetailMap(){
 if(detailMapPending||!detailMapActive?.canvas.isConnected||document.body.dataset.view!=="detail")return;
 detailMapPending=true;
 requestAnimationFrame(()=>{detailMapPending=false;const current=detailMapActive;if(current?.canvas.isConnected&&document.body.dataset.view==="detail")drawDetailMap(current.canvas,current.point)});
}
function drawDetailMap(canvas,p){
 if(!geography||p.hintOnly||!M.valid(p))return false;
 detailMapActive={canvas,point:p};
 const w=canvas.clientWidth||320,h=canvas.clientHeight||155,r=Math.min(devicePixelRatio||1,2);
 const v={x:p.x,y:p.y,scale:2.3},ops=[];
 let missing=false;
 if(manifest&&mapStyle!=="atlas"){
  const z=G.rasterLevel(v.scale,r,w,h,manifest.minLevel??0,6,mapStyle==="tropical"),unit=256/2**z;
  const a=M.worldAt(v,w,h,0,0),b=M.worldAt(v,w,h,w,h);
  for(let y=Math.max(0,Math.floor(a.y/unit));y<=Math.min(4*2**z-1,Math.floor(b.y/unit));y++)
   for(let x=Math.max(0,Math.floor(a.x/unit));x<=Math.min(4*2**z-1,Math.floor(b.x/unit));x++){
    const key=tileKey(z,x,y),im=tile(key),screen=M.screenAt(v,w,h,{x:x*unit,y:y*unit});
    if(im)ops.push([im,screen.x,screen.y,unit*v.scale+.3,unit*v.scale+.3]);
    else{missing=true;request(key,Math.hypot(x+.5-v.x/unit,y+.5-v.y/unit))}
   }
  pump();
 }
 const hd=!missing&&ops.length>0;
 if(canvas.dataset.background===(hd?"hd":"atlas")&&canvas.width===Math.round(w*r)&&canvas.height===Math.round(h*r))return true;
 canvas.dataset.background=hd?"hd":"atlas";
 canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);const cx=canvas.getContext("2d");
 cx.setTransform(r,0,0,r,0,0);
 if(hd){
  cx.fillStyle=mapStyle==="tropical"?"#06253b":"#2d8ba7";cx.fillRect(0,0,w,h);
  cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality="high";
  for(const args of ops)cx.drawImage(...args);
  if(mapStyle==="tropical"){G.drawCoastalHighlights(cx,geography,v,w,h);G.drawRoadHighlights(cx,geography,v,w,h)}
 }else G.draw(cx,geography,v,w,h,personal.theme);
 const color=visualColors[p.kind]||"#a854d4";cx.save();cx.translate(w/2,h/2);cx.fillStyle=color;cx.strokeStyle="#fff";cx.lineWidth=1.5;cx.shadowColor=color;cx.shadowBlur=12;cx.beginPath();cx.moveTo(-7,-2);cx.lineTo(0,10);cx.lineTo(7,-2);cx.closePath();cx.fill();cx.stroke();cx.beginPath();cx.arc(0,-8,11,0,Math.PI*2);cx.fillStyle="#111a2c";cx.fill();cx.shadowBlur=0;cx.strokeStyle=color;cx.lineWidth=2;cx.stroke();cx.translate(-7,-15);cx.scale(14/24,14/24);cx.lineWidth=2.3;cx.lineCap="round";cx.lineJoin="round";const icon=visualIcons[iconKey(p)]||visualIcons.explore;for(const m of icon.matchAll(/<path d="([^"]+)"/g))cx.stroke(new Path2D(m[1]));for(const m of icon.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)){cx.beginPath();cx.arc(+m[1],+m[2],+m[3],0,Math.PI*2);cx.stroke()}cx.restore();return true;
}
function renderDetails(){
 const el=$("details");el.replaceChildren();let p=nearResult.find(x=>x.id===nearSelected)||detailSource;
 el.classList.toggle("hidden",!p||document.body.dataset.view!=="detail");
 if(document.body.dataset.view!=="detail"){detailMapActive=null;return;}
 if(!p){closeDetail();return}
 const top=document.createElement("div");top.className="detail-top";const back=button("‹ Retour",closeDetail);back.className="detail-back";
 const brand=document.createElement("span");brand.className="detail-brand";const original=$("home-settings").closest(".hero-top").querySelector(".brand");brand.setAttribute("aria-label","LEONIDA — Compagnon GTA VI");brand.append(...Array.from(original.children,child=>child.cloneNode(true)));top.append(back,brand);if(!p.hintOnly)top.append(favoriteButton(p));el.append(top);
 const hero=document.createElement("section");hero.className="detail-hero";
 if(!p.hintOnly){const visual=document.createElement("div");visual.className="detail-photo-wrap";visual.append(mediaGallery(p));const badge=document.createElement("span");badge.className="detail-photo-category";badge.style.setProperty("--category-color",visualColors[p.kind]||"#618db6");badge.append(visualIcon(p),document.createTextNode(N.types[p.kind]||"Lieu"));visual.append(badge);hero.append(visual)}
 const heading=document.createElement("div");heading.className="detail-heading";const h=document.createElement("h3");h.textContent=p.name;heading.append(h);if(!p.hintOnly){const fav=favoriteButton(p,true);fav.className="detail-title-favorite";heading.append(fav)}hero.append(heading);
 const meta=document.createElement("div");meta.className="detail-meta";const cat=document.createElement("span");cat.className="detail-category";cat.style.setProperty("--category-color",visualColors[p.kind]||"#618db6");cat.append(visualIcon(p),document.createTextNode(N.types[p.kind]||"Lieu"));if(p.hintOnly)meta.append(cat);
 if(!p.hintOnly)for(const label of [translatedType(p),p.area].filter(Boolean)){const chip=document.createElement("span");chip.className="detail-chip";chip.textContent=label;meta.append(chip)}
 hero.append(meta);el.append(hero);
 if(p.hintOnly){const section=detailSection("secrets","Secret à découvrir");msg(section,"Le nom et la position sont masqués.");section.append(button("Révéler ce secret",()=>{spoilerReveals.add(p.id);renderNearby()}));el.append(section);return}
 const status=stateRecord(p,"progress"),done=status?.value===true,repeatable=p.repeat==="repeatable";
 const state=document.createElement("section");state.className="detail-section detail-status";state.dataset.done=String(done);const check=document.createElement("span");check.className="detail-status-mark";check.textContent=done?"✓":"○";
 const statusText=document.createElement("div");statusText.className="detail-status-text";const stateTitle=document.createElement("strong");stateTitle.textContent=done?(repeatable?"Passage noté":"Trouvé"):"À découvrir";const desc=document.createElement("small");desc.textContent=done?"Ajouté à ta progression":"Progression personnelle";statusText.append(stateTitle,desc);
 const mark=button(done?"Marquer non trouvé":repeatable?"Noter un passage":"Marquer trouvé",()=>setChecked(p,!done));mark.className=done?"completed":"primary";state.append(check,statusText,mark);el.append(state);
 if(lastCompletion?.key===p.id){const undo=button("Annuler la dernière modification",undoCompletion);undo.className="detail-undo";el.append(undo)}
 const categoryPoints=pool().filter(q=>q.kind===p.kind);
 if(categoryPoints.length){
  const complete=categoryPoints.filter(checked).length,pct=Math.floor(complete/categoryPoints.length*100);
  const progress=detailSection("progress","Progression de la catégorie");progress.classList.add("detail-category-progress");
  const counts=document.createElement("div");counts.className="detail-progress-count";const number=document.createElement("strong");number.textContent=pct+" %";progress.querySelector("h4").append(number);const label=document.createElement("span");label.textContent=(N.types[p.kind]||"Catégorie")+" : "+complete.toLocaleString("fr-FR")+" / "+categoryPoints.length.toLocaleString("fr-FR")+" cochés";counts.append(label);
  const bar=document.createElement("progress");bar.max=categoryPoints.length;bar.value=complete;bar.setAttribute("aria-label","Progression personnelle dans "+(N.types[p.kind]||"cette catégorie"));progress.append(bar,counts);el.append(progress);
 }
 if(M.valid(p)&&p.confidence!=="withdrawn"){
 const map=detailSection("map","Aperçu sur la carte");map.classList.add("detail-map-card");const canvas=document.createElement("canvas");canvas.className="detail-map-preview";canvas.setAttribute("role","img");canvas.setAttribute("aria-label","Aperçu cartographique communautaire du lieu sélectionné");const scene=document.createElement("div");scene.className="detail-map-scene";scene.append(canvas);const logo=document.createElement("div");logo.className="detail-map-brand";logo.setAttribute("aria-hidden","true");logo.textContent="LEONIDA";const logoSub=document.createElement("small");logoSub.textContent="ÉTAT DE LEONIDA";logo.append(logoSub);scene.append(logo);map.append(scene);
 const open=button("⤢",()=>{navigate("map");catalogSelection=p;focus(p);schedule()});open.setAttribute("aria-label","Voir sur la carte");open.title="Voir sur la carte";open.className="detail-map-action";map.append(open);el.append(map);
 requestAnimationFrame(()=>{if(canvas.isConnected&&!drawDetailMap(canvas,p)){canvas.hidden=true}});
 }
 const description=detailSection("collection","Description complète");
 const showDescription=!p.spoiler||prefs.spoilerLevel==="solution"||spoilerReveals.has(p.id);
 if(!showDescription){msg(description,"La solution est masquée.");description.append(button("Révéler la solution",()=>{spoilerReveals.add(p.id);renderDetails()}))}
 else if(p.description_fr){msg(description,p.description_fr);msg(description,"Traduction de la source communautaire.")}
 else if(p.description){msg(description,p.description);msg(description,"Description originale en anglais.")}
 else msg(description,"Aucune description supplémentaire documentée.");
 el.append(description);
 const facts=detailSection("services","Caractéristiques documentées"),fields=document.createElement("div");fields.className="detail-fields";
 const add=(label,value)=>{if(!value)return;const field=document.createElement("div"),k=document.createElement("small"),v=document.createElement("strong");field.className="detail-field";const glyph=visualIcon(({Catégorie:p.kind,Type:p.kind,Secteur:"map",Source:"collection",Fiabilité:"services"})[label]||"services");const words=document.createElement("div");k.textContent=label;v.textContent=value;words.append(k,v);field.append(glyph,words);fields.append(field)};
 const access=N.availability(p,prefs);add("Disponibilité",access.reason);add("Catégorie",N.types[p.kind]);add("Type",translatedType(p));add("Secteur",p.area);add("Source",p.source||"GTADB");add("Fiabilité",p.confidence==="withdrawn"?"Repère historique retiré par la source":p.sourceDisagreement?"Positions communautaires divergentes":p.confidence==="personal"?"Repère personnel":"Communautaire · à vérifier");facts.append(fields);el.append(facts);
 if(p.money||p.kind==="money"){const money=detailSection("money","Butin et observations");msg(money,gainLabel(p)+(p.hidden_money?" · Coffre ou trésor caché":""));if(p.knownGain)msg(money,"Butin annoncé : "+dollars(p.gain_min)+" – "+dollars(p.gain_max)+". Montant source non garanti.");if(p.requirement)msg(money,p.requirement==="vault_unlock"?"Prérequis signalé : grands coffres débloqués et brouilleur de billets.":"Prérequis signalé : brouilleur de billets.");if(p.blocked)msg(money,"Prérequis non rempli selon ta progression renseignée.");renderJournal(money,p);el.append(money)}
 const noteSection=detailSection("collection","Mes notes"),noteLabel=document.createElement("label"),note=document.createElement("textarea");noteLabel.className="field";noteLabel.textContent="Note personnelle";note.maxLength=1000;note.rows=3;note.value=stateRecord(p,"notes")?.value||"";noteLabel.append(note);noteSection.append(noteLabel);
 const save=button("Enregistrer ma note",()=>{personal.notes[p.id]={value:note.value.trim(),at:new Date().toISOString()};result.textContent=store()?"Note enregistrée sur cet appareil.":"Stockage indisponible."});
 const result=document.createElement("p");result.setAttribute("role","status");noteSection.append(save,result);el.append(noteSection);
 const credits=document.createElement("details");credits.className="detail-section detail-credits";const summary=document.createElement("summary");summary.textContent="Sources et fiabilité";credits.append(summary);msg(credits,"Source : "+(p.source||"GTADB")+" · "+(p.confidence==="withdrawn"?"Repère retiré : ancienne position non fiable":p.confidence==="personal"?"Repère personnel":"Position communautaire à vérifier"));if(p.sourceDisagreement)msg(credits,"Deux sources indiquent des positions légèrement différentes. La carte conserve la position Open GTA 6 Map ; position GTADB : "+p.alternatePosition.x.toFixed(2)+", "+p.alternatePosition.y.toFixed(2)+" (coordonnées de l’atlas, non vérifiées en jeu).");else if(p.sources)msg(credits,"Deux catalogues concordent sur ce repère (sources potentiellement liées).");
 if(showDescription)for(const u of [...(p.source_urls||[]),...(p.id.startsWith("open-gta6:")?["https://fbritoferreira.github.io/gta6/"]:[])]){try{let url=new URL(u);if(url.protocol!=="https:")continue;let a=document.createElement("a");a.href=url.href;a.textContent="Source : "+url.hostname;a.target="_blank";a.rel="noopener noreferrer";credits.append(a)}catch{}}
 el.append(credits);
}
function renderJournal(el,p){
 let box=document.createElement("details"),title=document.createElement("summary");title.textContent="Mon relevé de partie";box.append(title);el.append(box);
 if(p.observation)msg(box,"Moyenne personnelle : "+dollars(Math.round(p.observation.net))+" nets · "+Math.round(p.observation.minutes*10)/10+" min · "+dollars(Math.round(p.observation.rate))+"/min ("+p.observation.n+" relevé(s)).");
 else msg(box,"Aucun relevé personnel. Le calcul inclut tes déplacements et les coûts que tu renseignes.");
 msg(box,"Répétabilité : "+({unique:"Unique",repeatable:"Répétable",unknown:"À déterminer"})[p.repeat]);
 function field(label,id,step,min,max){let l=document.createElement("label"),input=document.createElement("input");l.className="field";l.textContent=label;input.type="number";input.id=id;input.step=step;input.min=min;input.max=max;l.append(input);box.append(l);return input}
 let gain=field("Argent réellement obtenu ($)","run-gain","1","0","100000000"),cost=field("Coûts engagés ($)","run-cost","1","0","100000000"),minutes=field("Temps total, trajet compris (min)","run-minutes","0.1","0.1","1440");cost.value="0";
 let label=document.createElement("label"),repeat=document.createElement("select");label.className="field";label.textContent="Ce gain peut-il être obtenu à nouveau ?";for(let [v,t] of [["unknown","Je ne sais pas"],["unique","Non, gain unique"],["repeatable","Oui, testé en jeu"]])repeat.add(new Option(t,v));repeat.value=p.repeat;repeat.id="run-repeat";label.append(repeat);box.append(label);
 let save=button("Enregistrer mon résultat",()=>{
  if([gain,cost,minutes].some(x=>x.value.trim()===""||!x.checkValidity())){hint("Renseigne le gain, les coûts et le temps.");return}
  try{
   const at=new Date().toISOString();
   J.record(journal,p.id,{gain:gain.valueAsNumber,cost:cost.valueAsNumber,minutes:minutes.valueAsNumber,repeat:repeat.value,at});
   if(repeat.value==="unique")personal.progress[p.id]={value:true,at};
   const persisted=store();render();hint(persisted?"Résultat enregistré dans ton journal local.":"Résultat en mémoire, sauvegarde indisponible.");
  }catch{hint("Observation invalide.")}
 });save.id="run-save";box.append(save)
}
function positionGroups(){
 const groups=new Map();
 for(let p of catalog){if(!M.valid(p)||!p.area)continue;let parts=p.area.split(", ").map(s=>s.trim()).filter(Boolean);for(let i=0;i<parts.length;i++){let name=parts.slice(i).join(", ");if(name==="Leonida"||name.includes("?"))continue;if(!groups.has(name))groups.set(name,[]);groups.get(name).push(p)}}
 const list=[];for(let [name,ps] of groups){if(ps.length<2)continue;let x=ps.reduce((a,p)=>a+p.x,0)/ps.length,y=ps.reduce((a,p)=>a+p.y,0)/ps.length;let nearest=ps.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a);list.push({id:"area:"+name,name,x:nearest.x,y:nearest.y,approximate:true})}return list.sort((a,b)=>a.name.localeCompare(b.name,"fr"))
}
function refreshPositionAreas(){let old=$("positionarea").value;areas=positionGroups();$("positionarea").replaceChildren(new Option("Choisir une zone…",""));for(let p of areas)$("positionarea").add(new Option(p.name,p.id));if(areas.some(p=>p.id===old))$("positionarea").value=old;refreshPositionPlaces()}
function refreshPositionPlaces(){let old=$("positionplace").value,area=areas.find(p=>p.id===$("positionarea").value),q=norm($("positionquery").value.trim());positionChoices=new Map();let rows=merged().points.filter(p=>M.valid(p)&&visibleSpoiler(p)&&(!area||norm(p.area||"").includes(norm(area.name)))&&(!q||norm(p.name+" "+(p.area||"")).includes(q)));rows.sort((a,b)=>a.name.localeCompare(b.name,"fr")||a.id.localeCompare(b.id));$("positionplace").replaceChildren(new Option("Choisir un lieu…",""));for(let p of rows.slice(0,120)){positionChoices.set(p.id,p);$("positionplace").add(new Option(p.name+(p.area?" — "+p.area:""),p.id))}if(positionChoices.has(old))$("positionplace").value=old;updatePositionChoice()}
function chosenPosition(){return positionChoices.get($("positionplace").value)||areas.find(p=>p.id===$("positionarea").value)}
function updatePositionChoice(){let p=chosenPosition();$("positionapply").disabled=!p;$("positionpreview").textContent=p?("Repère approximatif : "+p.name+". Affine ensuite sur la carte si nécessaire."):"Choisis une zone ou un lieu. La recherche limite la liste à 120 lieux."}
$("positionarea").onchange=()=>{$("positionplace").value="";refreshPositionPlaces()};$("positionquery").oninput=()=>{$("positionplace").value="";refreshPositionPlaces()};$("positionplace").onchange=updatePositionChoice;
$("positionapply").onclick=()=>{let p=chosenPosition();if(!M.valid(p))return;data.position={x:p.x,y:p.y,at:new Date().toISOString(),label:p.name,approximate:true};setMode(null);store();focus(p);render();hint("Position approximative enregistrée. Tu peux l'affiner sur la carte.")};
function norm(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function catalogMatches(){const q=norm($("searchplace").value.trim()),kind=$("catalogfilter").value;return catalog.filter(p=>(kind==="all"||kind===p.kind)&&(!q||norm(p.name+" "+p.area).includes(q)))}
function renderCatalog(){const el=$("catalogresults");el.replaceChildren();let matches=catalogMatches();const anchor=data.position||view;
 matches.sort((a,b)=>Math.hypot(a.x-anchor.x,a.y-anchor.y)-Math.hypot(b.x-anchor.x,b.y-anchor.y)||a.name.localeCompare(b.name));
 if(!matches.length)msg(el,"Aucun lieu correspondant.");
 else if(!data.position&&!$("searchplace").value.trim())msg(el,"Indique ta position pour classer les lieux autour de toi.");
 for(const p of matches.slice(0,8)){let r=document.createElement("div");r.className="point";let content=document.createElement("div"),name=document.createElement("strong"),sub=document.createElement("small");name.textContent=p.name;sub.textContent=p.area+" · "+catalogLabels[p.kind]+" · communautaire";content.append(name,sub);r.append(content,button("Voir",()=>{catalogSelection=p;focus(p)}));r.append(button("Repère",()=>{if(data.points.some(x=>x.id===p.id)){hint("Ce lieu est déjà dans tes repères.");return}if(data.points.length>=500){hint("Maximum 500 repères.");return}data.points.push({id:p.id,name:p.name,x:p.x,y:p.y,kind:p.kind==="explore"?"discovery":"other",done:false});store();render()}));el.append(r)}
 schedule()
}
$("searchplace").oninput=renderCatalog;$("catalogfilter").onchange=()=>{catalogSelection=null;renderCatalog()};$("showcatalog").onchange=schedule;
function row(p,editable){let r=document.createElement("div");r.className="point";let content=document.createElement("div"),name=document.createElement("strong"),sub=document.createElement("small");name.textContent=p.name;sub.textContent=categories[p.kind]+(checked(p)?" · Terminé":"");content.append(name,sub);r.append(content,button("Voir",()=>focus(p)));if(editable)r.append(completionButton(p));return r}
$("pick").onclick=()=>setMode("position");$("add").onclick=()=>setMode("point");$("cancel").onclick=()=>setMode(null);$("confirm").onclick=confirmPoint;
$("savepoint").onclick=()=>{let name=$("name").value.trim(),kind=$("kind").value;if(!name||!M.valid(formPoint)||data.points.length>=500){hint("Nom requis, point valide et maximum 500 repères.");return}data.points.push({id:crypto.randomUUID(),name:name.slice(0,120),kind,x:formPoint.x,y:formPoint.y,done:false});$("name").value="";setMode(null);store();render();hint("Repère enregistré.")};
$("forget").onclick=()=>{if(confirm("Effacer la position enregistrée ?")){data.position=null;store();render()}};
$("plus").onclick=()=>zoom(1.5);$("minus").onclick=()=>zoom(1/1.5);$("center").onclick=()=>data.position?focus(data.position):hint("Aucune position enregistrée.");$("all").onclick=overview;
const mapElement=$("map"),fullscreen=$("fullscreen");
fullscreen.hidden=!document.fullscreenEnabled||!mapElement.requestFullscreen;
fullscreen.onclick=async()=>{
 try{if(document.fullscreenElement===mapElement)await document.exitFullscreen();else await mapElement.requestFullscreen()}
 catch{hint("Le plein écran est indisponible sur cet appareil.")}
};
document.addEventListener("fullscreenchange",()=>{
 const active=document.fullscreenElement===mapElement;
 fullscreen.setAttribute("aria-label",active?"Quitter le plein écran":"Carte plein écran");schedule();
});
function local(e){let r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
c.onpointerdown=e=>{if(e.button!==0)return;if(!pointers.size)dragged=false;pointers.set(e.pointerId,local(e));starts.set(e.pointerId,local(e));if(pointers.size>1)dragged=true;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let old=pointers.get(e.pointerId),p=local(e),s=starts.get(e.pointerId);if(Math.hypot(p[0]-s[0],p[1]-s[1])>5)dragged=true;if(pointers.size===2){let other=[...pointers].find(([id])=>id!==e.pointerId)[1],a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(p[0]-other[0],p[1]-other[1]);if(a>2&&b>2)zoom(b/a,(old[0]+other[0])/2,(old[1]+other[1])/2);view.x-=(p[0]-old[0])/2/view.scale;view.y-=(p[1]-old[1])/2/view.scale}else if(pointers.size===1&&dragged){view.x-=(p[0]-old[0])/view.scale;view.y-=(p[1]-old[1])/view.scale}view=M.constrain(view,...size());pointers.set(e.pointerId,p);schedule()};
c.onpointerup=e=>{if(!pointers.has(e.pointerId))return;let p=local(e);if(!dragged&&pointers.size===1&&!mode){activateMarker(...p)}if(!dragged&&pointers.size===1&&mode){let q=M.worldAt(view,...size(),...p);if(M.valid(q)){draft=q;hint("Point sélectionné. Confirme pour l'enregistrer.");schedule()}}pointers.delete(e.pointerId);starts.delete(e.pointerId)};
c.onpointercancel=c.onlostpointercapture=e=>{pointers.delete(e.pointerId);starts.delete(e.pointerId);dragged=true};
c.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-Math.max(-500,Math.min(500,e.deltaY))*.0015),...local(e))},{passive:false});
c.onkeydown=e=>{let d=50/view.scale;if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Enter"].includes(e.key)){e.preventDefault();if(e.key==="+")zoom(1.5);else if(e.key==="-")zoom(1/1.5);else if(e.key==="Enter"&&mode){draft=null;confirmPoint()}else{view.x+=(e.key==="ArrowRight"?d:e.key==="ArrowLeft"?-d:0);view.y+=(e.key==="ArrowDown"?d:e.key==="ArrowUp"?-d:0);view=M.constrain(view,...size());schedule()}}};
const cache=new Map(),wanted=new Map();let active=0,failed=false;const tileKey=(z,x,y)=>z+"/"+z+","+y+","+x+".jpg";
function tile(k){let a=cache.get(k);if(a){cache.delete(k);cache.set(k,a)}if(!a?.img)return null;if(mapStyle==="tropical"){if(!a.graded){try{a.graded=G.gradeTile(a.img)}catch{a.graded=a.img}}return a.graded}return a.img}
function request(k,priority){if(manifest.tiles[k]&&!cache.has(k))wanted.set(k,Math.min(priority,wanted.get(k)??Infinity))}
function pump(){while(active<8&&wanted.size){let k=[...wanted].reduce((a,b)=>a[1]<=b[1]?a:b)[0];wanted.delete(k);if(cache.has(k))continue;let [pack,offset,length]=manifest.tiles[k],name=manifest.packs[pack];if(!/^level-[0-6]-[0-9]+\.bin$/.test(name)||!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(length)||length<1||length>200000)continue;let entry={loading:true};cache.set(k,entry);active++;fetch("./game-tiles/"+name,{headers:{Range:"bytes="+offset+"-"+(offset+length-1)}}).then(async r=>{if(r.status!==206||!(r.headers.get("content-range")||"").startsWith("bytes "+offset+"-"+(offset+length-1)+"/"))throw Error("range");let blob=await r.blob();if(blob.size!==length)throw Error("tile");return createImageBitmap(blob)}).then(img=>{entry.img=img}).catch(()=>{failed=true;entry.failed=true}).finally(()=>{entry.loading=false;active--;trim();schedule();queueDetailMap();pump()})}}
function trim(){for(let [k,t] of cache){if(cache.size<=192)break;if(!t.loading){t.img?.close();if(t.graded&&t.graded!==t.img){t.graded.width=0;t.graded.height=0}cache.delete(k)}}}
window.addEventListener("online",()=>{for(const [k,t] of cache)if(t.failed)cache.delete(k);failed=false;schedule()});
let markerHits=[];
function drawObjectiveMarker(p,w,h){
 if(p.confidence==="withdrawn")return;
 const a=M.screenAt(view,w,h,p),done=checked(p),selected=p.id===nearSelected||p.id===catalogSelection?.id,r=selected?16:12;
 if(a.x<-r||a.x>w+r||a.y<-r||a.y>h+r)return;
 const color=visualColors[p.kind]||"#618db6";
 ctx.save();ctx.translate(a.x,a.y);ctx.fillStyle=color;ctx.strokeStyle="#f9f6ff";ctx.lineWidth=1.4;
 ctx.beginPath();ctx.moveTo(-5,-2);ctx.lineTo(0,4);ctx.lineTo(5,-2);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.arc(0,-r*.6,r,0,Math.PI*2);ctx.shadowColor=color;ctx.shadowBlur=selected?18:8;ctx.fillStyle="#111a2c";ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=color;ctx.lineWidth=2.4;ctx.stroke();
 ctx.save();ctx.translate(-r*.7,-r*1.3);ctx.scale(r*1.4/24,r*1.4/24);ctx.strokeStyle=color;ctx.lineWidth=2.3;ctx.lineJoin="round";ctx.lineCap="round";
 const icon=visualIcons[iconKey(p)]||visualIcons.explore;
 for(const m of icon.matchAll(/<path d="([^"]+)"/g))ctx.stroke(new Path2D(m[1]));
 for(const m of icon.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)){ctx.beginPath();ctx.arc(+m[1],+m[2],+m[3],0,2*Math.PI);ctx.stroke()}
 ctx.restore();
 if(done){ctx.beginPath();ctx.arc(r*.78,-r*1.15,6,0,Math.PI*2);ctx.fillStyle="#168650";ctx.fill();ctx.strokeStyle="#eaffed";ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.moveTo(r*.78-3,-r*1.15);ctx.lineTo(r*.78-1,-r*1.15+2);ctx.lineTo(r*.78+3,-r*1.15-3);ctx.stroke()}
 if(stateRecord(p,"favorites")?.value){ctx.fillStyle="#ffe17a";ctx.font="bold 13px system-ui";ctx.textAlign="center";ctx.fillText("★",-r*.75,-r*1.12)}
 ctx.restore();markerHits.push({x:a.x,y:a.y-r*.6,r:r+5,points:[p]});
}
function drawMarkers(points,w,h){
 markerHits=[];
 const cells=new Map(),step=32,priority=[];
 for(const p of points){if(p.hintOnly)continue;const a=M.screenAt(view,w,h,p);if(a.x<0||a.y<0||a.x>w||a.y>h)continue;if(p.id===nearSelected||p.id===catalogSelection?.id){priority.push(p);continue}const k=Math.floor(a.x/step)+":"+Math.floor(a.y/step);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)}
 for(const group of cells.values()){
  if(group.length===1){drawObjectiveMarker(group[0],w,h);continue}
  const a=group.reduce((s,p)=>{const q=M.screenAt(view,w,h,p);return{x:s.x+q.x/group.length,y:s.y+q.y/group.length}},{x:0,y:0}),r=16;
  ctx.save();ctx.beginPath();ctx.arc(a.x,a.y,r,0,Math.PI*2);ctx.fillStyle="#172438";ctx.fill();ctx.lineWidth=3;
  const kinds=[...new Set(group.map(p=>p.kind))];kinds.forEach((k,i)=>{ctx.beginPath();ctx.arc(a.x,a.y,r,i*2*Math.PI/kinds.length,(i+1)*2*Math.PI/kinds.length);ctx.strokeStyle=visualColors[k]||"#91a5bd";ctx.stroke()});
  ctx.fillStyle="#fff";ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(group.length),a.x,a.y);ctx.restore();markerHits.push({...a,r:r+5,points:group});
 }
 for(const p of priority)drawObjectiveMarker(p,w,h);
}
function openCluster(points){
 const panel=$("cluster-panel"),list=$("cluster-list");list.replaceChildren();
 $("cluster-title").textContent=points.length+" repères regroupés";
 for(const p of points){
  const b=button(p.name,()=>{panel.hidden=true;selectMapPoint(p)});
  b.prepend(visualIcon(p));b.style.setProperty("--category-color",visualColors[p.kind]||"#618db6");list.append(b);
 }
 panel.hidden=false;
}
$("cluster-close").onclick=()=>{$("cluster-panel").hidden=true};
function selectMapPoint(p){chooseNearby(p)}
function activateMarker(x,y){
 const hit=[...markerHits].reverse().find(a=>Math.hypot(a.x-x,a.y-y)<=a.r);if(!hit)return;
 if(hit.points.length===1){$("cluster-panel").hidden=true;selectMapPoint(hit.points[0]);return}
 openCluster(hit.points);
 if(view.scale<48){const q=M.worldAt(view,...size(),hit.x,hit.y);view=M.constrain({x:q.x,y:q.y,scale:Math.min(64,view.scale*2)},...size());schedule()}

}
function dot(p,color,r){let a=M.screenAt(view,...size(),p);ctx.beginPath();ctx.arc(a.x,a.y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#10171a";ctx.lineWidth=2;ctx.stroke()}
// Retain one bounded background raster; markers are always rendered from current coordinates.
let atlasFrame=null,atlasSettle=null,atlasRefine=false;
function drawAtlas(w,h,ratio){
 const theme=personal.theme,pad=72;
 let frame=atlasFrame;
 const matching=frame&&frame.atlas===geography&&frame.theme===theme&&frame.dpr===ratio&&frame.viewportW===w&&frame.viewportH===h;
 const exact=matching&&frame.x===view.x&&frame.y===view.y&&frame.scale===view.scale;
 let transform=matching?G.rasterTransform(frame,view,w,h):null;
 const preview=transform&&transform.covered&&transform.ratio>=.8&&transform.ratio<=1.65&&!atlasRefine;
 if(!exact&&!preview){
  clearTimeout(atlasSettle);atlasSettle=null;atlasRefine=false;
  const width=w+pad*2,height=h+pad*2,bitmap=frame?.bitmap||document.createElement("canvas");
  bitmap.width=Math.round(width*ratio);bitmap.height=Math.round(height*ratio);
  const target=bitmap.getContext("2d");target.setTransform(ratio,0,0,ratio,0,0);
  G.draw(target,geography,view,width,height,theme);
  atlasFrame=frame={atlas:geography,theme,dpr:ratio,viewportW:w,viewportH:h,bitmap,width,height,...view};
  transform=G.rasterTransform(frame,view,w,h);
 }else if(!exact){
  clearTimeout(atlasSettle);
  atlasSettle=setTimeout(()=>{atlasRefine=true;atlasSettle=null;schedule()},120);
 }else if(atlasRefine){atlasRefine=false}
 ctx.drawImage(frame.bitmap,transform.x,transform.y,transform.w,transform.h);
}
function draw(){let [w,h]=size();if(!w||!h)return;let ratio=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle="#2d8ba7";ctx.fillRect(0,0,w,h);let count=0;wanted.clear();
 if(geography)drawAtlas(w,h,ratio);
 else if(manifest?.style==="demo"){ctx.strokeStyle="#426474";ctx.lineWidth=1;const step=32;for(let n=0;n<=1024;n+=step){let a=M.screenAt(view,w,h,{x:n,y:0}),b=M.screenAt(view,w,h,{x:n,y:1024}),d=M.screenAt(view,w,h,{x:0,y:n}),e=M.screenAt(view,w,h,{x:1024,y:n});ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.moveTo(d.x,d.y);ctx.lineTo(e.x,e.y);ctx.stroke()}}
 if(manifest&&(!geography||mapStyle!=="atlas")){
  // Round up to avoid magnifying raster tiles; bound visible tile count on large screens.
  const z=G.rasterLevel(view.scale,ratio,w,h,manifest.minLevel??0,6,mapStyle==="tropical");
  const unit=256/2**z;
  const a=M.worldAt(view,w,h,0,0),b=M.worldAt(view,w,h,w,h),minX=Math.max(0,Math.floor(a.x/unit)),maxX=Math.min(4*2**z-1,Math.floor(b.x/unit)),minY=Math.max(0,Math.floor(a.y/unit)),maxY=Math.min(4*2**z-1,Math.floor(b.y/unit));
  const ops=[];let waiting=0;
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const k=tileKey(z,x,y),p=M.screenAt(view,w,h,{x:x*unit,y:y*unit}),s=unit*view.scale,im=tile(k),priority=Math.hypot(x+.5-view.x/unit,y+.5-view.y/unit);
   if(im){ops.push([im,p.x,p.y,s+.3,s+.3]);continue}
   request(k,priority+20);let found=false,exists=!!manifest.tiles[k];
   for(let l=z-1;l>=(manifest.minLevel??0);l--){
    const f=2**(z-l),pk=tileKey(l,Math.floor(x/f),Math.floor(y/f)),pi=tile(pk);
    exists=exists||!!manifest.tiles[pk];
    if(pi){const n=256/f;ops.push([pi,(x%f)*n,(y%f)*n,n,n,p.x,p.y,s+.3,s+.3]);found=true;break}
    request(pk,priority);
   }
   if(exists&&!found)waiting++;
  }
  // Keep the coherent vector atlas until every visible raster area has a tile or parent.
  if(!waiting&&ops.length){ctx.fillStyle=mapStyle==="tropical"?"#06253b":"#2d8ba7";ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=mapStyle==='tropical'?'high':'medium';for(const args of ops)ctx.drawImage(...args);if(geography){if(mapStyle==="tropical"){G.drawCoastalHighlights(ctx,geography,view,w,h);G.drawRoadHighlights(ctx,geography,view,w,h)}G.drawLabels(ctx,geography,view,w,h,mapStyle==="tropical"?"dark":"light")}count=ops.length}
  trim();pump()
 }
 ready=count>0||Boolean(geography)||manifest?.style==="demo";
 $("mapstatus").textContent=count?(mapStyle==="tropical"?(geography?"HD tropical · GTADB + Open GTA 6 Map":"Fond HD tropical · GTADB"):"Fond HD original · GTADB")
  :geography?(mapStyle!=="atlas"?(failed?"Atlas hors ligne · Open GTA 6 Map":"Atlas · chargement du fond HD"):"Atlas couleur · Open GTA 6 Map"):manifest?.style==="demo"?"Grille de découverte":failed?"Fond indisponible":"Chargement de la carte…";
 const markerPoints=new Map(nearResult.filter(p=>!p.hintOnly&&p.confidence!=="withdrawn").map(p=>[p.id,p]));
 if($("showcatalog").checked)for(const p of catalogMatches())if(!markerPoints.has(p.id)&&visibleSpoiler(p)&&p.confidence!=="withdrawn")markerPoints.set(p.id,p);
 if(catalogSelection&&visibleSpoiler(catalogSelection)&&catalogSelection.confidence!=="withdrawn")markerPoints.set(catalogSelection.id,catalogSelection);
 drawMarkers([...markerPoints.values()],w,h);
 if(data.position){dot(data.position,"#78c5ff",9);dot(data.position,"#eaf6ff",4)}
 if(mode&&draft)dot(draft,"#d8ef78",8);
 if(formPoint)dot(formPoint,"#d8ef78",8);
}
new ResizeObserver(schedule).observe(c);
initNearby();initNavigation();refreshPositionAreas();overview();applyTheme();render();
fetch("./game-tiles/manifest.json").then(r=>{if(!r.ok)throw Error("manifest");return r.json()}).then(d=>{if(d.version!==2||!d.tiles||!Array.isArray(d.packs))throw Error("manifest");manifest=d;overview();if(data.position)focus(data.position);schedule();queueDetailMap()}).catch(()=>{failed=true;schedule()});
fetch("./geography.json").then(r=>{if(!r.ok)throw Error("geography");return r.json()}).then(d=>{
 if(d.version!==1||d.source!=="Open GTA 6 Map"||!Array.isArray(d.land)||!d.roads)throw Error("geography");
 geography=d;schedule();if(document.body.dataset.view==="detail")renderDetails();
}).catch(()=>{});

fetch("./landmark-catalog.json").then(r=>{if(!r.ok)throw Error("catalog");return r.json()}).then(d=>{if(d.version!==1||d.coordinate_system!=="gtadb-1024"||!Array.isArray(d.points)||d.points.length>10000)throw Error("catalog");catalog=d.points.filter(p=>M.valid(p)&&typeof p.id==="string"&&typeof p.name==="string"&&typeof p.area==="string"&&Object.hasOwn(catalogLabels,p.kind));$("catalogstatus").textContent=catalog.length+" lieux communautaires · non vérifiés individuellement en jeu.";refreshPositionAreas();renderCatalog();renderNearby();renderProgress()}).catch(()=>{$("catalogstatus").textContent="Catalogue local indisponible.";renderCatalog();renderNearby()});

function refreshActivities(){return fetch("./activity-catalog.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("catalogue");return r.json()}).then(d=>{if(d.version!==1||d.coordinate_system!=="gtadb-1024"||!Array.isArray(d.points)||d.points.length>20000)throw Error("catalogue");activities=d.points.filter(p=>M.valid(p)&&typeof p.id==="string"&&typeof p.name==="string"&&Object.hasOwn(N.types,p.kind));activityLoaded=true;refreshPositionPlaces();renderNearby();renderProgress()}).catch(()=>renderNearby())}
 refreshActivities();document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshActivities()});setInterval(refreshActivities,3600000);

fetch("./media-catalog.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("media");return r.json()}).then(d=>{if(d.version!==1||!d.items||typeof d.items!=="object"||Array.isArray(d.items)||Object.keys(d.items).length>20000)throw Error("media");approvedMedia=Object.assign(Object.create(null),d.items);renderNearby();if(document.body.dataset.view==="detail")renderDetails()}).catch(()=>{});
