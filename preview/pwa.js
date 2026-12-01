"use strict";
function dismissStartup(){const screen=document.getElementById("startup-screen");if(screen)screen.hidden=true}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",dismissStartup,{once:true});else dismissStartup();
let installEvent=null;
const installButton=document.getElementById("install-app"),pwaStatus=document.getElementById("pwa-status"),reloadButton=document.getElementById("update-app"),banner=document.getElementById("update-banner");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;installButton.hidden=false});
installButton.onclick=async()=>{if(!installEvent)return;await installEvent.prompt();await installEvent.userChoice;installEvent=null;installButton.hidden=true};
window.addEventListener("appinstalled",()=>{installButton.hidden=true;if(pwaStatus)pwaStatus.textContent="Leonida installée."});
function formBusy(){const el=document.activeElement;return el&&(el.tagName==="INPUT"||el.tagName==="SELECT"||el.tagName==="TEXTAREA")&&!el.readOnly}
if("serviceWorker" in navigator){
 navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(reg=>{
  let reloading=false;
  function apply(){if(!reg.waiting||reloading)return;reloading=true;reg.waiting.postMessage({type:"activate"})}
  function offer(){
   if(!(reg.waiting&&navigator.serviceWorker.controller))return;
   if(banner)banner.hidden=false;
   if(pwaStatus){pwaStatus.hidden=false;pwaStatus.textContent="Nouvelle version disponible."}
  }
  offer();
  reg.addEventListener("updatefound",()=>{reg.installing?.addEventListener("statechange",offer)});
  if(reloadButton)reloadButton.onclick=()=>apply();
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reloading)location.reload()});
  document.addEventListener("visibilitychange",()=>{
   if(document.hidden)return;
   reg.update().catch(()=>{});
   if(reg.waiting&&navigator.serviceWorker.controller&&!formBusy())apply();
  });
  setInterval(()=>reg.update().catch(()=>{}),3600000);
 }).catch(()=>{if(pwaStatus){pwaStatus.hidden=false;pwaStatus.textContent="Installation hors ligne indisponible sur cette adresse."}});
}
