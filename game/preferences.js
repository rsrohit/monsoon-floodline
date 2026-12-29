const $=id=>document.getElementById(id)
import {missions} from './missions.js'
const timers={Relaxed:[210,150,240],Standard:missions.map(m=>m.seconds),Expert:[55,40,85]}
const fields=['difficulty','steering','follow','motion','contrast','quality','volume','effects']
let local=true
function read(key){
 try{
  const data=JSON.parse(localStorage.getItem(key))
  return data&&typeof data==='object'&&!Array.isArray(data)?data:{}
 }catch{return {}}
}
function write(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch{local=false}
}
const saved=read('floodlineSettings')
for(const id of fields){
 const control=$(id)
 if(control.type==='checkbox')control.checked=saved[id]??(id==='motion'&&matchMedia('(prefers-reduced-motion: reduce)').matches)
 else if(saved[id]!=null){
  const initial=control.value
  control.value=saved[id]
  if(!control.value)control.value=initial
 }
 control.addEventListener('input',save)
}
if(saved.muted)$('mute').click()
$('mute').addEventListener('click',save)
function save(){
 const values={muted:$('mute').getAttribute('aria-pressed')==='true'}
 for(const id of fields)values[id]=$(id).type==='checkbox'?$(id).checked:$(id).value
 document.body.classList.toggle('contrast',values.contrast)
 write('floodlineSettings',values)
 $('storage').hidden=local
}
save()
export const reduced=()=>$('motion').checked
export const steering=()=>Number($('steering').value)/100
export const difficulty=()=>$('difficulty').value
export const seconds=i=>timers[difficulty()][i]
export const currentFactor=()=>({Relaxed:.65,Standard:1,Expert:1.15})[difficulty()]
const records=read('floodlineRecords')
export function record(i,score=0){
 const key=difficulty()+'-'+i
 const previous=Number(records[key])||0
 if(score>previous){
  records[key]=score
  write('floodlineRecords',records)
 }
 return (score>previous?'New best':'Best')+' · '+(Math.max(score,previous)||'—')+(local?'':' · session only')
}
