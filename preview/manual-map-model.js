/* Shared, deterministic map geometry. Coordinates use the GTADB 0–1024 space. */
(function(root){
"use strict";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const valid=p=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1024&&p.y>=0&&p.y<=1024;
function worldAt(v,w,h,x,y){return {x:v.x+(x-w/2)/v.scale,y:v.y+(y-h/2)/v.scale}}
function screenAt(v,w,h,p){return {x:w/2+(p.x-v.x)*v.scale,y:h/2+(p.y-v.y)*v.scale}}
function zoomAt(v,w,h,x,y,f,min,max){
 const p=worldAt(v,w,h,x,y),scale=clamp(v.scale*f,min,max);
 return {x:p.x-(x-w/2)/scale,y:p.y-(y-h/2)/scale,scale}
}
function constrain(v,w,h){return {x:clamp(v.x,0,1024),y:clamp(v.y,0,1024),scale:v.scale}}
function read(raw){
 let d={};try{d=JSON.parse(raw)||{}}catch{}
 const position=valid(d.position)?{x:d.position.x,y:d.position.y,at:typeof d.position.at==="string"?d.position.at:null,...(typeof d.position.label==="string"&&d.position.label.trim()?{label:d.position.label.slice(0,180),approximate:true}:{})}:null;
 const points=Array.isArray(d.points)?d.points.filter(p=>valid(p)&&typeof p.id==="string"&&typeof p.name==="string"&&["money","discovery","collection","other"].includes(p.kind)).slice(0,500).map(p=>({id:p.id,x:p.x,y:p.y,name:p.name.slice(0,120),kind:p.kind,done:p.done===true})): [];
 return {position,points,filter:["all","money","discovery","collection","other"].includes(d.filter)?d.filter:"all"};
}
function nearby(points,position,filter="all",limit=8){
 if(!valid(position))return [];
 return points.filter(p=>!p.done&&(filter==="all"||p.kind===filter)).map(p=>({...p,distance:Math.hypot(p.x-position.x,p.y-position.y)})).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,limit);
}
const api={valid,worldAt,screenAt,zoomAt,constrain,read,nearby};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LeonidaMap=api;
})(typeof globalThis!=="undefined"?globalThis:this);
