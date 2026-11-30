// Local development preview only. No deployment or visual enrollment.
const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const preview=path.resolve(__dirname,'../preview'), production=fs.realpathSync(process.env.LEONIDA_ASSET_ROOT);
const out=process.env.VISUAL_OUTPUT;
// LEONIDA_ASSET_ROOT: an existing built release with approved static assets.
// VISUAL_OUTPUT: a scratch directory for screenshots; never the production root.
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.bin':'application/octet-stream','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 try{
  const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '')||'index.html';
  if(!/^[a-zA-Z0-9_.\/-]+$/.test(rel)||rel.split('/').includes('..')){res.writeHead(400).end();return}
  if(!mime[path.extname(rel)]){res.writeHead(404).end();return}
  const a=path.join(preview,rel),b=path.join(production,rel);
  const file=fs.existsSync(a)&&fs.statSync(a).isFile()?a:b;
  const st=fs.statSync(file);if(!st.isFile()){res.writeHead(404).end();return}
  const headers={'Content-Type':mime[path.extname(rel)],'Cache-Control':'no-store','Accept-Ranges':'bytes'};
  if(req.headers.range){
   const match=/^bytes=(\d+)-(\d+)$/.exec(req.headers.range);
   if(!match){res.writeHead(416).end();return}
   const start=Number(match[1]),end=Number(match[2]);
   if(start>end||end>=st.size){res.writeHead(416).end();return}
   res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${st.size}`});
   fs.createReadStream(file,{start,end}).pipe(res);
  }else{res.writeHead(200,{...headers,'Content-Length':st.size});fs.createReadStream(file).pipe(res)}
 }catch(e){res.writeHead(404).end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN,headless:true});
  fs.mkdirSync(out,{recursive:true});
  for(const width of [360,390,430]){
   const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const page=await context.newPage(), errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.locator('#home-categories .home-category').first().waitFor();
   await page.screenshot({path:path.join(out,`home-${width}.jpg`),type:'jpeg',quality:88});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'home overflow');
   assert.equal(await page.locator('#home-percent').textContent(),'0 %');
   await page.locator('#home-menu').click();
   assert(await page.locator('#home-menu-dialog').isVisible());
   await page.locator('#home-menu-close').click();
   if(width===390){
    await page.locator('#hero-map').click();
    await page.waitForFunction(()=>document.querySelector('#mapstatus').textContent.includes('GTADB'),{timeout:20000});
    await page.waitForTimeout(1200);
    await page.screenshot({path:path.join(out,'map-390.jpg'),type:'jpeg',quality:90});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'map overflow');
    await page.locator('.bottom-nav button[data-view="home"]').click();
    await page.locator('#home-categories .home-category').first().click();
    await page.locator('#nearby .nearitem').first().waitFor();
    await page.screenshot({path:path.join(out,'catalog-390.jpg'),type:'jpeg',quality:90});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'catalog overflow');
    await page.locator('#nearby .nearitem').first().click();
    await page.locator('#details .detail-heading').waitFor();
    await page.locator('#details canvas[data-background="hd"]').waitFor({timeout:20000});
    await page.screenshot({path:path.join(out,'detail-390.jpg'),type:'jpeg',quality:90});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'detail overflow');
   }
   assert.deepEqual(errors,[]);
   console.log('Passed viewport '+width);
   await context.close();
  }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
