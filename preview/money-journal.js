/* Personal session observations, separated from community loot estimates. */
(function(root){"use strict";
const finite=(n,min,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
function read(raw){let d={};try{d=JSON.parse(raw)||{}}catch{};let entries=Object.create(null);
 for(const [id,v] of Object.entries(d.entries||{}).slice(0,5000)){if(!v||typeof v!=="object"||!Array.isArray(v.runs)||id.length>180)continue;
 entries[id]={repeat:["unique","repeatable","unknown"].includes(v.repeat)?v.repeat:"unknown",runs:v.runs.filter(r=>r&&finite(r.gain,0,1e8)&&finite(r.cost,0,1e8)&&finite(r.minutes,0.1,1440)&&typeof r.at==="string").slice(-30)}}
 return {entries}}
function record(book,id,{gain,cost,minutes,repeat,at}){if(typeof id!=="string"||!id||id.length>180||!finite(gain,0,1e8)||!finite(cost,0,1e8)||!finite(minutes,0.1,1440)||!["unique","repeatable","unknown"].includes(repeat)||typeof at!=="string")throw Error("Observation invalide");
 if(!Object.hasOwn(book.entries,id)&&Object.keys(book.entries).length>=5000)throw Error("Journal plein");
 let old=book.entries[id]||{runs:[]};book.entries[id]={repeat,runs:[...old.runs,{gain,cost,minutes,at}].slice(-30)};return book}
function stats(v){if(!v||!v.runs.length)return null;let gain=0,cost=0,minutes=0;for(let r of v.runs){gain+=r.gain;cost+=r.cost;minutes+=r.minutes}let n=v.runs.length;return {n,net:(gain-cost)/n,minutes:minutes/n,rate:(gain-cost)/minutes,repeat:v.repeat}}
function enrich(p,book){let v=book.entries[p.id];return {...p,observation:stats(v),repeat:v?.repeat||"unknown"}}
const api={read,record,stats,enrich};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.LeonidaJournal=api;
})(typeof globalThis!=="undefined"?globalThis:this);
