import {street,concrete,foamTexture,spray} from './storm.js'
import {human,rescueCraft,car,landing,cargoBox} from './models.js'
import {createArchive} from './astra.js'
import {startSound,driveSound,cue,stormSound} from './sound.js'
import {seconds,difficulty,currentFactor,reduced,steering,record} from './preferences.js'
import {missions,docks,river} from './missions.js'
let mission=0,duration=120,stops=[],completed=0
try{completed=Number(localStorage.floodlineWins)||0}catch{}
const cargo=()=>mission===1
const storm=()=>mission===2
const load=()=>cargo()?0:n%4
const count=()=>cargo()?['Collect kit','Kit aboard','Delivered'][n]:load()+'/3 aboard'+(storm()?' · '+Math.floor(n/4)*3+' safe':'')

let redraw=true,low=false,elapsed=0,frames=0,heading=0,boom=8,hits=0,lastHit=-2
import * as T from 'three'
import {floodSurface,frontage,driftwood,crateFoam,canopy} from './flood.js'
const $=id=>document.getElementById(id),scene=new T.Scene,cam=new T.PerspectiveCamera(59,1,.12,240),r=new T.WebGLRenderer({canvas:window.floodCanvas}),V=T.Vector3,{sin,cos,abs,hypot,PI}=Math
document.body.append(r.domElement);delete window.floodCanvas
r.domElement.addEventListener('webglcontextlost',()=>window.fallback())
$('quality').onchange=()=>{low=$('quality').value==='Low';elapsed=frames=0;resize()}
function resize(){redraw=true;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,low?1:1.65,(low?850:1550)/innerWidth,Math.sqrt((low?650000:1900000)/(innerWidth*innerHeight))));r.setSize(innerWidth,innerHeight)}
onresize=resize;$('quality').onchange()
scene.background=new T.Color(0xe3b1a1);scene.fog=new T.FogExp2(0x4e697e,.031)
scene.add(new T.HemisphereLight(0xa2c5ed,0x596883,1.27))
let sun=new T.DirectionalLight(0xffd6aa,2.45);sun.position.set(-35,42,-20);scene.add(sun)
const sprayStep=spray(scene)
let flashAt=6.8,rumbleAt=Infinity,impact=false
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;scene.add(sun.target)
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:80})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.018;sun.shadow.bias=-.00022
// A distant branching discharge is only visible through breaks in the skyline.
const bolt=new T.Group()
function filament(coords){
 const line=new T.Line(new T.BufferGeometry().setFromPoints(coords.map(p=>new V(...p))),
  new T.LineBasicMaterial({color:0xcdeaff,transparent:true,fog:false}))
 bolt.add(line)
}
filament([[0,34,0],[-3,28,0],[-1,26,0],[-5,18,0],[-2,19,0],[-6,10,0],[-5,11,0],[-8,4,0]])
filament([[-5,18,0],[-12,16,0],[-11,15,0],[-16,12,0]])
scene.add(bolt)
const sky=new T.Mesh(new T.SphereGeometry(150,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;void main(){
 vec3 n=normalize(dir);float h=max(0.,n.y+.023*sin(n.x*31.+sin(n.z*17.)));
 vec3 c=mix(vec3(.47,.32,.25),vec3(.013,.032,.062),smoothstep(0.,.33,h));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}));scene.add(sky)


