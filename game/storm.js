import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {glow} from './models.js'
let seed=546
const random=()=> (seed=seed*16807%2147483647)/2147483647
// Layer fine grain, rain streaks and large patches of stained concrete.
function surface(){
 const a=document.createElement('canvas');a.width=a.height=512
 const c=a.getContext('2d')
 c.fillStyle='#aaa';c.fillRect(0,0,512,512)
 for(let i=0;i<26000;i++){
  const w=random()**5*35+1,h=random()*w*2
  c.fillStyle=random()>.54?'#ffffff12':'#171f2115'
  c.fillRect(random()*512,random()*512,w,h)
 }
 for(let i=0;i<1200;i++){
  c.fillStyle='#19181222'
  c.fillRect(random()*512,random()*512,random()*3,random()*132)
 }
 const map=new T.CanvasTexture(a)
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}
export function concrete(){
 const mat=new T.MeshLambertMaterial()
 const stains=surface()
 mat.onBeforeCompile=shader=>{
  shader.uniforms.stains={value:stains}
  shader.vertexShader='varying vec3 wall;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   wall=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>`)
  shader.fragmentShader='varying vec3 wall;uniform sampler2D stains;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 coord=abs(normalize(cross(dFdx(wall),dFdy(wall))).y)>.88?wall.xz:vec2(wall.x+wall.z,wall.y);
   float weather=texture2D(stains,coord*.17).r;
   float grime=texture2D(stains,coord*.49).r;
   float wet=smoothstep(.1,1.85,wall.y+.48*weather);
   diffuseColor.rgb*=clamp(weather*grime*2.55,.19,1.12)*(.39+.61*wet);
   diffuseColor.rgb+=vec3(.08,.035,.009)*exp(-abs(wall.y-2.)*2.6);
  `)
 }
 return mat
}
export function street(g,i,box){
 const k=0x141f25
 for(const x of [-4.7,4.7])box(g,x,1.52,.24,.29,3.5,.42,0x71665d)
 box(g,0,2.29,.23,9.6,.095,.19,0xffc245)
 if(i%3===0)glow(g,-4,5.36,3.45,0xffb960,4.8)
 if(i%2===0){
  const wires=[]
  for(let j=0;j<3;j++){
   const path=new T.CatmullRomCurve3([new T.Vector3(-5,6+j*.17,2),new T.Vector3(0,5.2+j*.34,2.23),new T.Vector3(5,6+j*.17,2)])
   wires.push(new T.TubeGeometry(path,12,.021,4))
  }
  g.add(new T.Mesh(mergeGeometries(wires),new T.MeshBasicMaterial({color:k})))
 }
 if(i%4===0){
  for(let j=0;j<8;j++){
   const x=-3.8+j*1.09
   box(g,x,3.94,1.18,.19,.44,.19,0xffc245)
  }
 }
}
export function spray(scene){
 const coords=new Float32Array(640*3),geo=new T.BufferGeometry()
 const attr=new T.BufferAttribute(coords,3);geo.setAttribute('position',attr)
 const points=new T.Points(geo,new T.PointsMaterial({color:0xd3f6ff,size:.062,transparent:true,opacity:.76,depthWrite:false}))
 points.frustumCulled=false;scene.add(points)
 const live=[]
 return function step(dt,x,z,a,speed,hit,low){
  const f=Math.sin(a),h=-Math.cos(a)
  const count=hit?128:Math.floor(speed*(low?.48:1.24))
  for(let i=0;i<count&&live.length<640;i++){
   const side=random()<.5?-1:1,along=hit?2.4:random()*2-1
   const spread=side*(random()*3+1)
   live.push({x:x+f*along-h*side*1.3,y:.15,z:z+h*along+f*side*1.3,
    vx:-h*spread+f*speed*.18,vz:f*spread+h*speed*.18,vy:random()*(hit?7:3.1)+.55})
  }
  let j=0
  for(const q of live){
   q.x+=dt*q.vx;q.z+=dt*q.vz;q.y+=dt*q.vy;q.vy-=dt*11
   if(q.y<=0)continue
   attr.setXYZ(j,q.x,q.y,q.z);live[j++]=q
  }
  live.length=j;geo.setDrawRange(0,j);attr.needsUpdate=true
 }
}
export function foamTexture(){
 const a=document.createElement('canvas');a.width=a.height=128
 const c=a.getContext('2d')
 for(let i=0;i<1900;i++){
  const angle=random()*Math.PI*2,r=random()*61
  c.fillStyle='rgba(255,255,255,'+(.75-r/90)+')'
  c.beginPath();c.arc(64+Math.cos(angle)*r,64+Math.sin(angle)*r,random()*3,0,Math.PI*2);c.fill()
 }
 return new T.CanvasTexture(a)
}
