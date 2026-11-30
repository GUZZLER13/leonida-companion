const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const Neon=require("../preview/neon-map.js");
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,"../ops/neon-calibration-control-points.json"),"utf8"));

assert.deepEqual(Neon.TRANSFORM,{sx:1,sy:1,tx:0,ty:0});
assert.deepEqual(fixture.transform,Neon.TRANSFORM);
assert.equal(fixture.coordinate_system,"gtadb-1024");
assert.equal(Neon.CONTROL_NAMES.length,10);
assert.equal(fixture.controls.length,10);

const labels=fixture.controls.map(c=>({name:c.name,x:c.label.x,y:c.label.y}));
const points=[];
for(const c of fixture.controls){
  const b=c.bbox;
  points.push({area:c.name,x:b.minX,y:b.minY},{area:c.name,x:b.maxX,y:b.maxY},{area:c.name,x:c.centroid.x,y:c.centroid.y});
}
const result=Neon.calibrate(labels,points);
assert.equal(result.ok,true,"identity transform must place every control label inside its catalogue bbox");
assert.equal(result.checks.length,10);
for(const check of result.checks)assert.equal(check.ok,true,check.name+" failed calibration");

const shifted=Neon.calibrate(labels.map(l=>({...l,x:l.x+400})),points);
assert.equal(shifted.ok,false,"a translated atlas must fail calibration");

const projected=Neon.world({x:10,y:20});
assert.deepEqual(projected,{x:10,y:20});

const singles=Neon.cluster([{id:"a",x:1,y:1},{id:"b",x:80,y:80}],p=>({x:p.x,y:p.y}),0);
assert.equal(singles.length,2);
assert.equal(singles.every(r=>r.type==="point"),true);
const packed=Neon.cluster([{id:"a",x:1,y:1},{id:"b",x:1.2,y:1},{id:"c",x:90,y:90}],p=>({x:p.x*10,y:p.y*10}),40);
assert.equal(packed.some(r=>r.type==="cluster"&&r.count===2),true);
assert.equal(Neon.clusterCell(.8)>0,true);
assert.equal(Neon.clusterCell(8),0);

const src=fs.readFileSync(path.join(__dirname,"../preview/neon-map.js"),"utf8");
assert.match(src,/#5CFF9A/);
assert.match(src,/#001018/);
assert.doesNotMatch(src,/#fa4ba7/i);
assert.match(src,/Open GTA 6 Map/);
assert.doesNotMatch(src,/rockstargames/i);
assert.doesNotMatch(src,/mygta6map\.com\/_next/i);
assert.equal(typeof Neon.drawMarker,"function");
console.log("LEONIDA neon map: identity calibration, clustering and original styling verified");
