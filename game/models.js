import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const {sin,cos,PI}=Math
const V=T.Vector3,black=0x10181e,rubber=0x232d34,metal=0x94adb7,white=0xf5faf5,orange=0xff570b
const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x45494b,side:T.DoubleSide})
const cloth=new T.MeshPhongMaterial({vertexColors:true,shininess:12,specular:0x121416,side:T.DoubleSide})
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
// Bake individual parts into one colored surface per rigid joint.
export function parts(parent,material=finish,simple=false){
 const list=[]
 function add(geo,c,x=0,y=0,z=0){
  if(geo.index)geo=geo.toNonIndexed()
  const cols=new Float32Array(geo.attributes.position.count*3),color=new T.Color(c)
  for(let i=0;i<cols.length;i+=3)color.toArray(cols,i)
  geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.translate(x,y,z)
  list.push(geo)
 }
 return {
  box(x,y,z,w,h,d,c,r=.025,tilt=0){add((simple||r<=.025?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,r)).rotateX(tilt),c,x,y,z)},
  oval(x,y,z,w,h,d,c){add(new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z)},
  tube(path,r,c,segs=16){add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new V(...p))),segs,r,r>.15?24:8,false),c)},
  ring(x,y,z,r,t,c,rot=0){add(new T.TorusGeometry(r,t,simple?5:8,simple?18:32).rotateX(rot),c,x,y,z)},
  rod(a,b,r,c,r2=r){
   const start=new V(...a),end=new V(...b),dir=end.clone().sub(start),mid=start.lerp(end,.5)
   add(new T.CylinderGeometry(r2,r,dir.length(),simple?7:10).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize())),c,...mid.toArray())
  },
  bake(){const m=new T.Mesh(mergeGeometries(list),material);m.castShadow=m.receiveShadow=true;parent.add(m);list.forEach(g=>g.dispose());return m}
 }
}
function patch(parent,text,x,y,z,w,h,bg,fg='#fff'){
 const a=document.createElement('canvas');a.width=512;a.height=128
 const ctx=a.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128)
 ctx.font='900 98px Arial';ctx.textAlign='center';ctx.fillStyle=fg;ctx.fillText(text,256,99,485)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 parent.add(m);m.position.set(x,y,z);return m
}
export function haloTexture(){
 const a=document.createElement('canvas');a.width=a.height=128
 const c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [s,alpha] of [[0,1],[.11,.58],[.28,.22],[.57,.058],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+alpha+')')
 c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(a)
}
const halo=haloTexture()
export function glow(parent,x,y,z,color,size){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 sprite.position.set(x,y,z);sprite.scale.set(size,size,1);parent.add(sprite);return sprite
}
export function rescueCraft(boat){
 const b=parts(boat)
 b.box(0,.29,0,2.14,.52,4.45,white,.24)
 b.box(0,.56,0,1.83,.08,4.12,0x46555d)
 for(let i=-6;i<=6;i++)b.box(i*.121,.607,0,.013,.012,4,black)
 const path=[[-1.13,.6,2.24],[-1.14,.63,1],[-1.14,.63,-1.32],[-1,.72,-2.03],[-.54,.83,-2.58],[0,.88,-2.74],[.54,.83,-2.58],[1,.72,-2.03],[1.14,.63,-1.32],[1.14,.63,1],[1.13,.6,2.24]]
 b.tube(path,.32,orange,84)
 b.tube(path.map(([x,y,z])=>[x*1.26,y-.065,z< -2?z-.23:z]),.052,black,84)
 const lamps=[]
 for(const k of [-1,1]){
  b.oval(k*1.13,.6,2.24,.32,.32,.235,orange)
  b.oval(k*1.13,.6,2.41,.204,.211,.08,rubber)
  for(const z of [-1.26,-.46,.44,1.48,2]){
   b.ring(k*1.14,.63,z,.318,.018,rubber)
   b.box(k*1.14,.955,z,.145,.062,.21,rubber)
   b.ring(k*1.14,1,z,.05,.014,metal)
  }
  for(const z of [-1.1,1.65]){
   b.rod([k*1.14,.63,z-.08],[k*1.14,.63,z+.08],.326,white)
  }
  b.tube([-1.26,-.88,-.46,0,.44,1,1.48,2].map((z,i)=>[k*1.14,i%2?.95:1.025,z]),.024,black)
  b.tube([[k*.91,.66,1.45],[k*.89,1.5,1.69],[k*.81,2.63,1.76],[k*.68,2.72,1.76],[0,2.72,1.76]],.045,metal)
  b.rod([k*.93,.64,2.06],[k*.85,1.83,1.72],.032,metal)
  b.box(k*.59,2.81,1.76,.48,.09,.21,black)
  const color=k<0?0xff2609:0x186bff
  b.box(k*.59,2.91,1.76,.44,.15,.19,color,.06)
  lamps.push(glow(boat,k*.59,2.96,1.89,color,2.5))
  b.box(k*.51,.8,.7,.55,.41,.68,black,.1)
  b.box(k*.51,1.02,.7,.55,.11,.64,0x435059,.06)
  b.box(k*.51,.76,2,.53,.38,.18,white)
  b.box(k*.51,.78,2.11,.4,.06,.04,orange)
 }
 b.rod([-.78,2.73,1.75],[-.78,3.53,1.8],.021,black,.007)
 b.box(0,2.79,1.76,.63,.2,.12,black)
 patch(boat,'RESCUE',0,2.79,1.83,.59,.152,'#15202a')
 // Outboard cowl, mounting bracket, cooling slots and hydraulic leads.
 b.box(0,.8,1.54,.58,.44,.53,black,.08)
 b.box(0,.46,2.35,.45,1.1,.41,black,.12)
 b.box(0,.96,2.55,.78,.83,.81,0x192631,.19)
 b.box(0,1.34,2.54,.58,.11,.52,0x35414c,.05)
 b.box(0,.89,2.56,.793,.061,.814,orange,.025)
 for(let i=0;i<4;i++)b.box(0,1.15+i*.042,2.948,.46,.023,.028,black)
 patch(boat,'V  150',0,1.038,2.963,.42,.116,'#131f2b')
 b.tube([[.68,.71,2],[.64,.99,2.34],[.37,.77,2.55]],.042,rubber)
 b.box(0,1,-1.32,1.34,.86,.81,white,.14)
 b.box(0,1.4,-1.25,1.32,.17,.65,black,.075)
 b.box(0,1.59,-1.59,1.35,.42,.085,0x235167,.04,.28)
 b.ring(0,1.34,-.845,.225,.028,black,-.55)
 b.box(.44,1.5,-1,.3,.19,.05,0x50ced6)
 b.ring(.71,1.64,1.89,.33,.082,orange)
 for(const k of [-1,1]){
  b.box(.71+k*.33,1.64,1.89,.174,.12,.169,white,.045)
  b.box(.71,1.64+k*.33,1.89,.12,.174,.169,white,.045)
 }
 b.bake()
 const kit=group(boat,-.57,.83,1.55),caseParts=parts(kit)
 caseParts.box(0,0,0,.67,.45,.58,white,.065)
 caseParts.box(0,.225,0,.4,.022,.11,0xc41414)
 caseParts.box(0,.225,0,.11,.021,.39,0xc41414)
 caseParts.box(0,0,.29,.33,.09,.017,0xc41414)
 caseParts.box(0,0,.29,.09,.31,.017,0xc41414)
 caseParts.bake()
 const light=new T.PointLight(0xff411a,0,6,2)
 light.position.set(0,3.12,1.9);boat.add(light)
 return {kit,flash(t,still,low){
  const side=Math.floor(t*2.45)%2
  lamps.forEach((l,i)=>l.material.opacity=still?.39:i===side?1:.15)
  light.color.setHex(side?0x248cff:0xff4010)
  light.intensity=still||low?0:6+4*sin(15*t)
 }}
}
export function human(parent,index,pilot=false){
 const g=group(parent),torso=group(g,0,.92,0),head=group(torso,0,.61,0)
 const skin=[0xa95e3a,0x88482e,0xcd885e,0x643a29][index%4]
 const shirt=pilot?0xf2a321:[0xed8c27,0x26afaa,0xce3151,0x9092df,0xf1bb3d,0x77bd65,0x526ab4][index%7]
 const pants=pilot?0x162431:0x23364b,hair=0x1b1412
 const body=parts(torso,cloth)
 body.oval(0,.235,0,.235,.33,.153,shirt)
 body.oval(0,.42,0,.288,.132,.15,shirt)
 body.rod([0,.448,0],[0,.637,0],.083,skin)
 body.oval(0,-.023,0,.205,.132,.15,pants)
 if(pilot){
  body.box(0,.25,-.104,.457,.454,.18,orange,.081)
  for(const k of [-1,1]){
   body.box(k*.12,.245,.112,.21,.447,.159,orange,.06)
   body.tube([[k*.155,.22,.182],[k*.157,.515,.1],[k*.157,.514,-.124],[k*.155,.1,-.195]],.032,black)
  }
  body.box(0,.152,0,.493,.062,.414,black)
  body.box(0,.34,-.194,.421,.067,.016,white)
  patch(torso,'RESCUE',0,.254,-.201,.271,.077,'#171c21').rotation.y=PI
 }else if(index%2===0){
  body.ring(0,.483,0,.135,.044,0xac2926,PI/2)
  body.box(-.13,.32,.158,.075,.34,.038,0xac2926)
 }
 body.bake()
 const flotation=group(torso)
 if(!pilot){
  const vest=parts(flotation,cloth,true)
  vest.box(0,.246,-.16,.462,.435,.096,orange)
  for(const k of [-1,1]){
   vest.box(k*.129,.24,.16,.204,.43,.089,orange)
   vest.box(k*.13,.35,.213,.165,.06,.014,white)
   vest.box(k*.13,.35,-.219,.165,.06,.014,white)
   vest.box(k*.15,.482,0,.103,.05,.37,orange)
  }
  vest.box(0,.169,0,.48,.06,.44,black)
  vest.bake()
 }
 flotation.visible=false
 const face=parts(head,cloth)
 face.oval(0,.103,0,.125,.165,.134,skin)
 face.oval(0,.048,.032,.103,.102,.111,skin)
 face.oval(0,.085,.144,.023,.035,.029,skin)
 face.oval(0,.18,-.023,.138,.119,.151,hair)
 face.oval(0,.121,-.087,.12,.127,.079,hair)
 for(const k of [-1,1]){
  face.oval(k*.121,.088,0,.023,.039,.024,skin)
  face.oval(k*.05,.117,.125,.015,.009,.007,hair)
  face.rod([k*.029,.143,.128],[k*.081,.138,.105],.008,hair)
 }
 face.rod([-.032,.023,.132],[.032,.023,.132],.006,0x5b3025)
 if(pilot){
  face.oval(0,.215,-.012,.167,.134,.178,0xffae14)
  face.oval(0,.18,.026,.177,.029,.207,0xffbb26)
  face.box(0,.238,-.181,.145,.041,.013,white)
  for(const k of [-1,1])face.oval(k*.145,.096,0,.041,.071,.058,black)
 }else if(index%2===0){
  face.oval(0,.173,-.156,.089,.104,.09,hair)
  face.oval(0,.275,-.087,.077,.08,.073,hair)
 }else face.oval(0,.006,.073,.102,.068,.082,hair)
 face.bake()
 const joints=[]
 for(const k of [-1,1]){
  const arm=group(torso,k*.25,.41,0),elbow=group(arm,0,-.307,0)
  const leg=group(g,k*.114,.89,0),knee=group(leg,0,-.426,0)
  const upper=parts(arm,cloth),lower=parts(elbow,cloth),thigh=parts(leg,cloth),calf=parts(knee,cloth)
  upper.oval(0,-.12,0,.093,.213,.092,shirt)
  upper.rod([0,-.21,0],[0,-.326,0],.074,shirt,.063)
  if(pilot)upper.rod([0,-.18,0],[0,-.214,0],.093,white)
  lower.rod([0,0,0],[0,-.257,0],.072,pilot?shirt:skin,.043)
  lower.oval(0,-.295,0,.05,.081,.054,pilot?black:skin)
  thigh.rod([0,0,0],[0,-.43,0],.115,pants,.081)
  calf.oval(0,0,0,.083,.092,.091,pants)
  calf.rod([0,0,0],[0,-.37,0],.085,pants,.056)
  calf.box(0,-.392,.048,.145,.139,.282,black,.053)
  for(const p of [upper,lower,thigh,calf])p.bake()
  joints.push({arm,elbow,leg,knee,k})
 }
 g.userData.pose=(time,seated,steer,still,walk=0)=>{
  const t=still?0:time+index*1.35
  flotation.visible=!pilot&&seated>.52
  const step=sin(walk*PI*4)
  const brace=sin(PI*seated)
  const breathing=.009*sin(t*2.31)
  torso.position.y=.92+breathing-.043*brace
  torso.rotation.x=(pilot?.15:.036)+.021*sin(t*2.7)+.36*brace
  torso.rotation.z=-steer*.14+.022*sin(t*1.4)
  head.rotation.y=-steer*.44+.19*sin(t*1.8)
  head.rotation.x=.06*cos(t*2.6)+.2*brace
  for(const {arm,elbow,leg,knee,k} of joints){
   const wave=k===1&&!pilot&&!walk?1-seated:0
   arm.rotation.z=k*(.12+wave*(2.33+.39*sin(t*4.7))+.33*brace+.16*Math.abs(step))
   arm.rotation.x=pilot?-.68+steer*k*.18:-.62*seated-.17+k*.42*step
   elbow.rotation.x=pilot?-1.05:-.3-.68*seated
   elbow.rotation.z=wave*(.6+.4*sin(t*5))
   leg.rotation.x=k*.52*step-seated*1.52+(pilot?-.19:0)
   knee.rotation.x=Math.max(0,k*step)*.65+seated*1.5+(pilot?.27:0)
   leg.rotation.z=k*.076
  }
 }
 return g
}

