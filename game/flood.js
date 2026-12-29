const trees=[[-8.7,43],[9.45,42.3],[-8.8,19],[58.7,49],[41.2,16],[58.7,8],[9,68.8],[43,-8.8]]
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'

// A repeatable, tileable noise field. Keep the visual random stream independent of play.
let seed=612
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function waves(){
 const n=256,data=new Uint8Array(n*n*4)
 for(let c=0;c<3;c++){
  for(const [size,weight] of [[8,.45],[16,.26],[32,.15],[64,.09],[128,.05]]){
   const field=Float32Array.from({length:size*size},rand)
   const sample=(x,y)=>field[(y%size)*size+x%size]
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x*size/n,v=y*size/n,i=Math.floor(u),j=Math.floor(v)
    let a=u-i,b=v-j;a*=a*(3-2*a);b*=b*(3-2*b)
    data[4*(y*n+x)+c]+=Math.floor(255*weight*((sample(i,j)*(1-a)+sample(i+1,j)*a)*(1-b)+(sample(i,j+1)*(1-a)+sample(i+1,j+1)*a)*b))
   }
  }
 }
 const tex=new T.DataTexture(data,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
// Store broad occlusion and fine foam falloff in a single map of fixed edges.
function banks(cars,docks){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024)
 ctx.setTransform(10,0,0,10,224,212)
 ctx.lineJoin='round'
 function edge(x,z,w,d,angle=0){
  ctx.save();ctx.translate(x,z);ctx.rotate(-angle)
  for(let i=18;i>=0;i--){
   const m=i/18
   ctx.lineWidth=.09+3*m
   ctx.strokeStyle='rgb('+Math.round(255*(1-m)**2)+','+Math.round(255*(1-m)**6)+',0)'
   ctx.strokeRect(-w/2,-d/2,w,d)
  }
  ctx.restore()
 }
 edge(25,30,69,79)
 for(const z of [14.8,45.2])edge(25,z,30,10.5)
 for(const z of [21.6,38.4])edge(25,z,4,2)
 for(const [x,z] of docks)edge(x,z,4,4)
 for(const [x,z] of trees)edge(x,z,.35,.35)
 for(const [x,z,a] of cars)edge(x,z,2.08,4.45,a)
 const tex=new T.CanvasTexture(canvas);tex.flipY=false
 return tex
}
const fragment=`
 float t=time;
 vec2 pos=vec2(p.x,-p.y);
 vec2 dir=vec2(sin(hull.z),cos(hull.z));
 vec2 delta=p-hull.xy;
 float stern=-dot(dir,delta);
 float across=dot(vec2(dir.y,-dir.x),delta);
 float lateral=abs(across);
 float dist=length(cameraPosition-vec3(pos.x,0.,pos.y));
 float flow=stream*smoothstep(6.,13.,pos.x)*(1.-smoothstep(38.,44.,pos.x))*(1.-smoothstep(6.,10.,abs(pos.y-30.)));
 vec2 w=p+vec2(flow*.24,0.);
 vec3 big=texture2D(noiseMap,w*vec2(.051,.094)+vec2(t*.027,-t*.035)).rgb-.5;
 vec3 small=texture2D(noiseMap,w*vec2(.28,.43)+big.xy*.16+vec2(-t*.081,t*.056)).rgb-.5;
 vec3 grit=texture2D(noiseMap,w*1.22+small.xy*.24+vec2(t*.15,t*.1)).rgb-.5;
 vec2 slope=big.xy*.39+small.xy*.36+grit.xy*.19;
 vec2 drops=p*2.1;
 vec2 id=floor(drops);
 vec3 hash=texture2D(noiseMap,(id+.5)*.037).rgb;
 float age=fract(t*1.83+hash.b*7.);
 vec2 radial=fract(drops)-.5-(hash.xy-.5)*.87;
 float ring=length(radial)-.33*age;
 float rain=(1.-smoothstep(.0,.047,abs(ring)))*(1.-age)*smoothstep(.38,.65,hash.g);
 slope+=radial*rain*1.4;
 vec2 shore=texture2D(coast,(pos+vec2(22.4,21.2))/102.4+small.xy*.0019).rg;
 float contact=1.-smoothstep(.68,1.37,length(vec2(lateral/1.5,stern/2.81)));
 float fan=abs(lateral-1.23-max(0.,stern+1.1)*.31-small.g*.52);
 float arms=(1.-smoothstep(.0,.82,fan))*smoothstep(-2.4,.6,stern)*(1.-smoothstep(2.,13.,stern))*power;
 float churn=power*(1.-smoothstep(.3,1.4,lateral+big.b*.7))*smoothstep(2.45,3.,stern)*(1.-smoothstep(3.,9.,stern));
 slope+=dir*(arms+churn)*(.19+small.b);
 vec3 normal=normalize(vec3(slope.x,1.,-slope.y));
 vec3 eye=normalize(cameraPosition-vec3(pos.x,0.,pos.y));
 float grazing=pow(1.-clamp(dot(normal,eye),0.,1.),2.);
 vec2 uv=clamp(vUv.xy/max(vUv.w,.0001)+slope*vec2(.059,.117),.002,.998);
 vec3 reflected=texture2D(tDiffuse,uv).rgb;
 vec3 water=mix(vec3(.009,.048,.059),vec3(.095,.085,.046),smoothstep(.02,.37,big.r+shore.r*.46));
 vec3 rgb=mix(water,reflected,.34+.52*grazing);
 rgb*=1.-.58*max(shore.r,contact);
 float sheen=pow(max(0.,dot(normal,normalize(eye+vec3(-.16,.65,-.73)))),48.);
 rgb+=vec3(.19,.31,.4)*sheen*(.28+grit.b)*smoothstep(-.05,.35,small.b);
 float broken=smoothstep(.32,.83,.51+grit.b+small.g*.85);
 float lace=shore.g*.68+shore.r*broken*.34+churn*.64+arms*.74;
 rgb+=vec3(.56,.79,.83)*(lace*broken+rain*.29);
 rgb=mix(rgb,vec3(.078,.143,.189),smoothstep(26.,75.,dist)*.63);
 gl_FragColor=vec4(rgb,1.);
`
export function floodSurface(scene,cars,docks){
 const high=new Reflector(surfaceGrid(false),{textureWidth:640,textureHeight:512,multisample:0})
 const mat=high.material
 Object.assign(mat.uniforms,{time:{value:0},hull:{value:new T.Vector3()},power:{value:0},stream:{value:0},noiseMap:{value:waves()},coast:{value:banks(cars,docks)}})
 mat.vertexShader='varying vec2 p; uniform float time; uniform float power; uniform vec3 hull;\n'+mat.vertexShader.replace('vUv =',`
 p=position.xy+vec2(25.,-30.);
 vec2 delta=p-hull.xy;
 vec2 dir=vec2(sin(hull.z),cos(hull.z));
 float aft=-dot(delta,dir);
 float side=abs(dot(delta,vec2(dir.y,-dir.x)));
 float ridge=side-1.2-.31*(aft+1.);
 float height=.038*sin(p.x*1.7+p.y*2.54+time*2.1)+.024*sin(p.y*4.7-p.x*2.1-time*2.9);
 height+=power*.18*exp(-ridge*ridge*2.)*smoothstep(-2.,1.,aft)*(1.-smoothstep(2.,12.,aft));
 vec3 displaced=position+vec3(0.,0.,height);
 vUv =`).replace('modelViewMatrix * vec4( position','modelViewMatrix * vec4( displaced')
 mat.fragmentShader='varying vec2 p;uniform float time,power,stream;uniform vec3 hull;uniform sampler2D noiseMap,coast;\n'+mat.fragmentShader.replace(/vec4 base =[\s\S]*?1\.0 \);/,fragment)
 const low=new T.Mesh(surfaceGrid(true),new T.ShaderMaterial({
  uniforms:mat.uniforms,vertexShader:mat.vertexShader,
  fragmentShader:mat.fragmentShader.replace('texture2D(tDiffuse,uv).rgb','vec3(.069,.13,.178)+slope.y*.24')
 }))
 for(const m of [high,low]){m.rotation.x=-Math.PI/2;m.position.set(25,0,30);scene.add(m)}
 return {water:high,flatWater:low,mat}
}

