const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../preview/pwa.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../preview/index.html'),'utf8');
assert(html.includes('id="install-toast" hidden'));
assert(!html.includes('id="install-app" type="button" hidden style='));
function setup(standalone=false){
 const nodes={},events={},docEvents={},timers=new Map();let seq=0,shown=0;
 const node=id=>nodes[id]??=( {hidden:true,textContent:''} );
 const doc={readyState:'complete',hidden:false,getElementById:node,addEventListener:(k,fn)=>docEvents[k]=fn};
 const ctx={document:doc,navigator:{},window:{matchMedia:()=>({matches:standalone}),addEventListener:(k,fn)=>events[k]=fn},setTimeout:(fn,ms)=>{assert.equal(ms,8000);timers.set(++seq,fn);return seq},clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(src,ctx);
 const prompt=()=>events.beforeinstallprompt({preventDefault(){},prompt:async()=>{shown++},userChoice:Promise.resolve({outcome:'accepted'})});
 return {nodes,events,docEvents,timers,prompt,shown:()=>shown};
}
(async()=>{
 let t=setup();t.prompt();assert(!t.nodes['install-toast'].hidden);assert(!t.nodes['install-from-profile'].hidden);assert.equal(t.timers.size,1);
 [...t.timers.values()][0]();assert(t.nodes['install-toast'].hidden);assert(!t.nodes['install-from-profile'].hidden);
 t.prompt();assert(t.nodes['install-toast'].hidden);await t.nodes['install-from-profile'].onclick();assert.equal(t.shown(),1);assert(t.nodes['install-from-profile'].hidden);
 t=setup();t.prompt();t.nodes['install-dismiss'].onclick();assert(t.nodes['install-toast'].hidden);assert.equal(t.timers.size,0);
 t=setup();t.prompt();t.events.appinstalled();assert(t.nodes['install-toast'].hidden);assert(t.nodes['install-from-profile'].hidden);
 t=setup(true);t.prompt();assert(t.nodes['install-toast'].hidden);
 console.log('Install toast: timed dismissal, close, profile fallback and standalone suppression verified');
})().catch(e=>{console.error(e);process.exitCode=1});
