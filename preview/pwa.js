"use strict";
function dismissStartup(){const screen=document.getElementById("startup-screen");if(screen)screen.hidden=true}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",dismissStartup,{once:true});else dismissStartup();
let installEvent=null,installTimer=null,installShown=false;
const installButton=document.getElementById("install-app"),installToast=document.getElementById("install-toast"),installDismiss=document.getElementById("install-dismiss"),installProfile=document.getElementById("install-from-profile"),pwaStatus=document.getElementById("pwa-status"),reloadButton=document.getElementById("update-app"),banner=document.getElementById("update-banner");
function hideInstallToast(){clearTimeout(installTimer);installToast.hidden=true}
function showInstallToast(){
 if(installShown||!installEvent||document.hidden||window.matchMedia("(display-mode: standalone)").matches||navigator.standalone||!banner.hidden)return;
 installShown=true;installToast.hidden=false;installTimer=setTimeout(hideInstallToast,8000);
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;installProfile.hidden=false;showInstallToast()});
async function requestInstall(){
 if(!installEvent)return;const prompt=installEvent;installEvent=null;hideInstallToast();installProfile.hidden=true;
 try{await prompt.prompt();await prompt.userChoice}catch{}
}
installButton.onclick=requestInstall;installProfile.onclick=requestInstall;installDismiss.onclick=hideInstallToast;
window.addEventListener("appinstalled",()=>{installEvent=null;hideInstallToast();installProfile.hidden=true;if(pwaStatus)pwaStatus.textContent="Leonida installée."});
document.addEventListener("visibilitychange",()=>{if(document.hidden)hideInstallToast();else showInstallToast()});
function formBusy(){const el=document.activeElement;return el&&(el.tagName==="INPUT"||el.tagName==="SELECT"||el.tagName==="TEXTAREA")&&!el.readOnly}
if("serviceWorker" in navigator){
 navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(reg=>{
  let reloading=false;
  function apply(){if(!reg.waiting||reloading)return;reloading=true;reg.waiting.postMessage({type:"activate"})}
  function offer(){
   if(!(reg.waiting&&navigator.serviceWorker.controller))return;
   hideInstallToast();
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