// Grounded objects stay in the city group as Last Light raises the water.
export function frontage(g,i,box,round,sign){
 const dark=0x252e32,ochre=0xe48917
 for(const k of [-1,1]){
  box(g,k*4.47,.66,.44,.24,2.68,.24,dark,round)
  box(g,k*4.47,.71,.44,.262,.105,.262,ochre,round)
  box(g,k*4.47,.12,.44,.262,.18,.262,0x344039,round)
 }
 box(g,0,.47,.187,9.3,.15,.024,0x494532)
 if(i%3===0){
  for(let j=0;j<3;j++)box(g,1.6+j*.76,.73,1.15,.63,1.06,.63,[0x19586a,0xb46826,0x21414a][j],round)
  for(let j=0;j<3;j++)for(const y of [.48,.99])box(g,1.6+j*.76,y,1.15,.65,.06,.65,dark,round)
 }else if(i%3===1){
  box(g,-2,.46,1.24,3.3,.68,1.06,0x77421e)
  for(let j=0;j<5;j++)box(g,-3.34+j*.67,.87,1.24,.64,.16,1,0xa8854f)
  for(let j=0;j<16;j++)box(g,-3.4+j*.18,1.03,1.19,.17,.16,.22,j%3?0xf5a219:0x83a53d,round)
 }else{
  for(let j=0;j<4;j++)for(let k=0;k<=j%2;k++)box(g,-3+j*.74,.44+k*.65,1.25,.71,.62,.65,k?0x813628:0x276450)
 }
 if(i%4===1){
  box(g,4.05,3.4,1.47,.12,4.8,.12,dark)
  for(const side of [-1,1]){
   const board=sign(g,4.05+side*.08,4.7,1.46,2.4,1.24,i%8===1?'होटल':'चाय',i%8===1?'#C74417':'#126967')
   board.rotation.y=side*Math.PI/2
  }
 }
 if(i%4===0){
  box(g,-3.9,1.59,1.42,.39,3.4,.15,0xe3d2a7)
  for(let j=0;j<15;j++)box(g,-4, .15+j*.21,1.51,j%5?.15:.32,.07,.02,j%5?dark:0xad2c19)
 }
}
export function driftwood(scene){
 const leaves=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial(),280)
 const temp=new T.Object3D(),colors=[0x6b752d,0xc29233,0x6c5029,0xb6ac91,0x3e562c]
 const data=Array.from({length:280},(_,i)=>{
  leaves.setColorAt(i,new T.Color(colors[i%5]))
  const lane=rand()>.5
  return {x:lane?(rand()<.5?0:50)+rand()*14-7:rand()*50,
   z:lane?rand()*60:[0,30,60][i%3]+rand()*12-6,
   size:.04+rand()*.105,phase:rand()*6.28}
 })
 leaves.frustumCulled=false;scene.add(leaves)
 return (time,low,stream)=>{
  leaves.count=low?110:280
  for(let i=0;i<leaves.count;i++){
   const {x,z,size,phase}=data[i]
   const u=time*.74+phase
   const current=Math.abs(z-30)<6&&x>7&&x<43
   const px=current?7+((x-7-stream*.46)%36+36)%36:x
   temp.position.set(px+.32*Math.sin(u),.044+.026*Math.sin(u*3),z+.25*Math.cos(u))
   temp.scale.set(size,.022,i%11===0?size*4:size*.52)
   temp.rotation.set(.18*Math.sin(u),phase+time*.18,.12)
   temp.updateMatrix();leaves.setMatrixAt(i,temp.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }
}

// Concentrate tessellation around the playable rectangle, leaving a quiet outer rim.
function surfaceGrid(low){
 const n=low?52:116
 const grid=new T.PlaneGeometry(104,104,n,n)
 const attr=grid.attributes.position
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i)
  attr.setXY(i,Math.abs(x)>51.99?x:x*.74,Math.abs(y)>51.99?y:y*.83)
 }
 return grid
}

