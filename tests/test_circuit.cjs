const assert=require("node:assert/strict"),C=require("../preview/circuit-model.js");
const start={x:10,y:10},pts=[{id:"far",x:50,y:10},{id:"near",x:11,y:10},{id:"mid",x:30,y:10}];
let r=C.plan(start,pts);assert.deepEqual(r.stops.map(p=>p.id),["near","mid","far"]);assert.equal(r.length,40);assert.equal(r.baseline,98);
assert.equal(C.plan(null,pts).stops.length,0);assert.equal(C.plan(start,[]).length,0);assert.equal(C.plan(start,[...pts,pts[0],{id:"bad",x:-1,y:0}]).stops.length,3);
for(let seed=0;seed<20;seed++){let p=Array.from({length:30},(_,i)=>({id:"p"+i,x:(i*197+seed*31)%1024,y:(i*89+seed*7)%1024}));let a=C.plan(start,p);assert(a.length<=a.baseline+1e-8);assert.equal(new Set(a.stops.map(x=>x.id)).size,p.length);assert.deepEqual(C.plan(start,p),a)}
console.log("66 circuit assertions passed");
