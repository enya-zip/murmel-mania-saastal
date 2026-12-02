const {chromium}=require('/usr/local/lib/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.argv[2]||'http://127.0.0.1:8765')+'/?debug=1',{waitUntil:'networkidle'});
 await p.waitForFunction(()=>window.murmelDebug?.assets());
 await p.click('#enter');assert.match(await p.locator('#menu-best').textContent(),/\/45/);
 await p.click('#training');assert.equal(await p.locator('.ex-card').count(),15);
 // Visit and run each game through its real start button.
 for(let id=0;id<15;id++){
  await p.evaluate(id=>expeditionDebug.launch(id),id);
  assert.equal(await p.locator('#ex-go').isVisible(),true);
  await p.click('#ex-go');await p.waitForFunction(()=>expeditionDebug.phase()==='playing');
  await p.waitForTimeout(80);
  assert.equal(await p.evaluate(()=>expeditionDebug.state().seq>0),true);
  await p.click('#ex-pause');const t=await p.evaluate(()=>expeditionDebug.state().t);await p.waitForTimeout(70);assert.equal(await p.evaluate(()=>expeditionDebug.state().t),t);
  await p.click('#ex-resume');await p.waitForTimeout(60);assert.ok(await p.evaluate(t=>expeditionDebug.state().t>t,t));
 }
 async function pos(x,y){return p.locator('#ex-canvas').evaluate((c,{x,y})=>{const r=c.getBoundingClientRect(),k=Math.min(r.width/390,r.height/560);return {x:r.x+(r.width-390*k)/2+x*k,y:r.y+(r.height-560*k)/2+y*k}},{x,y})}
 async function tap(x,y){const a=await pos(x,y);await p.touchscreen.tap(a.x,a.y);await p.waitForTimeout(45)}
 // A complete climbing win using the visible hold positions.
 await p.evaluate(()=>expeditionDebug.launch(11));await p.click('#ex-go');await p.waitForFunction(()=>expeditionDebug.phase()==='playing');
 for(let j=0;j<14;j++){const h=await p.evaluate(()=>{const s=expeditionDebug.state();return s.holds[s.progress]});await tap(h.x,h.y)}
 await p.waitForFunction(()=>expeditionDebug.phase()==='result');assert.equal(await p.evaluate(()=>expeditionDebug.state().won),true);
 assert.ok(await p.evaluate(()=>expeditionDebug.book().stars[11]>0));
 await p.click('#ex-retry');assert.equal(await p.evaluate(()=>expeditionDebug.phase()),'intro');
 // Drag the entire glacier path, checking responsive touch movement.
 await p.evaluate(()=>expeditionDebug.launch(2));await p.click('#ex-go');await p.waitForFunction(()=>expeditionDebug.phase()==='playing');
 const nodes=await p.evaluate(()=>expeditionDebug.state().nodes);let a=await pos(nodes[0].x,nodes[0].y);
 await p.mouse.move(a.x,a.y);await p.mouse.down();await p.waitForTimeout(70);
 for(const n of nodes.slice(1)){a=await pos(n.x,n.y);await p.mouse.move(a.x,a.y,{steps:6});await p.waitForTimeout(70)}
 await p.mouse.up();await p.waitForFunction(()=>expeditionDebug.phase()==='result');assert.equal(await p.evaluate(()=>expeditionDebug.state().won),true);
 await p.click('#ex-all');await p.locator('#ex-library').evaluate(el=>el.scrollTop=el.scrollHeight);assert.equal(await p.locator('[data-game="14"]').isVisible(),true);
 await p.screenshot({path:'/tmp/exp-last-games.jpg',quality:80});
 await p.click('#ex-back');await p.click('#records-open');assert.match(await p.locator('#ex-overlay').textContent(),/45 Sternen/);
 await p.click('#ex-record-close');await p.reload({waitUntil:'networkidle'});await p.waitForFunction(()=>window.murmelDebug?.assets());await p.click('#enter');assert.ok(await p.evaluate(()=>expeditionDebug.book().stars[11]>0));
 // Existing soundtrack still loaded and configured for 192 seconds.
 await p.waitForFunction(()=>murmelDebug.music()?.playing);assert.equal(await p.evaluate(()=>murmelDebug.music().loopSeconds),192);
 await p.setViewportSize({width:320,height:568});await p.click('#training');await p.evaluate(()=>expeditionDebug.launch(14));await p.screenshot({path:'/tmp/exp-small.jpg',quality:80});
 assert.ok((await p.locator('#ex-go').boundingBox()).y<568);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),true);
 assert.deepEqual(errors,[]);
 console.log('PASS: all 15 games start and pause, touch win, drag win, restart, 45-star records, persisted progress, 192-second audio, 320px screen, no JS errors.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
