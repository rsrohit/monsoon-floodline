const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:960,height:600}})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await p.goto('file://'+require('path').resolve('../outputs/Floodline.html'))
await p.waitForTimeout(900);await p.screenshot({path:'start.jpg'})
await p.click('#go');await p.click('#go');await p.waitForTimeout(500);await p.screenshot({path:'play.jpg'})
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);await p.screenshot({path:'mobile.jpg'});await b.close()})().catch(e=>{console.error(e);process.exit(1)})
