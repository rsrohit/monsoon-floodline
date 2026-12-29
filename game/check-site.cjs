const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.SITE_URL||'https://rsrohit.github.io/monsoon-floodline/'
async function check(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1440,height:900}})
   page.setDefaultTimeout(30000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   for(const path of ['', 'demo/']){
    const response=await page.goto(new URL(path,url).href)
    assert.equal(response.status(),200)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.locator('video').scrollIntoViewIfNeeded()
    await page.locator('video').evaluate(v=>{v.muted=true;v.textTracks[0].mode='showing';return v.play()})
    await page.waitForFunction(()=>{const v=document.querySelector('video');return v.currentTime>0.4&&v.textTracks[0].cues?.length===7})
    const duration=await page.locator('video').evaluate(v=>{v.currentTime=29;return v.duration})
    assert(duration>31&&duration<33)
    await page.waitForFunction(()=>document.querySelector('video').ended)
    console.log(mobile?'Phone':'Desktop',path||'Home','captions, playback, seek and end passed')
    if(!path){
     await page.locator('a.play').first().click()
     await page.waitForSelector('#go')
     assert.equal(page.url(),new URL('play/',url).href)
    }
   }
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
