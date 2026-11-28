"use strict";
let installEvent=null;
const installButton=document.getElementById("install-app"),pwaStatus=document.getElementById("pwa-status"),reloadButton=document.getElementById("update-app");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;installButton.hidden=false});
installButton.onclick=async()=>{if(!installEvent)return;await installEvent.prompt();await installEvent.userChoice;installEvent=null;installButton.hidden=true};
window.addEventListener("appinstalled",()=>{installButton.hidden=true;pwaStatus.textContent="Leonida installée."});
if(window.matchMedia("(display-mode: standalone)").matches)pwaStatus.textContent="Application installée.";
else pwaStatus.textContent="Installation via le menu du navigateur (sur iPhone : partager, puis Sur l’écran d’accueil).";
if("serviceWorker" in navigator){
 navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"}).then(reg=>{
  function waiting(){if(reg.waiting&&navigator.serviceWorker.controller){reloadButton.hidden=false;pwaStatus.textContent="Nouvelle version disponible. Actualise quand tu as terminé."}}
  waiting();reg.addEventListener("updatefound",()=>{reg.installing?.addEventListener("statechange",waiting)});
  let reloading=false;reloadButton.onclick=()=>{reloading=true;reg.waiting?.postMessage({type:"activate"})};
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reloading)location.reload()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)reg.update().catch(()=>{})});
  setInterval(()=>reg.update().catch(()=>{}),3600000);
 }).catch(()=>{pwaStatus.textContent="Installation hors ligne indisponible sur cette adresse."});
}
