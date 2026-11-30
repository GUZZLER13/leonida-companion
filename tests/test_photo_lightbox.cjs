const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../preview/index.html'),'utf8');
const js=fs.readFileSync(path.join(__dirname,'../preview/manual-map-app.js'),'utf8');
for(const snippet of ['frame.setAttribute("role","button")','frame.tabIndex=0','frame.setAttribute("aria-haspopup","dialog")','lightbox.showModal()','window.open("./"+currentRow.image','event.key==="Enter"||event.key===" "','lightbox.close()','currentRow.image'])assert(js.includes(snippet),'missing '+snippet);
assert(html.includes('.gallery-frame[role=button]:focus-visible'));
assert(html.includes('object-fit:contain'));
assert(html.includes('@media(max-width:600px){.photo-lightbox'));
console.log("Photo gallery zoom accessibility and responsive CSS OK");