export function car(parent,color,index){
 if(index%3===1)color=0xb3bfc4
 if(index%3===2)color=0x425864
 const b=parts(parent)
 b.box(0,.01,0,2.08,.79,4.52,color,.22)
 b.box(0,.5,.15,1.87,.93,2.49,0x132633,.3)
 b.box(0,.93,.18,1.78,.15,2.05,color,.075)
 b.box(0,.619,-1.12,1.69,.74,.11,0x193442,.05,.61)
 b.box(0,.6,1.39,1.7,.71,.12,0x1e3943,.05,-.47)
 for(const k of [-1,1]){
  b.rod([k*.91,.34,-1.4],[k*.8,.94,-.81],.074,color)
  b.rod([k*.91,.34,1.64],[k*.8,.94,1.08],.086,color)
  b.box(k*.935,.6,.11,.063,.59,.126,black)
  b.box(k*1.021,.476,-.83,.32,.16,.23,color,.068)
  b.box(k*.73,.22,2.241,.45,.19,.08,0xc01f0e)
  b.box(k*.73,.23,-2.235,.45,.19,.09,white)
  b.box(k*.79,.59,-1.17,.05,.71,.05,rubber,.015,.61)
 }
 if(index%3===0){
  b.box(0,1.106,.13,.59,.196,.3,0xe7ad22,.04)
  patch(parent,'TAXI',0,1.105,.285,.48,.146,'#ffb933','#1a1612')
  for(let j=-4;j<=4;j++)b.box(j*.16,1.01,.61,.154,.025,.16,j%2?white:black)
 }else{
  for(let k of [-1,1])b.rod([k*.68,1.053,-.71],[k*.68,1.053,.95],.047,metal)
  for(let k of [-1,1])b.rod([-.74,1.095,k*.64],[.74,1.095,k*.64],.033,black)
 }
 b.rod([-.6,1,.75],[-.6,1.47,1.1],.016,black)
 for(let k of [-1,1]){
  b.rod([k*.61,.44,1.56],[k*.17,.53,1.51],.018,black)
  b.box(k*.92,.368,.12,.06,.05,2.61,metal)
 }
 b.box(0,.2,2.27,.52,.16,.025,0xffcc45)
 b.box(0,.16,-2.27,.89,.21,.04,black)
 b.bake()
}

