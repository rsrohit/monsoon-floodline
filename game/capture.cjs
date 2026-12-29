const {chromium}=require('playwright')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1200,height:750}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{
  let callback,now
  window.requestAnimationFrame=f=>callback=f
  window.move=ms=>{
   now??=performance.now()
   while(ms>0){callback(now+=Math.min(80,ms));ms-=80}
  }
 })
 await p.goto(pathToFileURL(path.resolve('../outputs/Floodline.html')).href)
 const snap=async name=>{
  await p.screenshot({path:'../outputs/'+name+'-'+process.argv[2]+'.jpg',quality:94})
  if(errors.length)throw Error(errors.join('\n'))
 }
 await p.evaluate(()=>{quality.value='High';quality.onchange();move(160);go.click();go.click();move(80)})
 await snap('harbor')
 const drive=async(k,ms)=>{await p.keyboard.down(k);await p.evaluate(n=>move(n),ms);await p.keyboard.up(k)}
 await drive('w',1560);await snap('speed')
 await drive('w',3190);await drive('Space',850);await drive('a',880);await drive('Space',400)
 await snap('rescue')
 await p.keyboard.press('e')
 await drive('Space',560);await snap('boarding')
 await drive('Space',1200);await snap('crew')
 console.log(await p.innerText('#stats'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
