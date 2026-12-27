const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:960,height:600}})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.addInitScript(()=>{let cb,now;window.requestAnimationFrame=f=>{cb=f};window.step=(ms=80)=>{now??=performance.now();cb(now+=ms)}})
await p.goto('file://'+require('path').resolve('../outputs/Floodline.html'))
await p.evaluate(()=>{step();go.click();go.click();step(1)})
await p.screenshot({path:'fixed.jpg'})
let drive=async(k,ms)=>{await p.keyboard.down(k);await p.evaluate(ms=>{while(ms>0){step(Math.min(ms,80));ms-=80}},ms);await p.keyboard.up(k)}
for(let [i,time] of [4750,4150,5250,4150].entries()){
if(i)await drive('d',935)
await drive('w',time);await drive('Space',850)
console.log(await p.evaluate(()=>[label.innerText,me.getAttribute('transform'),use.hidden,speed.innerText]))
await p.keyboard.press('e')
await p.evaluate(()=>step())
await p.screenshot({path:'stop'+i+'.jpg'})
}
console.log(await p.evaluate(()=>document.body.innerText))
await p.evaluate(()=>{go.click();step()});console.log(await p.evaluate(()=>[stats.innerText,me.getAttribute('transform')]))
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
