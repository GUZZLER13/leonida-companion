const assert=require("node:assert/strict");
require("../preview/vector-map.js");
const {roadStyle,roads,draw,rasterTransform}=globalThis.LeonidaGeography;
for(const scale of [.25,.7,2,6,64]){
 const active=roads.map(r=>roadStyle(r,scale)).filter(Boolean);
 for(let i=0;i<active.length;i++){
  const a=active[i];assert(a.width>0&&a.casing>a.width);assert(a.opacity>0&&a.opacity<=1);
  if(i)assert(a.width>active[i-1].width);
 }
}
assert.equal(roadStyle(roads[0],.7),null);
assert(roadStyle(roads[0],2).opacity<roadStyle(roads[0],6).opacity);
const calls=[];const ctx=new Proxy({}, {get:(o,k)=>k==="createLinearGradient"?()=>({addColorStop(){}}):k==="measureText"?()=>({width:10}):k in o?o[k]:(...args)=>calls.push([k,...args]),set:(o,k,v)=>(o[k]=v,true)});
const square=[[0,0],[10,0],[10,10],[0,10],[0,0]],hole=[[2,2],[3,2],[3,3],[2,3],[2,2]];
const a={land:[[0,0,10,10,[square,hole]]],roads:{main:[[0,0,10,10,[[[0,0],[10,10]]]]]},surface:{},labels:[{x:5,y:5,name:"Test"}]};
const before=JSON.stringify(a);draw(ctx,a,{x:5,y:5,scale:2},100,100,"dark");
assert.equal(JSON.stringify(a),before);assert(calls.some(c=>c[0]==="fill"&&c[1]==="nonzero"));assert(calls.some(c=>c[0]==="strokeText"));assert.equal(calls[0][0],"save");assert.equal(calls.at(-1)[0],"restore");
console.log("Vector renderer: hierarchy, fades, casing, polygon batching and immutable geometry OK");

const frame={x:400,y:480,scale:1,width:544,height:944};
assert(rasterTransform(frame,{x:420,y:460,scale:1},400,800).covered);
assert(!rasterTransform(frame,{x:600,y:480,scale:1},400,800).covered);
assert(rasterTransform(frame,{x:400,y:480,scale:1.5},400,800).covered);
assert(!rasterTransform(frame,{x:400,y:480,scale:.5},400,800).covered);
const {gradePixels}=globalThis.LeonidaGeography;
const pixels=new Uint8ClampedArray([44,136,167,255,90,140,100,255,210,210,210,255]);
gradePixels(pixels);
assert(pixels[0]<44&&pixels[1]<136&&pixels[2]<167);
assert(pixels[6]<100);
assert.deepEqual(Array.from(pixels.slice(8)),[210,210,210,255]);
assert.equal(pixels[3],255);
console.log("Tropical tile palette preserves neutral pixels and alpha");

const {drawRoadHighlights}=globalThis.LeonidaGeography;
const start=calls.length;
drawRoadHighlights(ctx,a,{x:5,y:5,scale:2},100,100);
assert.equal(JSON.stringify(a),before);
const highlights=calls.slice(start);
assert.equal(highlights[0][0],"save");assert.equal(highlights.at(-1)[0],"restore");
assert(highlights.some(c=>c[0]==="lineTo"));
assert(highlights.some(c=>c[0]==="stroke"));
console.log("Tropical road illumination: original geometry retained");

const {drawCoastalHighlights}=globalThis.LeonidaGeography;
const coastalStart=calls.length;
drawCoastalHighlights(ctx,a,{x:5,y:5,scale:1},100,100);
assert.equal(JSON.stringify(a),before);
const coastal=calls.slice(coastalStart);
assert.equal(coastal.filter(c=>c[0]==="stroke").length,4);
assert.equal(coastal.filter(c=>c[0]==="closePath").length,1);
assert.equal(coastal.at(-1)[0],"restore");
console.log("Coastal illumination uses existing land polygons without mutation");

const {rasterLevel}=globalThis.LeonidaGeography;
assert.equal(rasterLevel(.52,1,366,590,0,6,false),0);
assert.equal(rasterLevel(.52,1,366,590,0,6,true),1);
assert.equal(rasterLevel(.52,2,366,590,0,6,true),1);
for(const scale of [.25,.5,.52,1,2,4,8,32,64])for(const dpr of [1,2])for(const [w,h] of [[360,600],[390,844],[1440,1000],[3840,2160]]){
 const normal=rasterLevel(scale,dpr,w,h,0,6,false),hd=rasterLevel(scale,dpr,w,h,0,6,true);
 assert(hd>=normal&&hd<=normal+1&&hd<=6);
 if(hd>normal)assert((Math.ceil(w/(256/2**hd*scale))+2)*(Math.ceil(h/(256/2**hd*scale))+2)<=96);
}
console.log("Tropical HD selection: bounded extra resolution, original mode unchanged");
