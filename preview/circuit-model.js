/* Open circuit over the chosen shortlist; Euclidean atlas distance, not road routing. */
(function(root){"use strict";
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1024&&p.y>=0&&p.y<=1024;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function length(start,stops){if(!valid(start))return 0;let sum=0,prev=start;for(const p of stops){sum+=distance(prev,p);prev=p}return sum}
function plan(start,points){
 if(!valid(start)||!Array.isArray(points))return {stops:[],length:0,baseline:0};
 const seen=new Set(),original=points.filter(p=>valid(p)&&typeof p.id==="string"&&!seen.has(p.id)&&(seen.add(p.id),true)).slice(0,200);
 const left=original.slice(),order=[];let prev=start;
 while(left.length){let best=0;for(let j=1;j<left.length;j++)if(distance(prev,left[j])<distance(prev,left[best]))best=j;prev=left.splice(best,1)[0];order.push(prev)}
 // Bounded 2-opt, open path with fixed start; no artificial return journey.
 for(let pass=0;pass<6;pass++){let changed=false;for(let i=0;i<order.length-1;i++){for(let j=i+1;j<order.length;j++){
 const a=i?order[i-1]:start,b=order[i],c=order[j],d=order[j+1];const old=distance(a,b)+(d?distance(c,d):0),next=distance(a,c)+(d?distance(b,d):0);
 if(next+1e-8<old){order.splice(i,j-i+1,...order.slice(i,j+1).reverse());changed=true}
 }}if(!changed)break}
 const baseline=length(start,original),l=length(start,order);return l<=baseline+1e-8?{stops:order,length:l,baseline}:{stops:original,length:baseline,baseline}
}
const api={plan,length};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LeonidaCircuit=api;
})(typeof globalThis!=="undefined"?globalThis:this);