// One draw for broken waterlines following all movable crates.
export function crateFoam(scene,list){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d')
 for(let i=0;i<2700;i++){
  const x=rand()*128,y=rand()*128
  const d=Math.abs(Math.max(Math.abs(x-64),Math.abs(y-64))-42)
  if(d<16) {
   ctx.fillStyle='rgba(226,249,245,'+(.43*(1-d/16))+')'
   ctx.beginPath();ctx.arc(x,y,rand()*2.3,0,6.29);ctx.fill()
  }
 }
 const mat=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(c),opacity:.55,depthWrite:false})
 const foam=new T.InstancedMesh(new T.PlaneGeometry(2.4,2.4).rotateX(-Math.PI/2),mat,list.length)
 const dummy=new T.Object3D()
 foam.frustumCulled=false;scene.add(foam)
 return t=>{
  list.forEach(({g,vx,vz},i)=>{
   dummy.position.set(g.position.x,.049,g.position.z)
   dummy.rotation.y=g.rotation.y
   dummy.scale.setScalar(1.02+.052*Math.sin(t*2.7+i)+Math.min(.16,Math.hypot(vx,vz)*.032))
   dummy.updateMatrix();foam.setMatrixAt(i,dummy.matrix)
  })
  foam.instanceMatrix.needsUpdate=true
 }
}

