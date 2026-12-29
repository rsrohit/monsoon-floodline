import * as T from 'three'
import {parts,glow} from './models.js'

// Radio range is measured at the water-side receiver. Equipment sits on the
// adjacent bank, outside the navigable channel. Local +Z faces the water.
const sites=[
 [58.9,34,-1,'VHF 01','Radio mast'],
 [-8.95,40,1,'PUMP 02','Pump room'],
 [9.6,15,-1,'GRID 03','Switchboard'],
 [18,-9,0,'6.3 MHz','Relay dish'],
 [35,9.4,2,'VAULT 05','Archive'],
 [59,15,-1,'03 : 17','Tide clock'],
 [28,69,2,'LINK 07','Flood siren'],
 [25,22.48,0,'VII','Bridge array']
]
const dark=0x152735,steel=0x638089,trim=0xb8c6ba,rust=0xb44f24
export function installStations(city,sign,records){
 return sites.map(([x,z,turn,label,name],i)=>{
  const tint=records[i][3],root=new T.Group()
  root.position.set(x,0,z);root.rotation.y=turn*Math.PI/2;city.add(root)
  const b=parts(root,undefined,true)
  b.box(0,1.03,0,3.3,3.2,1.09,dark)
  for(const k of [-1,1]){
   b.box(k*1.55,1.52,.57,.15,3.76,.21,steel)
   b.box(k*1.55,1.5,.69,.15,.27,.05,rust)
  }
  b.box(0,2.7,0,3.5,.17,1.6,steel)
  b.box(0,2.23,.6,3.06,.62,.13,0x071820)
  sign(root,0,2.24,.68,2.47,.48,label,'#0b2632')
  for(let j=0;j<7;j++)b.box(-1.14+j*.38,1.8,.59,.27,.046,.12,j<=i?tint:steel)
  switch(i){
   case 0:
    for(let j=0;j<3;j++){
     const u=(j-1)*.91
     b.box(u,1,.62,.78,1.27,.18,steel)
     b.box(u,1.34,.734,.67,.37,.05,dark)
     for(let k=0;k<6;k++){
      b.box(u-.23+k*.09,1.34,.77,.04,.06+Math.abs(Math.sin(j+k))*.21,.027,tint)
      b.box(u,.96-k*.086,.741,.56,.036,.041,dark)
     }
    }
    b.tube([[-1.42,3.54,.61],[-1.41,1.21,.85],[-.89,.24,.9],[.54,.17,.92],[1.39,1.11,.8]],.04,rust)

    for(const k of [-1,1])b.rod([k*.46,2.7,0],[0,7.6,0],.053,trim)
    for(let j=0;j<6;j++){
     const w=.46-j*.06
     b.rod([-w,2.74+j*.64,0],[w-.05,3.38+j*.64,0],.028,steel)
    }
    for(let j=0;j<4;j++)b.box(0,6.5+j*.34,0,2-j*.36,.046,.08,trim)
    b.rod([0,6.2,0],[0,8.15,0],.04,rust)
    break
   case 1:
    for(const k of [-1,1]){
     b.tube([[k*1.07,-.6,.85],[k*1.07,1,.85],[k*.67,1.23,.84],[k*.67,1.2,0]],.17,steel)
     b.ring(k*1.02,1.09,1.08,.31,.054,rust)
     b.box(k*1.02,1.09,1.08,.6,.056,.05,rust)
    }
    b.rod([0,2.8,0],[0,4,0],.55,steel)
    break
   case 2:
    for(let j=0;j<4;j++){
     const u=j*.66-1
     b.box(u,1.07,.59,.58,1.13,.18,steel)
     for(let k=0;k<4;k++)b.box(u,1.41-k*.09,.695,.44,.047,.03,dark)
     b.rod([u,2.7,0],[u,3.6,0],.077,trim)
     b.tube([[u,3.6,0],[u+.26,4.23,0],[u+.5,4.31,-.7]],.026,dark)
    }
    break
   case 3:
    b.rod([0,2.6,0],[0,4.25,0],.1,steel)
    b.oval(0,4.26,.1,1.27,1.27,.22,trim)
    b.ring(0,4.26,.27,1.13,.056,steel)
    for(const k of [-1,1])b.rod([k,3.84,.26],[0,4.36,1.17],.035,dark)
    b.oval(0,4.36,1.17,.17,.17,.18,rust)
    break
   case 4:
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
     const u=k*.93-.93,y=.53+j*.34
     b.box(u,y,.66,.88,.31,.23,j===2&&k===1?rust:steel)
     b.box(u,y,.792,.28,.064,.03,trim)
    }
    break
   case 5:
    b.box(0,3.45,0,.21,1.56,.2,steel)
    b.ring(0,4,.1,1.04,.095,rust)
    b.oval(0,4,.06,1,1,.08,dark)
    for(let j=0;j<12;j++)b.box(Math.sin(j*Math.PI/6)*.88,4+Math.cos(j*Math.PI/6)*.88,.16,.08,.12,.04,trim)
    b.rod([0,4,.17],[.74,3.84,.17],.036,tint)
    b.rod([0,4,.17],[.51,3.92,.17],.066,trim)
    break
   case 6:
    b.rod([0,2.7,0],[0,5.9,0],.084,steel)
    for(let j=0;j<3;j++){
     const y=3.45+j*.94
     b.rod([0,y,0],[0,y,.64],.12,trim,.42)
     b.rod([0,y,.64],[0,y,.66],.35,dark)
    }
    break
   case 7:
    for(let j=0;j<7;j++){
     const u=(j-3)*.42
     b.rod([u,2.7,0],[u,9.68,0],.084,steel)
     b.box(u,3.5+Math.abs(j-3)*.36,.12,.12,1.25,.12,records[j][3])
    }
  }
  b.bake().castShadow=false
  const indicator=new T.Mesh(new T.BoxGeometry(2.64,.064,.06),new T.MeshBasicMaterial({color:tint}))
  indicator.position.set(0,2.57,.69);root.add(indicator)
  const gleam=glow(root,0,2.6,.8,tint,2.35)
  return {root,name,indicator,gleam}
 })
}
