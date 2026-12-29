import * as T from 'three'
import {installStations} from './stations.js'
import {glow} from './models.js'
import {cue} from './sound.js'

// Coordinates, glyph, tint, badge, field clue, recovered fragment.
const records=[
 [57,34,'◇',0x65fff0,'The First Signal','Listen past the hospital, by the east wall.','The transmitter went silent at 18:41. Something answered at 18:42.'],
 [-3,40,'⬡',0xffc966,'The Thinking Engine','Follow the floating timber north of High Ground.','A machine mapped every rescue before the first distress call.'],
 [3,15,'△',0xff8c66,'Astra Protocol','Search the gap north of the car barrier.','An order stamped ASTRA says to keep the network awake.'],
 [18,-3,'✧',0xea9aff,'The 6.3 Anomaly','Check the north bank west of the submerged car.','Every 6.3 seconds the river sends the same impossible echo.'],
 [35,3,'□',0x82d8ff,'The Lost Memory','Look across the street from the drowned car on the north road.','A damaged archive holds the voices of a city that never flooded.'],
 [53,15,'◎',0xff799e,'The Oracle','Listen between the clinic and the river crossing.','The model predicted the surge. Its last forecast is addressed to you.'],
 [28,63,'✳',0xaefb73,'Beyond the Flood','Trace the southern bank halfway home from school.','Seven voices form a key. Bring it beneath the Riverside span.'],
 [25,30,'✦',0xffeca6,'The Astra Core','The bridge remembers seven voices.','GPT-6.3 Astra · Varuna intelligence project. The city taught me how to predict a flood. You taught me who to save.']
]
const ranks=['Unranked','Rookie Explorer','Astra Investigator','Master of Secrets','Astra Legend']
const $=id=>document.getElementById(id)
const bit=i=>1<<i
export function createArchive(scene,foam,sign,city){
 let mask=0,paint=0,stored=true
 try{
  mask=(Number(localStorage.floodlineArchive)||0)&255
  if(localStorage.floodline01)mask|=1
  if((mask&127)!==127)mask&=127
  paint=Number(localStorage.floodlinePaint)||0
 }catch{stored=false}
 const has=i=>!!(mask&bit(i))
 const total=()=>records.filter((_,i)=>has(i)).length
 const reward=i=>i===7?500:100
 const xp=()=>records.reduce((sum,_,i)=>sum+(has(i)?reward(i):0),0)
 const rank=()=>ranks[Math.floor(total()/2)]
 const available=i=>!has(i)&&(i!==7||(mask&127)===127)
 const colors=[0xd7ffff,0x40ffea,0xf9b34a,0xff74cf,0xb396ff]
 function apply(){
  if(!Number.isInteger(paint)||paint<0||paint>Math.floor(total()/2))paint=0
  foam.material.color.setHex(colors[paint])
 }
 apply()
 function save(){
  try{
   localStorage.floodlineArchive=String(mask)
   localStorage.floodlinePaint=String(paint)
   if(has(0))localStorage.floodline01='1'
  }catch{stored=false}
 }
 const sites=installStations(city,sign,records)
 const receivers=records.map(([x,z])=>new T.Vector3(x,1.48,z))
 const core=new T.Group();scene.add(core);core.visible=false
 core.position.set(25,2.8,30)
 const gold=new T.MeshBasicMaterial({color:0xffcb6a,wireframe:true})
 core.add(new T.Mesh(new T.IcosahedronGeometry(.55,1),gold))
 const rings=[]
 for(let j=0;j<3;j++){
  const m=new T.Mesh(new T.TorusGeometry(.78+.105*j,.014,6,80),new T.MeshBasicMaterial({color:j===1?0x7ffdec:0xffd885}))
  core.add(m);rings.push(m)
 }
 glow(core,0,0,0,0xffbf45,3.8)
 const column=new T.Mesh(new T.CylinderGeometry(.38,1.8,9.2,32,1,true),new T.MeshBasicMaterial({color:0x76ffe4,blending:T.AdditiveBlending,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}))
 column.position.set(25,4.6,30);column.visible=false;scene.add(column)
 let nearest=-1,distance=Infinity,ready=false,elapsed=0
 function update(x,z,v,a,debris,time,still){
  distance=Infinity;nearest=-1
  sites.forEach(({root,indicator,gleam},i)=>{
   const point=receivers[i],d=Math.hypot(x-point.x,z-point.z)
   root.visible=d<38
   if(!root.visible)return
   const live=available(i)
   indicator.visible=live
   gleam.visible=live
   gleam.material.opacity=still?.6:.64+.32*Math.sin(time*3+i)
   if(live&&d<16&&d<distance){nearest=i;distance=d}
  })
  const i=nearest
  ready=i>=0&&distance<5&&Math.abs(v)<=3
  const meter=$('meter')
  meter.hidden=i<0
  if(i<0)return
  const bearing=Math.atan2(receivers[i].x-x,z-receivers[i].z)-a
  const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing*4/Math.PI)%8+8)%8]
  let prompt=distance>=5?arrow+' '+sites[i].name+' · '+Math.ceil(distance)+' m':!ready?'Brake to scan':'Scan'
  if(ready&&i===1&&debris[6].g.position.distanceTo(receivers[i])<3.2){
   ready=false;prompt='Push timber away with wake'
  }
  if(ready&&[2,4,6].includes(i)){
   const target={2:0,4:Math.PI/2,6:-Math.PI/2}[i]
   if(Math.cos(a-target)<.88){
    ready=false;prompt='Point bow '+({2:'north ↑',4:'east →',6:'west ←'}[i])
   }
  }
  const text=records[i][2]+'  '+(ready?'Q / ':'')+prompt
  if(meter.textContent!==text)meter.textContent=text
  meter.style.borderColor='#'+records[i][3].toString(16)
  meter.disabled=!ready
 }
 function collect(){
  const i=nearest
  if(!ready||!available(i))return ''
  mask|=bit(i);save();ready=false;sites[i].indicator.visible=sites[i].gleam.visible=false
  $('meter').hidden=true
  cue(330,1320,.6)
  if(i===7){elapsed=0;$('reveal').hidden=false}
  return records[i][2]+' '+records[i][4]+' · +'+reward(i)+' XP'+(total()%2?'':' · '+rank())
 }
 function open(){
  $('summary').textContent=total()+'/8 · '+xp()+' XP · '+rank()+(stored?'':' · Session only')
  $('entries').replaceChildren()
  records.forEach(([, ,symbol,color,name,hint,story],i)=>{
   const entry=document.createElement('details')
   const title=document.createElement('summary')
   title.textContent=has(i)?symbol+'  '+name+'  ·  '+reward(i)+' XP':'0'+(i+1)+'   /   '+(available(i)?'Encrypted signal':'Locked')
   if(has(i))title.style.color='#'+color.toString(16)
   entry.append(title,document.createTextNode(has(i)?story:hint))
   $('entries').append(entry)
  })
  $('wake').replaceChildren()
  ;['White','Lagoon','Solar','Rose','Violet'].forEach((name,i)=>{
   const opt=new Option(name+(i*2>total()?' · '+i*2+' signals':''),String(i))
   opt.disabled=i*2>total();$('wake').add(opt)
  })
  $('wake').value=String(paint)
  $('wake').onchange=()=>{paint=Number($('wake').value);apply();save()}
  $('archive').showModal()
 }
 const constellation=new T.Group()
 constellation.visible=false;scene.add(constellation)
 for(let i=0;i<7;i++){
  const light=new T.Mesh(new T.OctahedronGeometry(.15),new T.MeshBasicMaterial({color:records[i][3]}))
  const beam=new T.Mesh(new T.CylinderGeometry(.008,.018,1,6),new T.MeshBasicMaterial({color:records[i][3],transparent:true,opacity:.68}))
  constellation.add(light,beam)
 }
 const axis=new T.Vector3(0,1,0)
 function cinematic(dt,cam,still){
  const prev=elapsed;elapsed+=dt
  core.visible=column.visible=true
  const progress=still?1:Math.min(1,elapsed/2.5)
  core.position.y=.35+2.45*progress
  rings.forEach((ring,j)=>{
   ring.rotation.set(j*1.04+(still?0:elapsed*.69),j*.9+(still?0:elapsed*.17),0)
  })
  core.scale.setScalar(.3+1.38*progress)
  if(!still)core.rotation.y+=dt*1.5
  constellation.visible=true
  constellation.position.copy(core.position)
  const radius=2.25+1.6*(1-progress)
  for(let i=0;i<7;i++){
   const angle=i*Math.PI*2/7+(still?0:elapsed*.9)
   const orb=constellation.children[2*i],ray=constellation.children[2*i+1]
   orb.position.set(radius*Math.sin(angle),1.32*Math.sin(angle*2),radius*Math.cos(angle))
   ray.position.copy(orb.position).multiplyScalar(.5)
   ray.scale.y=orb.position.length()
   ray.quaternion.setFromUnitVectors(axis,orb.position.clone().normalize())
  }
  $('message').textContent=elapsed<3?'':'“The city taught me how to predict a flood. You taught me who to save.”'
  const phase=still?.34:.34+.96*Math.sin(elapsed*.32)
  cam.near=.1;cam.fov=cam.aspect<.8?82:61;cam.updateProjectionMatrix()
  const orbit=cam.aspect<.8?7.1:6
  cam.position.set(25+orbit*Math.cos(phase),4.6,30+orbit*Math.sin(phase))
  cam.lookAt(25,2.05,30)
  $('identity').textContent=elapsed<2.5?'07 / 07  •  LINK ESTABLISHED':'GPT-6.3 Astra'
  $('ending').textContent=elapsed<2.5?'THE ASTRA CORE':'ASTRA LEGEND  ·  +500 XP'
  if(prev<2.5&&elapsed>=2.5)cue(170,960,1.8)
  $('returnGame').hidden=elapsed<3
 }
 function finish(){
  constellation.visible=false;core.visible=column.visible=false;$('reveal').hidden=true
 }
 function obstructs(x,z){
  return sites.some(({root})=>root.visible&&Math.hypot(root.position.x-x,root.position.z-z)<1.95)
 }
 return {obstructs,site:()=>sites[nearest]?.name,open,update,collect,cinematic,finish,total,xp,has,canScan:()=>ready}
}