// Overhanging monsoon foliage grows from the edges of the market blocks.
export function canopy(city,box,round){
 const positions=trees
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')
 for(let i=0;i<290;i++){
  const a=rand()*6.28,r=rand()**.63*55,tone=110+Math.round(rand()*145)
  ctx.fillStyle='rgb('+tone+','+tone+','+tone+')'
  ctx.beginPath();ctx.ellipse(64+Math.sin(a)*r,64+Math.cos(a)*r,3+rand()*7,2+rand()*2,a,0,6.29);ctx.fill()
 }
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.MeshLambertMaterial({
  map:new T.CanvasTexture(canvas),alphaTest:.4,side:T.DoubleSide
 }),positions.length*74)
 const dummy=new T.Object3D()
 const green=[0x33644a,0x4b7547,0x6e8e44,0x407653,0x30513c]
 let n=0
 for(const [x,z] of positions){
  const lean=(x<0||x===41.2) ? .16 : -.16
  box(city,x,2.5,z,.39,6.6,.38,0x49382d,round).rotation.z=-lean
  for(let k=0;k<3;k++){
   const branch=box(city,x+lean*3,4.7,z+k-1,.19,3.2,.21,0x49382d,round)
   branch.rotation.x=(k-1)*.8;branch.rotation.z=-lean*2
  }
  for(let j=0;j<74;j++){
   const u=rand()*6.283,d=rand()**.5
   dummy.position.set(x+lean*5+Math.sin(u)*d*2.08,5.93+(rand()-.5)*1.8-d*d,z+Math.cos(u)*d*2.58)
   dummy.rotation.set(rand()*2.8,u,rand()*.7)
   dummy.scale.set(.61+rand()*.86,.54+rand()*.72,1)
   dummy.updateMatrix();leaves.setMatrixAt(n,dummy.matrix)
   leaves.setColorAt(n++,new T.Color(green[j%green.length]))
  }
 }
 city.add(leaves)
}
