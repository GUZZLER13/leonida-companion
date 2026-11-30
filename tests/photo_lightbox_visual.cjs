const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const root=path.resolve(__dirname,'../preview'),assets=fs.realpathSync(process.env.LEONIDA_ASSET_ROOT);
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html';if(!/^[a-zA-Z0-9_.\/-]+$/.test(rel)||rel.split('/').includes('..')||!mime[path.extname(rel)])return res.writeHead(404).end();let p=path.join(root,rel);if(!fs.existsSync(p))p=path.join(assets,rel);res.writeHead(200,{'Content-Type':mime[path.extname(rel)],'Cache-Control':'no-store'});fs.createReadStream(p).pipe(res)}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let b;try{b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,headless:true});
for(const [w,h] of [[390,844],[768,1024],[1440,900]]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:w<1000?2:1,isMobile:w<600,hasTouch:w<1000,serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto('http://127.0.0.1:'+server.address().port);await p.locator('#home-categories .home-category').first().waitFor();
 await p.locator('.bottom-nav button[data-view="catalog"]').click();await p.locator('#nearquery').fill('Stock 305');
 const card=p.locator('.nearitem').filter({hasText:'Stock 305'}).first();await card.waitFor();await card.click();
 const gallery=p.locator('#details .photo-gallery').first();await gallery.waitFor();const frame=gallery.locator('.gallery-frame');assert.equal(await frame.getAttribute('role'),'button');
 await frame.click();const dlg=p.locator('.photo-lightbox[open]');await dlg.waitFor();const im=dlg.locator('img');await im.waitFor();await im.evaluate(e=>e.decode());const dims=await im.evaluate(e=>({nw:e.naturalWidth,nh:e.naturalHeight,w:e.clientWidth,h:e.clientHeight}));assert(dims.nw>=960,'full-resolution image loaded');assert(dims.nh>0);
 await p.screenshot({path:path.join(process.env.VISUAL_OUTPUT,'photo-zoom-'+w+'.jpg'),type:'jpeg',quality:90});
 await dlg.locator('.photo-lightbox-close').click();await p.locator('.photo-lightbox[open]').waitFor({state:'detached'});
 await frame.focus();await p.keyboard.press('Enter');await p.locator('.photo-lightbox[open]').waitFor();await p.keyboard.press('Escape');await p.locator('.photo-lightbox[open]').waitFor({state:'detached'});
 assert.deepEqual(errors,[]);console.log(JSON.stringify({w,dimensions:dims,mouse:true,keyboard:true,closed:true}));await c.close();
}
}finally{if(b)await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
