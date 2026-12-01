const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const G=require('../preview/point-guide.js'),N=require('../preview/nearby-model.js');
const p={id:'open-gta6:standout-vehicle-296',name:'Véhicule',area:'Vice City',kind:'vehicles',x:10,y:20};
let g=G.guide(p,N,N.options({chapter:2,cutter:'no'}),false);assert.equal(g.access.state,'locked');assert.match(g.objective,/Véhicule.*Vice City/);assert.match(g.objectiveStatus,/Prérequis/);assert(!g.french);assert(!g.original);assert.match(g.summary,/Vice City/);
g=G.guide({...p,description_fr:'Description existante'},N,N.options({chapter:3,cutter:'yes'}),true);assert.equal(g.french,'Description existante');assert.equal(g.objectiveStatus,'Terminé dans ta partie');assert.equal(g.access.state,'eligible');
assert.equal(Object.keys(G.translations).length,25);assert.equal(Object.keys(G.supplements).length,25);
for(const [id,s] of Object.entries(G.supplements)){assert(s.url.startsWith('https://mygta6map.com/'));assert.equal(G.guide({id,name:s.name,kind:s.kind,area:s.area},N,N.options({}),false).supplement,s);assert.equal(G.guide({id,name:s.name,kind:s.kind,area:'different'},N,N.options({}),false).supplement,null)}
assert.equal(G.guide({id:'open-gta6:weapon-spawn-001',name:'Arme',kind:'weapons',description:'new source text'},N,N.options({}),false).french,'');
const html=fs.readFileSync(path.join(__dirname,'../preview/index.html'),'utf8'),sw=fs.readFileSync(path.join(__dirname,'../preview/sw.js'),'utf8'),app=fs.readFileSync(path.join(__dirname,'../preview/companion-app.js'),'utf8');assert(html.indexOf('/point-guide.js')<html.indexOf('/companion-app.js'));assert(sw.includes('/point-guide.js'));assert(app.includes('s.notes[pt.id]'));assert(app.includes('guide.supplement'));
console.log('Point guides: individual goals, profile status, safe source matching, personal notes');
assert.equal(Object.keys(G.batch001).length,500);
for(const [id,[source,fr]] of Object.entries(G.batch001)){assert(source&&fr);assert.equal(G.guide({id,name:'Repère',kind:'collection',description:source},N,N.options({}),false).french,fr);assert.equal(G.guide({id,name:'Repère',kind:'collection',description:'Source modifiée'},N,N.options({}),false).french,'')}
assert.equal(G.guide({id:'gtadb:test',name:'Repère sans description',kind:'geography'},N,N.options({}),false).french,'');

assert.deepEqual(G.visibleKinds,["vehicles","weapons","collection","money","secrets"]);
assert.deepEqual(G.visiblePoints([{kind:"vehicles"},{kind:"activities"},{kind:"services"},{kind:"money",confidence:"withdrawn"},{kind:"secrets"}]).map(x=>x.kind),["vehicles","secrets"]);
assert(app.includes("visiblePoints(allMergedPoints())"));
assert(!html.includes('data-kind="activities"'));
assert.equal(Object.keys(G.batch001Extra).length,91);
for(const [id,[source,fr]] of Object.entries(G.batch001Extra)){assert(source&&fr);assert.equal(G.guide({id,name:"Repère",kind:"collection",description:source},N,N.options({}),false).french,fr)}
assert.equal(Object.keys(G.artGuide).length,42);
for(const [id,a] of Object.entries(G.artGuide)){const g=G.guide({id,name:a.name,kind:"collection",description:a.sourceText},N,N.options({}),false);assert(g.french.includes(a.area));assert(g.objective.includes("WAiNK"));assert(!G.guide({id,name:"Autre",kind:"collection",description:"new source"},N,N.options({}),false).french.includes("Secteur indiqué par PowerPyx"))}
assert.equal(Object.keys(G.cardGuide).length,2);
for(const [id,c] of Object.entries(G.cardGuide)){
 const g=G.guide({id,name:c.name,kind:"collection",description:c.sourceText},N,N.options({}),false);
 assert(g.french.includes(c.text));assert(g.objective.includes(c.variant));assert.equal(g.cardSource,c.url);
 assert.equal(G.guide({id,name:c.name,kind:"collection",description:"Source changed"},N,N.options({}),false).cardSource,null);
}
assert.equal(Object.keys(G.vehicleGuide).length,8);
for(const [id,c] of Object.entries(G.vehicleGuide)){
 const g=G.guide({id,name:c.name,kind:"vehicles",description:c.sourceText},N,N.options({}),false);
 assert(g.french.includes(c.text));assert.equal(g.vehicleSource,c.url);
 assert.equal(G.guide({id,name:c.name,kind:"vehicles",description:"Source changed"},N,N.options({}),false).vehicleSource,null);
}
assert.equal(Object.keys(G.reserveGuide).length,3);
for(const [id,c] of Object.entries(G.reserveGuide)){
 const g=G.guide({id,name:c.name,kind:"collection",description:c.sourceText},N,N.options({}),false);
 assert(g.french.includes(c.text));assert.equal(g.reserveSource,c.url);
 assert.equal(G.guide({id,name:c.name,kind:"collection",description:"Source changed"},N,N.options({}),false).reserveSource,null);
}
assert.equal(Object.keys(G.billboardGuide).length,4);
for(const [id,c] of Object.entries(G.billboardGuide)){
 const g=G.guide({id,name:c.name,kind:"collection",description:c.sourceText},N,N.options({}),false);
 assert(g.french.includes(c.text));assert(g.objective.includes("WAiNK"));assert.equal(g.billboardSource,c.url);
 assert.equal(G.guide({id,name:c.name,kind:"collection",description:"Source changed"},N,N.options({}),false).billboardSource,null);
}
assert.equal(Object.keys(G.wrestlingGuide).length,2);
for(const [id,c] of Object.entries(G.wrestlingGuide)){
 const g=G.guide({id,name:c.name,kind:"collection",description:c.sourceText},N,N.options({}),false);
 assert(g.french.includes(c.text));assert.equal(g.wrestlingSource,c.url);
 assert.equal(G.guide({id,name:c.name,kind:"collection",description:"Source changed"},N,N.options({}),false).wrestlingSource,null);
}
