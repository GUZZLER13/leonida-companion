const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../preview/pwa.js'),'utf8');
function setup({busy=false,homeHidden=false,applied=false,hidden=false}={}){
 const nodes={},docEvents={},swEvents={},regEvents={},storage=new Map(),timers=[];let messages=0,reloads=0,observe,checks=0;
 if(applied)storage.set('leonida-update-applied','1');
 const node=id=>nodes[id]??={hidden:true};node('view-home').hidden=homeHidden;
 const doc={readyState:'complete',hidden,activeElement:busy?{tagName:'INPUT'}:null,getElementById:node,querySelector:()=>null,addEventListener:(k,fn)=>docEvents[k]=fn};
 const reg={waiting:{postMessage:m=>{assert.equal(m.type,'activate');messages++}},installing:null,addEventListener:(k,fn)=>regEvents[k]=fn,update:async()=>{checks++}};
 const sw={controller:{},register:async()=>reg,addEventListener:(k,fn)=>swEvents[k]=fn};
 const ctx={document:doc,navigator:{serviceWorker:sw},window:{matchMedia:()=>({matches:false}),addEventListener(){}},sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{reload:()=>reloads++},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},clearTimeout(){},setInterval(){},MutationObserver:class{constructor(fn){observe=fn}observe(){} }};
 vm.runInNewContext(src,ctx);return {nodes,doc,swEvents,docEvents,storage,timers,observe:()=>observe(),messages:()=>messages,reloads:()=>reloads,checks:()=>checks};
}
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 let t=setup();await flush();assert.equal(t.messages(),1);assert.equal(t.checks(),1);assert(t.nodes['update-banner'].hidden);t.swEvents.controllerchange();assert.equal(t.reloads(),1);assert.equal(t.storage.get('leonida-update-applied'),'1');
 t=setup({busy:true});await flush();assert.equal(t.messages(),0);t.doc.activeElement=null;t.docEvents.focusout();t.timers.find(x=>x.ms===0).fn();assert.equal(t.messages(),1);
 t=setup({homeHidden:true});await flush();assert.equal(t.messages(),0);t.nodes['view-home'].hidden=false;t.observe();assert.equal(t.messages(),1);
 t=setup({hidden:true});await flush();assert.equal(t.messages(),0);t.doc.hidden=false;t.docEvents.visibilitychange();await flush();assert.equal(t.messages(),1);
 t=setup({applied:true,homeHidden:true});await flush();assert(!t.nodes['update-banner'].hidden);assert(!t.storage.has('leonida-update-applied'));t.timers.find(x=>x.ms===5000).fn();assert(t.nodes['update-banner'].hidden);
 console.log('Auto update: startup, safe deferral, reload and confirmation verified');
})().catch(e=>{console.error(e);process.exitCode=1});