let seed=27,rand=()=> (seed=seed*16807%2147483647)/2147483647
function group(p,x=0,y=0,z=0,a=0){let g=new T.Group;p.add(g);g.position.set(x,y,z);g.rotation.y=a;return g}
let city=group(scene),cube=new T.BoxGeometry,round=new T.CylinderGeometry(.5,.5,1,12),materials={}
function box(p,x,y,z,w,h,d,c,geo=cube){let m=new T.Mesh(geo,materials[c]??=new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
const ink=0x182935,white=0xf6f3de,orange=0xff5205,gold=0xffc245,glass=0x154455
let names=['शक्ति  •  SHAKTI MART','VARUNA   मेडिकल +','चाय  /  CHAI HOUSE','KAVERI SILKS','राज  AUTO WORKS','SAGAR  होटल','METRO  BANK','जनता  STORES']
function sign(p,x,y,z,w,h,s,c){let a=document.createElement('canvas');a.width=512;a.height=96;let ctx=a.getContext('2d');ctx.fillStyle=c;ctx.fillRect(0,0,512,96);ctx.fillStyle='ivory';ctx.textAlign='center';ctx.font='bold 49px Arial';ctx.fillText(s,256,65,486);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);p.add(m);return m}
const distantDetails=[]
function building(x,z,a,i,w=10){
let g=group(city,x,0,z,a),n=2+Math.floor(rand()*5),H=n*3.4+4,c=[0xb97d62,0xd5ba91,0x779999,0x8996a2,0xd69974,0xb5b5aa][i%6]
distantDetails.push(g)
street(g,i,box);frontage(g,i,box,round,sign)
box(g,0,H/2-1,-4,w-.12,H+2,8,c)
if(i%3===0){box(g,-2,H+1,-1,4,2,2,c);box(g,-2,H+2,-1,4.5,.2,2.5,white)}
if(i%4===1)for(let u of [-4.4,4.4])box(g,u,H/2,.34,.15,H,.15,ink,round)
box(g,0,H,-4,w+.18,.32,8.4,white)
box(g,1,H+1,-3,2,2,2,ink,round)
box(g,-2,H+1,-3,.07,4,.07,ink)
for(let j=0;j<n;j++){
let y=5+j*3.4
if(i%3===1)for(let u of [-4.6,4.6])box(g,u,y,.48,.48,3.5,1.1,c)
if(i%4===0)box(g,0,y+1.22,.45,9.6,.14,1.55,0x873d32).rotation.x=.22
if(i%5===2)for(let u of [-2,2])box(g,u,y,.65,.19,3.4,1.1,white)
if((i+j)%3===0)for(let u of [-2,-1,0,1])box(g,u,y-.48,1.22,.89,1.22,.06,[0xd45536,0x306b81,0xebb258,white][u+2])

for(let k of [-3,0,3]){
box(g,k,y,0,2,2,.2,ink);box(g,k,y,.12,1.68,1.75,.08,rand()<.28?0xffb05d:glass);box(g,k,y,.21,.09,1.8,.1,ink)
box(g,k,y+.34,.21,1.8,.075,.1,ink)
if((i+j+k)%4===0)box(g,k+.55,y,.19,.53,1.74,.055,0x54423a)
}
box(g,0,y-1.24,.48,w,.25,1.4,0x656965)
for(let q=0;q<3;q++)box(g,0,y-1+q*.38,1.1,w,.068,.07,ink)
for(let q=-4;q<=4;q++)box(g,q,y-.65,1.1,.055,.92,.055,ink)
box(g,4.33,y,.3,.8,.65,.65,white)
}
box(g,0,1,0,w-.7,3,.21,0x40494b)
for(let k=0;k<10;k++)box(g,0,k*.23,.14,w-.8,.05,.06,ink)
sign(g,0,2.95,.17,w-.4,1.32,names[i%8],['#a13020','#116462','#203559','#a54316'][i%4])
for(let j=0;j<10;j++)box(g,(j-4.5)*w/10,2.1,.78,w/10,.13,1.55,j%2?white:[orange,0x008e85,0xae2132][i%3]).rotation.x=.22
if(i%3===0){box(g,-4,2.75,2,.12,6,.12,ink);box(g,-4,5.7,2.7,.16,.15,1.5,ink);box(g,-4,5.58,3.46,.5,.16,.8,gold);sign(g,-4,3.8,2.12,2.2,.6,'→  MG ROAD','#106543')}
}
let idx=0
for(let z=-5;z<70;z+=10){building(-10,z,PI/2,idx++);building(60,z,-PI/2,idx++);if(z===15||z===45){building(10,z,-PI/2,idx++);building(40,z,PI/2,idx++)}}
for(let x=-5;x<60;x+=10){building(x,-10,0,idx++);building(x,70,PI,idx++);if(x>10&&x<40){building(x,10,PI,idx++);building(x,50,0,idx++)}}
for(let i=0;i<65;i++){let a=i*2.4;box(city,25+cos(a)*71,0,30+sin(a)*71,11,30+rand()*64,10,0x57697a)}
let solids=[]
function solid(x,z,w,d){solids.push({x,z,w:w/2,d:d/2})}
const cars=[[6,36,.2],[-6,15,-.2],[32,-6,1.6],[44,25,.1],[56,44,.3],[18,54,1.4],[7,24,.2],[-7,24,-.2]]
for(const [i,[x,z,a]] of cars.entries()){
let g=group(city,x,0,z,a);solid(x,z,a>1?4.6:2.4,a>1?2.4:4.6)
g.rotation.order='YXZ'
g.rotation.x=[.15,-.12,.17,-.08,.14,-.19,.11,-.14][i]
g.rotation.z=i%2?.095:-.086
g.position.y=-.08-.093*(i%4)
distantDetails.push(g)
car(g,rand()<.5?0xeaa319:0x922723,i)
// A reflector above the highest waterline keeps fixed hazards legible in Last Light.
box(city,x+.46,1.1,z,.045,1.89,.045,ink,round)
box(city,x+.46,1.92,z,.115,.28,.115,gold,round)
box(city,x+.46,1.94,z,.122,.075,.122,ink,round)
}
// Two islands form the banks of the east-west channel.
for(const z of [14.4,45.6])solid(25,z,32.6,11.4)
for(const side of [-1,1]){
 const bank=group(city,25,0,30+side*10.2,side<0?0:PI)
 box(bank,0,1.4,0,30,4,.45,0x495e69)
 for(let j=-14;j<=14;j+=4){
  box(bank,j,2,0,.5,5,.8,0x849799)
  box(bank,j,4.6,0,.42,.36,.42,gold)
 }
 for(let j=-13;j<=13;j+=2){
  box(bank,j,.64,.29,1.87,1.5,.22,0x3c4942)
  box(bank,j,1.33,.44,1.87,.19,.14,j%4===1?0xc48a28:0x1b2f31)
 }
 sign(bank,0,2,.28,11,1.5,'←  नदी  /  RIVERSIDE','#165868')
}
// High-span rail crossing keeps the chase camera below the deck.
box(city,25,10,30,5,.85,24,ink)
for(const k of [-1,1]){
 box(city,25+k*2.35,11,30,.18,1,24,orange)
 box(city,25,4,30+k*8.4,4,12,2,0x677785)
 solid(25,30+k*8.4,4,2)
 for(let j=-3;j<=3;j++)box(city,25+j*.56,1.24,30+k*7.36,.32,1.56,.08,0xe6a031).rotation.z=-.31
 for(let j=-1;j<=1;j+=2)box(city,25+j*2.05,1.2,30+k*8.4,.09,1.22,2,0xca7221)
 for(let j=0;j<6;j++)box(city,25+k*2.4,9.55,22+j*3,.32,.26,.65,gold)
}
const mast=group(city,-4,0,68)
for(let i=0;i<5;i++){
 box(mast,0,2+i*3,0,.36,3,.36,i%2?white:orange)
 box(mast,0,3+i*3,0,3-i*.45,.13,.13,ink)
}
box(mast,0,15.6,0,.55,.56,.55,gold)
sign(mast,3,6,-.5,6,1.3,'HIGH GROUND','#14585b').rotation.y=PI

docks.forEach(([x,z,s],i)=>{
let g=group(city,x,0,z,[PI/2,0,-PI/2,PI,PI/2,-PI/2][i]);distantDetails.push(g);landing(g);solid(x,z,4,4);box(g,0,0,0,4,2.2,4,0x886455);box(g,0,1.15,0,4.3,.25,4.3,white)
box(g,-1.5,2.9,-1,.075,3.5,.075,ink);box(g,-.84,4.2,-1,1.28,.74,.1,i===3?0x00ffbc:orange);sign(g,0,.66,2.215,2.34,.58,i===3?'✚  EVAC  01':i===4?'SUPPLY':i===5?'✚  HOSPITAL':'SOS   /   0'+(i+1),'#aa3119')
})
const people=Array.from({length:8},(_,i)=>human(scene,i))
// Partition the facade geometry so the renderer can reject blocks behind the camera.
const buildings=[],weathered=concrete()
canopy(city,box,round)
city.updateMatrixWorld()
for(let lit of [true,false])for(let geo of [cube,round]){
let arr=[];city.traverse(m=>{if(m.geometry===geo&&([0xffb05d,gold].includes(m.material.color.getHex())===lit))arr.push(m)})
const cells=new Map()
for(const m of arr){
 const e=m.matrixWorld.elements
 const cell=lit||geo===round||m.scale.y>25?'global':Math.floor(e[12]/22)+','+Math.floor(e[14]/22)
 if(!cells.has(cell))cells.set(cell,[])
 cells.get(cell).push(m)
}
for(const parts of cells.values()){
 const batch=new T.InstancedMesh(geo,lit?new T.MeshBasicMaterial:weathered,parts.length)
 batch.receiveShadow=!lit
 parts.forEach((m,i)=>{batch.setMatrixAt(i,m.matrixWorld);batch.setColorAt(i,m.material.color);m.removeFromParent()})
 batch.computeBoundingSphere()
 scene.add(batch);buildings.push(batch)
}
}
const {water,flatWater,mat}=floodSurface(scene,cars,docks)
const updateLeaves=driftwood(scene)
let boat=group(scene)
const craft=rescueCraft(boat),kit=craft.kit
const ramp=group(boat)
box(ramp,0,0,0,.74,.065,1,0x4d626a)
for(const k of [-1,1])box(ramp,k*.34,.04,0,.052,.058,1,gold)
ramp.visible=false
const pilot=human(boat,0,true)
pilot.position.set(0,.61,-.38);pilot.rotation.y=PI
let debris=[[-3,24],[0,24],[3,24],[22,2],[50,30],[35,59],[-4,41],[53,17],[17,26],[17,28],[17,30],[17,32],[17,34],[32,28],[32,31]].map(([x,z],i)=>{
let g=group(scene)
cargoBox(g,i)
return {g,x,z}})
// Batch rigid parts in local space so boats, residents and debris still move independently.
const rigidMaterial=new T.MeshLambertMaterial()
for(const parent of [boat,pilot,kit,...people,...debris.map(d=>d.g)]){
 for(const geometry of [cube,round]){
  const parts=parent.children.filter(child=>child.geometry===geometry)
  if(parts.length<2)continue
  const batch=new T.InstancedMesh(geometry,rigidMaterial,parts.length)
  parts.forEach((part,index)=>{
   part.updateMatrix()
   batch.setMatrixAt(index,part.matrix)
   batch.setColorAt(index,part.material.color)
   parent.remove(part)
  })
  parent.add(batch)
 }
}
const rippleCrates=crateFoam(scene,debris)
let rainGeo=new T.BufferGeometry,pts=[]
for(let i=0;i<3400;i++){let x=rand()*48-24,y=rand()*31,z=rand()*48-24;pts.push(x,y,z,x+.07,y-.54,z)}
rainGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xdffaff,transparent:true,opacity:.32}));scene.add(rain)
let foam=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-PI/2),new T.MeshBasicMaterial({map:foamTexture(),color:0xd7ffff,transparent:true,depthWrite:false,opacity:.32}),180),dummy=new T.Object3D;scene.add(foam)
let trail=[],keys={},mode,x,z,v,a,n,t,alertTime=0,shake=0,clock=0
const archive=createArchive(scene,foam,sign,city)
$('log').onclick=archive.open
$('closeLog').onclick=()=>$('archive').close()
$('meter').onclick=scanEcho
$('returnGame').onclick=()=>{archive.finish();screen('run')}
function scanEcho(){
 if(mode!=='run'||!archive.canScan())return
 const message=archive.collect()
 if(message)notify(message)
 if(!$('reveal').hidden){mode='core';clearInput();$('hud').hidden=true;driveSound(0,false)}
}
function reset(){
duration=seconds(mission)
stops=missions[mission].route.map(i=>docks[i])
$('mission').textContent='0'+(mission+1)+' / '+missions[mission].name

ramp.visible=false;hits=heading=0;lastHit=-2;boom=8;shake=0;x=0;z=54;v=a=n=t=0;trail=[];foam.count=0;kit.visible=mission===0;alertTime=0;$('toast').hidden=true
people.forEach((p,i)=>{
 scene.add(p);p.userData.arrival=null
 p.visible=!!stops[i]&&i%4!==3&&!cargo()
 p.userData.waiting=p.visible
 if(!p.visible)return
 p.position.set(stops[i][0]+(i===6?1:0),1.28,stops[i][1])
 p.rotation.set(0,0,0);p.scale.setScalar(1)
})
debris.forEach(d=>{d.g.rotation.set(0,0,0);d.g.position.set(d.x,.13,d.z);d.vx=d.vz=0})
archive.update(x,z,v,a,debris,clock,reduced())
}
function updateRules(){
 $('rules').textContent=(mode==='pause'?'Choose difficulty on the title screen. ':'')+missions[mission].name+' · '+fmt(seconds(mission))+' · '+({'Relaxed':'Gentler current','Standard':'Normal current','Expert':'Stronger current'})[difficulty()]+'. Each difficulty has separate records.'
}
$('difficulty').onchange=updateRules
$('prefs').onclick=()=>{
 $('difficulty').disabled=mode!=='start'
 updateRules()
 $('options').showModal()
}
$('done').onclick=()=>$('options').close()
$('options').onclose=()=>{
 if(mode==='start'){reset();screen('start')}
}
function lastFrameReset(){
 if(!__QA__)last=performance.now()
}
function screen(m){
mode=m;lastFrameReset();driveSound(0,false);clearInput();$('hud').hidden=m!=='run';$('screen').hidden=m==='run'
if(m==='run')return
const current=missions[mission]
const score=3500+Math.max(0,Math.floor(duration-t))*20+Math.max(0,500-100*hits)
$('record').textContent=difficulty()+' / '+record(mission,m==='win'?score:0)

if(m==='win'){
 completed|=1<<mission
 try{localStorage.floodlineWins=String(completed)}catch{}
}
$('choices').hidden=m!=='start'
$('choices').style.display=m==='start'?'flex':'none'
$('choices').replaceChildren()
missions.forEach((item,i)=>{
 const button=document.createElement('button')
 button.textContent=((completed>>i)&1?'✓ ':'0'+(i+1)+' ')+item.name
 button.setAttribute('aria-pressed',String(i===mission))
 button.onclick=()=>{mission=i;reset();screen('start')}
 $('choices').append(button)
})
$('menu').hidden=!['brief','pause','win','fail'].includes(m)
$('next').hidden=m!=='win'||mission===2
const summary=cargo()?'Medical kit delivered · Pier reached':storm()?'6 of 6 evacuated · Both runs complete':'3 of 3 evacuated · Medical kit delivered'
let [tag,title,copy,btn]={
start:['VARUNA CITY   /   18:42 IST','MONSOON<br><em>FLOODLINE</em>', ['Three rooftop calls. Bring everyone home before the next surge.','Race upriver with emergency medicine. Choose your route through Riverside.','Two evacuation runs before the storm cuts off High Ground.'][mission],current.name+' →'],
brief:['MISSION 0'+(mission+1)+' / '+fmt(duration),current.name.toUpperCase().replace(' ','<br><em>')+'</em>',current.intro+' Brake within 8 m. E or tap to interact.','Launch boat →'],
pause:[current.name,'ON HOLD',count(),'Resume'],
win:[current.name+' / COMPLETE',cargo()?'KIT<br><em>DELIVERED</em>':'ALL<br><em>SAFE</em>',summary+'<br>Time '+fmt(t)+' · Score '+score+' pts<br>Hard impacts · '+hits,'Play again'],
fail:[current.name+' / TIME UP','SURGE<br><em>ARRIVED</em>',count()+' · Mission incomplete.','Try again']
}[m]
$('tag').textContent=tag;$('title').innerHTML=title;$('copy').innerHTML=copy;$('go').textContent=btn;$('retry').hidden=m!=='pause'
$('foot').textContent=(matchMedia('(pointer:coarse)').matches?'◀ ▶ steer   ▲ throttle   ▼ reverse   Ⅱ pause':'WASD / arrows · Space brake · E interact · P pause')
}
function fmt(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
function launch(){reset();screen('run')}
$('go').addEventListener('click',startSound);$('go').onclick=()=>mode==='start'?screen('brief'):mode==='pause'?screen('run'):launch()
$('retry').onclick=launch
$('menu').onclick=()=>{reset();screen('start')}
$('next').onclick=()=>{mission++;reset();screen('brief')}
function pause(){if(mode==='run')screen('pause');else if(mode==='pause')screen('run')}
$('pause').onclick=pause
document.addEventListener("visibilitychange",()=>{if(document.hidden&&mode==="run")pause();last=performance.now()})
onblur=()=>{clearInput();if(mode==='run')pause()}
function key(e){return ({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase()}
onkeydown=e=>{if($('archive').open||$('options').open||e.target.tagName==='SELECT'||e.target.tagName==='INPUT')return;let k=key(e);if(k===' '&&mode==='run')e.preventDefault();if(!e.repeat){if(k==='p'||k==='escape')pause();if(k==='e')use();if(k==='q')scanEcho()}keys[k]=1}
onkeyup=e=>keys[key(e)]=0
const held=new Map()
const controls=new Map([...document.querySelectorAll('[data-k]')].map(b=>[b.dataset.k,b]))
function clearInput(){
 keys={}
 for(const button of held.values())button.classList.remove('held')
 held.clear()
}
function releaseControl(e){
 const button=held.get(e.pointerId)
 if(!button)return
 held.delete(e.pointerId)
 if(![...held.values()].includes(button))button.classList.remove('held')
}
function pressed(k){
 return keys[k]||controls.get(k).classList.contains('held')?1:0
}
for(const button of controls.values()){
 button.onpointerdown=e=>{
  if(mode!=='run')return
  e.preventDefault()
  releaseControl(e)
  held.set(e.pointerId,button)
  button.classList.add('held')
  if(e.buttons)button.setPointerCapture(e.pointerId)
 }
 button.onlostpointercapture=releaseControl
}
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,releaseControl,true)
const pad=$('touch')
for(const type of ['contextmenu','selectstart','touchstart']){
 pad.addEventListener(type,e=>e.preventDefault(),{passive:false})
}
// Recover if iOS interrupts the pointer stream during a system gesture.
for(const type of ['touchend','touchcancel'])window.addEventListener(type,e=>{
 for(const [pointerId,button] of held){  if(!e.touches.length||(button===e.target&&!e.targetTouches.length))releaseControl({pointerId}) }
},true)
window.addEventListener('pagehide',clearInput)
let dist=([X,Z])=>hypot(x-X,z-Z),secret=()=>archive.canScan()
function notify(s){$('toast').textContent=s;$('toast').hidden=false;alertTime=4}
$("use").onclick=use
function use(){
if(mode!=='run'||abs(v)>3)return
if(dist(stops[n])>8)return scanEcho()
const last=n===stops.length-1
cue(490,last?1560:840)
if(last){screen('win');return}
if(cargo()){
 kit.visible=n===0
 notify(n++===0?'Kit loaded · Hospital to the east':'Delivered · Return west to supply pier')
 return
}
const seat=load()
if(seat===3){
 for(const p of people)if(p.parent===boat){p.visible=false;p.userData.arrival=null}
 n++;notify('Three safe · Second team at supply pier');return
}
const p=people[n]
const startPoint=boat.worldToLocal(p.position.clone())
const side=Math.abs(startPoint.x)>.6?Math.sign(startPoint.x):seat===1?-1:1
p.userData.arrival={start:clock,seat,from:p.position.clone(),progress:0,side,angle:a}
boat.attach(p)
if(n===1)kit.visible=false
n++
notify(storm()?(seat===2?'Full crew · Return to High Ground':'Resident aboard · '+load()+' / 3'):['Resident aboard · Turn right for clinic','Kit delivered · Second resident aboard','All aboard · Return to Evac'][seat])
}
function limit(X,Z,R){
let clamp=(u,l,h)=>Math.max(l,Math.min(h,u))
X=clamp(X,-8+R,58-R);Z=clamp(Z,-8+R,68-R)
for(let b of solids){
let dx=X-b.x,dz=Z-b.z,u=b.w+R-abs(dx),w=b.d+R-abs(dz)
if(u>0&&w>0){if(u<w)X+=Math.sign(dx||1)*u;else Z+=Math.sign(dz||1)*w}}
return [X,Z]
}
function tick(dt){
const left=duration-t
t+=dt
if(left>15&&duration-t<=15){cue(740,390,.38);notify('15 seconds remaining')}
if(t>=duration)return screen('fail')
let drive=pressed('w')-pressed('s'),steer=pressed('d')-pressed('a')
a+=steer*steering()*dt*(1.68-.032*abs(v))
v+=((pressed(' ')?0:drive>0?14:drive*7)-v)*(1-Math.exp(-dt*(pressed(' ')?6:drive?1.3:1.65)))
let f=sin(a),h=-cos(a),power=abs(v),flow=pressed(' ')?0:.49*currentFactor()
let X=x+(f*v+(flow?river(mission,x,z,t/duration)*currentFactor():0)+flow*sin(z*.12+t*.3))*dt,Z=z+(h*v+flow*cos(x*.14+t*.25))*dt
;[x,z]=limit(X,Z,1.65)
if(hypot(X-x,Z-z)>dt*2.8){
 if(power>5&&t-lastHit>1){lastHit=t;hits++;impact=true;stormSound(false);shake=reduced()?0:.24;cue(150,28);notify('Hard impact · '+Math.max(0,500-hits*100)+' handling bonus left')}
 v*=.71
}
for(let d of debris){
let p=d.g.position,dx=p.x-x,dz=p.z-z,l=hypot(dx,dz)||.01,side=dx*cos(a)+dz*sin(a)
if(l<7){
let force=(1-l/7)*power*dt*3*Math.sign(side||1)
d.vx+=cos(a)*force;d.vz+=sin(a)*force
if(l<2.5){d.vx+=dx/l*dt*22;d.vz+=dz/l*dt*22;v*=.96;[x,z]=limit(x-dx/l*(2.5-l),z-dz/l*(2.5-l),1.65)}
}
d.vx*=Math.exp(-dt*1.6);d.vz*=Math.exp(-dt*1.6)
;[p.x,p.z]=limit(p.x+dt*d.vx,p.z+dt*d.vz,.84);d.g.rotation.y+=dt*(d.vx+d.vz)*.35
}
if(power>1)for(let k of [-1,1]){let s=k*(1+rand()*.38);trail.push({x:x-f*1.7+s*cos(a),z:z-h*1.7+s*sin(a),dx:s*2.1*cos(a),dz:s*2.1*sin(a),life:1})}
while(trail.length>(low?100:180))trail.shift()
for(const q of trail)q.life-=dt*.78
while(trail.length&&trail[0].life<=.01)trail.shift()
trail.forEach((q,i)=>{dummy.position.set(q.x+=q.dx*dt,.085+rand()*.045+Math.max(0,q.life-.73)*power*.14*rand(),q.z+=q.dz*dt);dummy.scale.set(1.05*q.life+.46,1,1.62*q.life+.33);dummy.updateMatrix();foam.setMatrixAt(i,dummy.matrix)})
foam.count=trail.length;foam.instanceMatrix.needsUpdate=true;foam.frustumCulled=false
$('toast').hidden=(alertTime-=dt)<=0
}
function updateText(id,value){
 const node=$(id)
 if(node.textContent!==value)node.textContent=value
}
function hud(){
archive.update(x,z,v,a,debris,clock,reduced())
let s=stops[n],d=dist(s),angle=Math.atan2(s[0]-x,z-s[1])-a,near=d<=8||secret()
const scan=secret()&&d>8
if((d<=8||alertTime>0)&&!secret())$('meter').hidden=true
updateText('obj',cargo()?['Load medical kit','Deliver medicine','Return to pier'][n]:load()===3?'Evacuate crew':mission===0&&n===1?'Deliver kit + rescue':'Rescue resident '+(n-Math.floor(n/4)+1))
$('stats').classList.toggle('urgent',duration-t<=15)
updateText('stats',count()+' • '+fmt(Math.ceil(duration-t)))
updateText('speed',Math.round(abs(v)*3.6)+' km/h')
$('me').setAttribute('transform','translate('+x+' '+z+') rotate('+a*180/PI+')')
$('goal').setAttribute('cx',s[0]);$('goal').setAttribute('cy',s[1])
updateText('label',['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/PI)%8+8)%8]+'  '+s[2]+'  ·  '+Math.ceil(d)+' m')
$('use').hidden=!near||abs(v)>3
updateText('use','E / '+(scan?'Scan signal':cargo()?['Load kit','Deliver','Dock'][n]:load()===3?'Evacuate':!mission&&n===1?'Deliver + board':'Board resident'))
const flow=river(mission,x,z,t/duration)*currentFactor()
updateText('hint',near?(abs(v)>3?'Brake to interact':'Hold brake to anchor'):flow?'← West current · '+abs(flow).toFixed(1)+' m/s · Keep throttle on':storm()?'Water +'+(t/duration*.94).toFixed(2)+' m · Run '+(1+Math.floor(n/4))+'/2':cargo()&&n===1?'Bridge shortcut or outer loop':n===0&&z<45&&z>17?'WakeShift · Accelerate through the crates':'Follow amber • Turn in place to line up')
}
// Whitecaps trace the current without requiring particle textures.
const streaks=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-PI/2),new T.MeshBasicMaterial({map:foamTexture(),color:0xbde9ef,transparent:true,opacity:.8,depthWrite:false}),64)
streaks.frustumCulled=false
scene.add(streaks)
let drift=0
let beacon=new T.Mesh(new T.CylinderGeometry(.5,1,15,12),new T.MeshBasicMaterial({color:0xffac30,transparent:true,opacity:.32}));scene.add(beacon)
let last=performance.now()
function loop(now){
requestAnimationFrame(loop)
if(document.hidden)return
if(mode!=='run'&&mode!=='core'&&!redraw&&now-last<32)return
let dt=Math.min(.25,(now-last)/1000);last=now
if(mode==='pause'){if(redraw){r.render(scene,cam);redraw=false}return}
redraw=false;clock+=dt
if(mode==='run'&&$('quality').value==='Auto'&&!low&&dt>0){
 elapsed+=dt;frames++
 if(elapsed>3){if(frames/elapsed<29){low=true;resize()}elapsed=frames=0}
}
water.visible=!low;flatWater.visible=low;rainGeo.setDrawRange(0,low?2800:6800)

if(mode==='run'){let steps=Math.ceil(dt*60);for(let i=0;i<steps&&mode==='run';i++)tick(dt/steps);hud()}
const surge=storm()?Math.min(1,t/duration):0
streaks.visible=mission!==0
if(streaks.visible){
 drift+=dt*abs(river(mission,25,30,surge)*currentFactor())
 for(let i=0;i<64;i++){
  const phase=(i*5.37+drift)%32
  dummy.position.set(41-phase,.074,23+(i*7.37)%14)
  dummy.scale.set(1.8+.58*sin(i+clock*4),1,.23)
  dummy.updateMatrix();streaks.setMatrixAt(i,dummy.matrix)
 }
 streaks.instanceMatrix.needsUpdate=true
}
city.position.y=-.94*surge
for(const g of distantDetails)g.visible=hypot(x-g.position.x,z-g.position.z)<(low?34:47)
for(const {g} of debris)g.visible=hypot(x-g.position.x,z-g.position.z)<(low?35:52)
for(const b of buildings){
 b.position.y=city.position.y
 const {center,radius}=b.boundingSphere
 b.visible=hypot(center.x-x,center.z-z)<radius+(low?35:55)
}
for(const p of people)if(p.parent===scene)p.position.y=1.28+city.position.y
scene.fog.density=.036+.021*surge
if(clock>=flashAt){rumbleAt=clock+.83;flashAt=clock+13.9}
if(clock>=rumbleAt){rumbleAt=Infinity;if(mode==='run')stormSound(true)}
const lightning=reduced()?0:Math.max(0,1-Math.abs(clock-(rumbleAt-.64))/.22)
sun.position.set(x-14,31,z+12);sun.target.position.set(x,0,z)
bolt.visible=lightning>0
if(bolt.visible){
 bolt.position.set(x+sin(a)*47,0,z-cos(a)*47)
 bolt.rotation.y=-a
 for(const segment of bolt.children)segment.material.opacity=lightning*.76
}
sun.intensity=1.59-.86*surge+lightning*2.5
sun.castShadow=!low
scene.fog.color.setRGB(.061+.17*lightning,.119+.2*lightning,.175+.24*lightning)
mat.uniforms.hull.value.set(x,-z,a)
mat.uniforms.power.value=Math.min(1,abs(v)/12)
mat.uniforms.stream.value=mission?drift:0
updateLeaves(clock,low,mission?drift:0)
rippleCrates(clock)
for(const d of debris){
 const u=clock*2.17+d.x*.73+d.z
 d.g.children[0].position.y=-.037+.065*sin(u)
 d.g.rotation.x=.076*cos(u)
 d.g.rotation.z=.074*sin(u*.79)
}
sprayStep(dt,x,z,a,abs(v),impact,low);impact=false
rain.material.opacity=.39+.24*surge
let intro=mode==='start'||mode==='brief'
boat.position.set(x,.065*sin(clock*3),z);boat.rotation.set(.024*sin(clock*2.8)-v*.003,-a,.047*sin(clock*2),'YXZ')
if(reduced()){boat.rotation.x=boat.rotation.z=0;boat.position.y=0;shake=0}
craft.flash(clock,reduced(),low)
ramp.visible=false
pilot.userData.pose(clock,0,pressed('d')-pressed('a'),reduced())
for(const p of people){
 if(p.parent===scene&&p.userData.waiting)p.visible=hypot(x-p.position.x,z-p.position.z)<(low?21:35)
 if(!p.visible)continue
 const entry=p.userData.arrival
 if(!entry){
  p.rotation.y=Math.atan2(x-p.position.x,z-p.position.z)
  p.userData.pose(clock,0,0,reduced())
  continue
 }
 const {seat,start,from,side}=entry
 const u=entry.progress=reduced()?1:Math.min(1,Math.max(entry.progress,(clock-start)/1.42,abs(v)/5,abs(a-entry.angle)/.94))
 const walk=Math.min(1,u/.7),sit=Math.max(0,(u-.7)/.3)
 const settle=sit*sit*(3-2*sit)
 const pos=new V([.5,-.5,0][seat],.27,seat===2?1.53:.71)
 let yaw=PI
 if(u<1){
  const startPoint=boat.worldToLocal(from.clone())
  const landing=new V(side*1.26,.972,.59)
  const stride=landing.clone().sub(startPoint)
  const length=stride.length()
  ramp.visible=u<.85
  ramp.scale.z=length
  ramp.position.copy(startPoint).lerp(landing,.5);ramp.position.y-=.05
  ramp.quaternion.setFromUnitVectors(new V(0,0,1),stride.normalize())
  const feet=startPoint.lerp(landing,walk*walk*(3-2*walk))
  feet.y+=.073*Math.abs(sin(walk*PI*4))
  pos.lerpVectors(feet,pos,settle)
  pos.y+=.14*sin(PI*settle)
  const facing=Math.atan2(stride.x,stride.z)
  yaw=facing+Math.atan2(sin(PI-facing),cos(PI-facing))*settle
 }
 p.position.copy(pos);p.rotation.set(0,yaw,0)
 p.scale.setScalar(1-.08*settle)
 p.userData.pose(clock,settle,0,reduced(),walk)
}
mat.uniforms.time.value=clock
beacon.position.set(stops[n][0],8,stops[n][1]);beacon.visible=!intro&&dist(stops[n])>10
if(intro){cam.near=.12;cam.updateProjectionMatrix();cam.position.set(-5,3.4,60);cam.lookAt(innerWidth<640?0:-1.5,1,innerWidth<640?54:49)}
else{
driveSound(abs(v),mode==='run')
const follow=Number($('follow').value)
heading+=(a-heading)*(1-Math.exp(-dt*follow))
const portrait=cam.aspect<.85
cam.fov=portrait?70:58+(reduced()?0:abs(v)*.26)
let back=(portrait?12:8.4)+(reduced()?0:abs(v)*.1)
for(let b=1;b<=back;b+=.3){
let u=x-b*sin(heading),w=z+b*cos(heading)
const pier=abs(u-25)<2.6&&abs(abs(w-30)-8.4)<1.6
if(pier||archive.obstructs(u,w)||docks.some(([dx,dz])=>hypot(dx-u,dz-w)<2.4)||u< -8||u>58||w< -8||w>68||(u>8&&u<42&&w>8&&w<52&&abs(w-30)>9)){back=b;break}}

boom=Math.min(back,boom+(back-boom)*(1-Math.exp(-dt*follow*.4)))
shake=Math.max(0,shake-dt)
cam.position.set(x-boom*sin(heading),6.1+Math.max(0,7-boom)*.85+shake*sin(clock*78)+(portrait?1:0),z+boom*cos(heading))
cam.near=Math.min(5.06,Math.max(3.6,boom*.58))
cam.updateProjectionMatrix()
const ahead=Math.min(3.7,boom*.28)
cam.lookAt(x+sin(heading)*ahead,.6,z-cos(heading)*ahead)}
rain.position.set(x,-2,z)
let attr=rainGeo.attributes.position
for(let i=1;i<rainGeo.drawRange.count*3;i+=6){let y=attr.array[i]-dt*(18+(i%13));if(y<0)y+=31;attr.array[i]=y;attr.array[i+3]=y-.28-.04*(i%12)}
attr.needsUpdate=true
if(mode==='core'){
 beacon.visible=false
 archive.cinematic(dt,cam,reduced())
}
sky.position.copy(cam.position)
if(__QA__&&window.skipDraw)return
if(__QA__){r.info.autoReset=false;r.info.reset()}
r.render(scene,cam)
if(__QA__)window.frameStats={draws:r.info.render.calls,triangles:r.info.render.triangles,pixels:r.domElement.width*r.domElement.height}
}
if(__QA__)window.inspectFlood=()=>({site:archive.site(),boarding:ramp.visible,difficulty:difficulty(),duration,mission,level:-city.position.y,mode,x,z,v,a,n,t,hits,found:archive.has(0),signals:archive.total(),xp:archive.xp(),kit:kit.visible,crates:debris.map(d=>d.g.position.toArray()),low})
reset();foam.count=0;screen('start');requestAnimationFrame(loop)