// Small street-level props share a single rigid mesh at each landing.
export function landing(g){
 const b=parts(g,finish,true)
 for(const k of [-1,1]){
  const x=k*1.64
  b.rod([x,0,2.05],[x,1.58,2.05],.092,black)
  b.rod([x,1.27,2.05],[x,1.48,2.05],.1,0xffbc27)
  b.ring(x,.78,2.14,.31,.115,rubber)
  b.rod([x,1.1,2.2],[x,1.48,2.03],.026,0xb9905b)
  b.rod([x,1.58,2.05],[x,1.65,2.05],.123,metal)
  for(let j=0;j<6;j++)b.box(k*(.52+j*.18),1.14,2.158,.086,.157,.025,j%2?black:0xffb234,.002)
  b.rod([k*.36,-.1,2.19],[k*.36,1.45,2.19],.033,metal)
 }
 for(let i=0;i<5;i++)b.rod([-.36,.16+i*.29,2.19],[.36,.16+i*.29,2.19],.035,metal)
 for(let j=0;j<9;j++){
  const x=-1.65+j*.23
  b.box(x,1.43,-1.52,.28,.28,.48,0x91795a,.1)
 }
 b.bake()
}
export function cargoBox(g,index){
 const b=parts(g,cloth,true)
 const wood=[0x934e22,0x79502e,0xb06c35,0x97643b]
 b.box(0,-.07,0,1.49,1.08,1.49,0x3c2416)
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.246
  b.box(x,.489,0,.238,.055,1.49,wood[(j+index)%4],.004)
  for(const k of [-1,1]){
   b.box(x,-.015,k*.757,.238,1.03,.036,wood[(j+index)%4],.003)
   b.box(k*.757,-.015,x,.036,1.03,.238,wood[(j+index+1)%4],.003)
  }
 }
 for(const k of [-1,1]){
  b.box(0,.438,k*.788,1.6,.125,.075,0x78401b)
  b.box(k*.788,.438,0,.075,.125,1.6,0x78401b)
  b.box(0,-.04,k*.79,1.58,.23,.04,0x492814)
  b.box(k*.79,-.04,0,.04,.23,1.58,0x492814)
  b.box(k*.51,.524,0,.071,.033,1.68,black)
  for(const j of [-1,1])b.box(k*.51,0,j*.83,.071,1.05,.03,black)
 }
 b.box(.04,.524,.17,.48,.02,.31,0xd8bf95,.001)
 for(let i=0;i<5;i++)b.box(.038,.536,.08+.028*i,.35-i*.02,.006,.013,black,.001)
 b.bake()
}
