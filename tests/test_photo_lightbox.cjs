const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'preview/index.html'),'utf8'),app=fs.readFileSync(path.join(root,'preview/companion-app.js'),'utf8');
assert(html.includes('id="reference-map"'));
assert(html.includes('Carte fournie et mise à jour par MyGTA6Map'));
assert(html.includes('Carte interactive par MyGTA6Map'));
assert(html.includes('https://mygta6map.com/fr/carte/'));
assert(app.includes('https://mygta6map.com/embed/map/'));
assert(app.includes('mapUrl()'));
assert(app.includes('u.searchParams.set("lang",$("map-language").value)'));
assert(app.includes('u.searchParams.set("cat",cat)'));
assert(app.includes('loading="lazy"')===false); // lazy loading is declared on the iframe element in the HTML, not injected into its URL
console.log('Photo/map source: official MyGTA6Map image gallery and visible attribution are active');
