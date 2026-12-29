const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const url=name=>pathToFileURL(path.resolve('../outputs/'+name+'.html')).href
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const page=async options=>{
  const p=await browser.newPage(options)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  p.on('requestfailed',r=>errors.push(r.url()))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  return p
 }
 const fallback=await page()
 await fallback.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await fallback.goto(url('Floodline'))
 assert.match(await fallback.innerText('body'),/3D graphics unavailable/)
 await fallback.close()
 const prod=await page({viewport:{width:1280,height:720}})
 await prod.goto(process.env.GAME_URL||url('Floodline'))
 assert.equal(await prod.evaluate(()=>typeof window.inspectFlood),'undefined')
 await prod.click('#mute')
 assert.equal(await prod.getAttribute('#mute','aria-pressed'),'true')
 await prod.fill('#volume','30')
 await prod.click('#go')
 await prod.selectOption('#quality','Low')
 await prod.click('#go')
 await prod.waitForFunction(()=>stats.textContent.includes('1:59'))
 await prod.click('#pause')
 assert.equal(await prod.innerText('#go'),'RESUME')
 await prod.click('#prefs')
 assert(await prod.isDisabled('#difficulty'))
 await prod.check('#contrast');await prod.check('#motion')
 await prod.selectOption('#follow','6');await prod.selectOption('#steering','75');await prod.fill('#effects','35')
 await prod.click('#done')
 await prod.reload()
 assert.equal(await prod.inputValue('#volume'),'30')
 assert.equal(await prod.inputValue('#quality'),'Low')
 assert.equal(await prod.getAttribute('#mute','aria-pressed'),'true')
 await prod.click('#prefs')
 assert(await prod.isChecked('#motion')&&await prod.isChecked('#contrast'))
 assert.equal(await prod.inputValue('#effects'),'35')
 assert.equal(await prod.inputValue('#steering'),'75')
 assert.equal(await prod.inputValue('#follow'),'6')
 await prod.setViewportSize({width:375,height:667})
 await prod.screenshot({path:'../outputs/options.jpg'})
 await prod.keyboard.press('Escape')
 await prod.click('#go');await prod.click('#go')
 await prod.waitForFunction(()=>stats.textContent.includes('1:59'))
 await prod.screenshot({path:'../outputs/contrast.jpg'})
 await prod.close()
 console.log('Production launch, mute, volume input, low quality, pause and WebGL fallback OK')
 for(const touch of [false,true]){
  const p=await page({hasTouch:touch,viewport:touch?{width:390,height:844}:{width:1120,height:680}})
  await p.addInitScript(()=>{
   let cb,now
   window.requestAnimationFrame=f=>{cb=f}
   window.advance=(ms,draw=false)=>{
    window.skipDraw=!draw
    now??=performance.now()
    while(ms>0){cb(now+=Math.min(ms,80));ms-=80}
   }
  })
  await p.goto(url('QA'))
  const state=()=>p.evaluate(()=>inspectFlood())
  const step=ms=>p.evaluate(ms=>advance(ms),ms)
  const click=id=>p.evaluate(id=>document.getElementById(id).click(),id)
  const cdp=await p.context().newCDPSession(p)
  const send=async keys=>{
   const points=await p.evaluate(keys=>keys.map((k,id)=>{
    const rect=document.querySelector('[data-k="'+k+'"]').getBoundingClientRect()
    return {x:rect.x+rect.width/2,y:rect.y+rect.height/2,id}
   }),keys)
   await cdp.send('Input.dispatchTouchEvent',{type:keys.length?'touchStart':'touchEnd',touchPoints:points})
  }
  async function drive(k,ms){
   if(touch)await send([...k]);else await p.keyboard.down(k===' '?'Space':k)
   await step(ms)
   if(touch)await send([]);else await p.keyboard.up(k===' '?'Space':k)
  }
  const interact=()=>touch?p.locator('#use').boundingBox().then(b=>p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)):p.keyboard.press('e')
  async function launch(){
   assert.equal((await state()).mode,'start')
   await click('go');assert.equal((await state()).mode,'brief')
   await click('go');await step(1)
   assert.equal((await state()).mode,'run')
  }
  await launch()
  const start=await state()
  await p.keyboard.press('e');assert.equal((await state()).n,0)
  if(touch){
   for(const [width,height] of [[844,390],[390,844]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>{window.dispatchEvent(new Event("resize"));advance(16,true)})
    assert(await p.evaluate(()=>[...document.querySelectorAll('#touch button,#pause,#obj,#map')].every(e=>{
     const b=e.getBoundingClientRect()
     return b.width>0&&b.left>=0&&b.top>=0&&b.bottom<=innerHeight&&b.right<=innerWidth
    })))
    await p.screenshot({path:'../outputs/layout-'+width+'.jpg'})
   }
   const heldKeys=()=>p.evaluate(()=>Array.from(document.querySelectorAll('[data-k].held'),b=>b.dataset.k).sort())
   await send(['w','d'])
   assert.deepEqual(await heldKeys(),['d','w'])
   await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
   assert.deepEqual(await heldKeys(),[])
   await send(['w'])
   await step(700)
   await send([])
   assert.deepEqual(await heldKeys(),[])
   const coast=(await state()).v
   await step(500)
   assert((await state()).v<coast)
   await click('pause');await click('retry');await step(1)
   await drive('wd',500)
   assert.deepEqual(await heldKeys(),[])
   const s=await state();assert(s.a>.4&&s.v>4)
   await click('pause');await click('retry');await step(1)
  }
  for(const [i,time] of [4750,4150,5250,4150].entries()){
   if(i)await drive('d',935)
   await drive('w',time)
   if(!i){
    const s=await state()
    assert(s.v>3&&s.z<8)
    assert(Math.abs(s.crates[1][0]-start.crates[1][0])>1)
    await p.keyboard.press('e');assert.equal((await state()).n,0)
   }
   await drive(' ',850)
   assert(Math.abs((await state()).v)<1)
   assert(await p.isVisible('#use'))
   await interact();await step(80)
   const s=await state()
   assert.equal(s.n,Math.min(i+1,3));assert.equal(s.kit,i===0)
   assert.equal(s.boarding,i<3,'Ramp deploys only during pickup')
  }
  const result=await state()
  assert.equal(result.mode,'win');assert.equal(result.hits,0)
  assert((await p.innerText('#copy')).includes('Score '+(4000+20*Math.floor(120-result.t))))
  console.log(touch?'Touch':'Keyboard',await p.innerText('#copy'))
  await click('go')
  assert.deepEqual(await state(),{...start,low:result.low,x:0,z:54,t:0,v:0,a:0})
  await drive('s',2000)
  const impact=await state();assert(impact.hits>=1&&impact.z<=61.36)
  await click('pause');await step(3000);assert.equal((await state()).t,impact.t)
  await click('go');await step(120000);assert.equal((await state()).mode,'fail')
  if(!touch){
   await click('go');await step(1)
   for(const ms of [4750,4150]){
    await drive('w',ms);await drive(' ',850);await interact();await drive('d',935)
   }
   await drive('w',3450);await drive(' ',900);await drive('a',935);await drive('w',910);await drive(' ',900)
   assert.equal((await state()).site,'Radio mast')
   await p.evaluate(()=>advance(1,true))
   await p.screenshot({path:'../outputs/radio.jpg'})
   await interact();assert((await state()).found)
   await step(80);assert(!await p.isVisible('#use'))
   await interact();assert.equal(await p.evaluate(()=>localStorage.floodline01),'1')
   await p.reload();assert((await state()).found)
   console.log('Signal persistence and pickup suppression OK')
  }
  async function selectMission(i){
   await p.reload()
   await p.evaluate(i=>document.querySelectorAll('#choices button')[i].click(),i)
   await launch()
   assert.equal((await state()).mission,i)
  }
  async function stop(ms){
   await drive('w',ms);await drive(' ',850)
   const s=await state()
   console.log(s.mission,s.n,s.x.toFixed(1),s.z.toFixed(1),await p.innerText('#label'))
   assert(await p.isVisible('#use'))
   await interact();await step(80)
  }
  await selectMission(1)
  await stop(2370)
  assert((await state()).kit)
  await drive('d',935)
  await p.evaluate(()=>advance(1,true))
  await p.screenshot({path:'../outputs/river-'+touch+'.jpg'})
  await drive('w',1480)
  await p.evaluate(()=>advance(1,true))
  await p.screenshot({path:'../outputs/channel-'+touch+'.jpg'})
  await stop(4319)
  assert((await state()).crates.slice(8,13).some((c,i)=>Math.abs(c[2]-(26+i*2))>1))

  assert(!(await state()).kit)
  await drive('d',1870)
  await stop(3500)
  assert.equal((await state()).mode,'win')
  await click('next');await click('go');await step(1)
  assert.equal((await state()).mission,2)
  for(const [i,ms] of [4750,4150,5250,4150,2750,4750,2750,4150].entries()){
   if(i)await drive('d',935)
   await stop(ms)
  }
  assert.equal((await state()).mode,'win')
  assert((await state()).level>0.15)
  assert.equal(await p.evaluate(()=>localStorage.floodlineWins),'7')
  await p.reload()
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#choices button')].filter(b=>b.textContent.includes('✓')).length),3)
  if(!touch){
   await selectMission(1)
   await stop(2370)
   await drive('w',2800);await drive(' ',850)
   await drive('d',935);await drive('w',4150);await drive(' ',850)
   await drive('d',935);await stop(2780)
   assert.equal((await state()).n,2)
   await drive('d',935);await stop(4000)
   assert.equal((await state()).mode,'win')
  }

  if(!touch){
   // The first signal was earned by the hospital run above.
   async function restartTrail(){
    await p.reload();await launch()
   }
   async function leg(ms,turn=true){
    await drive('w',ms);await drive(' ',850)
    if(turn)await drive('d',935)
   }
   async function scan(id){
    const s=await state()
    assert.equal(s.site,['','Radio mast','Pump room','Switchboard','Relay dish','Archive','Tide clock','Flood siren','Bridge array'][id])
    if(id===2||id===4||id===6){
     await p.evaluate(()=>advance(1,true))
     await p.screenshot({path:'../outputs/site-'+id+'.jpg'})
    }
    console.log('Scan',id,s.x.toFixed(2),s.z.toFixed(2),await p.textContent('#meter'))
    await p.keyboard.press('q')
    await step(80)
    assert.equal((await state()).signals,id)
    await p.keyboard.press('q')
    assert.equal((await state()).xp,id===8?1200:id*100)
   }
   await restartTrail()
   assert.equal((await state()).xp,100)
   await leg(2370);await leg(2400,false)
   assert(await p.isHidden('#meter'))
   await p.keyboard.press('q');assert.equal((await state()).signals,1)
   await restartTrail();await leg(1620,false);await scan(2)
   await restartTrail();await leg(3650,false);await scan(3)
   await restartTrail();await leg(4750);await leg(1940,false);await scan(4)
   await restartTrail();await leg(4750);await leg(3150,false);await scan(5)
   await restartTrail();await leg(4750);await leg(4150);await leg(1670,false);await scan(6)
   await restartTrail();await leg(4750);await leg(4150);await leg(5250);await leg(2110,false);await scan(7)
   await restartTrail();await leg(2370);await leg(2400,false);await scan(8)
   assert.equal((await state()).mode,'core')
   const frozen=(await state()).t
   await step(3200);await p.evaluate(()=>advance(16,true))
   assert.equal((await state()).t,frozen)
   assert.equal(await p.textContent('#identity'),'GPT-6.3 Astra')
   await p.screenshot({path:'../outputs/core.jpg'})
   await p.setViewportSize({width:390,height:844})
   await p.evaluate(()=>{window.dispatchEvent(new Event('resize'));advance(16,true)})
   await p.screenshot({path:'../outputs/core-mobile.jpg'})
   assert(await p.isVisible('#returnGame'))
   assert.equal((await state()).t,frozen)
   await click('returnGame');assert.equal((await state()).mode,'run')
   await p.reload();await click('log')
   assert.match(await p.innerText('#summary'),/1200 XP.*Astra Legend/i)
   await p.selectOption('#wake','4')
   await p.setViewportSize({width:390,height:844})
   await p.screenshot({path:'../outputs/archive.jpg'})
   await p.reload();assert.equal((await state()).xp,1200)
   assert.equal(await p.evaluate(()=>localStorage.floodlinePaint),'4')
  }
  if(touch){
   await selectMission(0)
   await drive('w',1620);await drive(' ',850)
   const b=await p.locator('#meter').boundingBox()
   await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
   assert.equal((await state()).xp,100)
   await p.evaluate(()=>{localStorage.removeItem('floodlineArchive');localStorage.floodline01='1'})
   await p.reload()
   const migrated=await state()
   assert(migrated.found&&migrated.signals===1&&migrated.xp===100)
   console.log('Touch scan and legacy migration OK')
  }
  if(!touch){
   const best=await p.evaluate(()=>JSON.parse(localStorage.floodlineRecords))
   assert.equal(best['Standard-0'],5900)
   assert(best['Standard-1']>0&&best['Standard-2']>0)
   await p.reload();await launch()
   for(const [i,time] of [4750,4150,5250,4150].entries()){
    if(i)await drive('d',935)
    await drive('w',time);await drive(' ',i===3?4850:850);await interact();await step(80)
   }
   assert.equal((await state()).mode,'win')
   assert.match(await p.innerText('#record'),/5900/)
   for(const [difficulty,limit] of [['Expert',55],['Relaxed',210]]){
    await p.reload();await click('prefs')
    await p.selectOption('#difficulty',difficulty)
    await click('done');await p.reload()
    await launch()
    assert.equal((await state()).duration,limit)
    for(const [i,time] of [4750,4150,5250,4150].entries()){
     if(i)await drive('d',935)
     await drive('w',time);await drive(' ',850)
     const pos=await state()
     console.log(difficulty,i,pos.x.toFixed(1),pos.z.toFixed(1))
     await interact();await step(80)
    }
    assert.equal((await state()).mode,'win')
    const scores=await p.evaluate(()=>JSON.parse(localStorage.floodlineRecords))
    assert(scores[difficulty+'-0']>0&&scores['Standard-0']===5900)
    const expert=difficulty==='Expert'
    await selectMission(1)
    assert.equal((await state()).duration,expert?40:150)
    await stop(2370);await drive('d',935)
    await stop(expert?6150:5180)
    if(expert){
     await drive('d',1870);await stop(3700)
    }else{
     // Leave the pier south of the car before turning west in gentler flow.
     await drive('d',1640);await drive('w',860);await drive(' ',850)
     await drive('d',234);await stop(3720)
    }
    assert.equal((await state()).mode,'win')
    await selectMission(2)
    assert.equal((await state()).duration,expert?85:240)
    for(const [i,ms] of [4750,4150,5250,expert?4480:4150,2750,expert?5270:4680,2750,4150].entries()){
     if(i)await drive('d',935)
     await stop(ms)
    }
    assert.equal((await state()).mode,'win')
   }
   await p.reload()
   await p.setViewportSize({width:1600,height:1000})
   const stats=[]
   for(const quality of ['High','Low']){
    await p.selectOption('#quality',quality)
    stats.push(await p.evaluate(()=>{advance(80,true);return window.frameStats}))
   }
   console.log('High, Low workload',stats)
   assert(stats[1].pixels<stats[0].pixels&&stats[1].draws<stats[0].draws)
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('All assertions passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
