"use strict";
function dismissStartup(){const screen=document.getElementById("startup-screen");if(screen)screen.hidden=true}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",dismissStartup,{once:true});else dismissStartup();
let installEvent=null,installTimer=null,installShown=false;
const installButton=document.getElementById("install-app"),installToast=document.getElementById("install-toast"),installDismiss=document.getElementById("install-dismiss"),installProfile=document.getElementById("install-from-profile"),pwaStatus=document.getElementById("pwa-status"),banner=document.getElementById("update-banner");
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
function formBusy(){const el=document.activeElement;return el&&((el.tagName==="INPUT"||el.tagName==="SELECT"||el.tagName==="TEXTAREA")&&!el.readOnly||el.isContentEditable)}
const updateKey="leonida-update-applied";
try{if(sessionStorage.getItem(updateKey)==="1"){
 sessionStorage.removeItem(updateKey);installShown=true;hideInstallToast();banner.hidden=false;
 setTimeout(()=>{banner.hidden=true},5000);
}}catch{}
if("serviceWorker" in navigator){
 navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(reg=>{
  let reloading=false;
  function apply(){
   if(!reg.waiting||!navigator.serviceWorker.controller||reloading||document.hidden||formBusy())return;
   const home=document.getElementById("view-home");
   if(!home||home.hidden||document.querySelector("dialog[open]"))return;
   reloading=true;hideInstallToast();reg.waiting.postMessage({type:"activate"});
  }
  function watch(worker){if(!worker)return;worker.addEventListener("statechange",()=>{if(worker.state==="installed")apply()})}
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reloading){try{sessionStorage.setItem(updateKey,"1")}catch{}location.reload()}});
  reg.addEventListener("updatefound",()=>watch(reg.installing));watch(reg.installing);
  const home=document.getElementById("view-home");if(home)new MutationObserver(apply).observe(home,{attributes:true,attributeFilter:["hidden"]});
  function checkUpdate(){if(document.hidden)return;apply();reg.update().then(apply).catch(()=>{})}
  document.addEventListener("visibilitychange",checkUpdate);
  document.addEventListener("focusout",()=>setTimeout(apply,0));
  checkUpdate();
  setInterval(checkUpdate,3600000);
 }).catch(()=>{if(pwaStatus){pwaStatus.hidden=false;pwaStatus.textContent="Installation hors ligne indisponible sur cette adresse."}});
}
