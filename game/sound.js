// Original procedural effects. Create the graph only after a gesture.
const mute=document.querySelector('#mute'),volume=document.querySelector('#volume')
let stormNoise,ctx,master,motor,rush,engine,muted=false
function mix(){
 mute.textContent=muted?'Unmute':'Mute'
 mute.setAttribute('aria-pressed',String(muted))
 if(master)master.gain.setTargetAtTime(muted?0:Number(volume.value)/100,ctx.currentTime,.025)
}
mute.onclick=()=>{muted=!muted;mix()}
volume.oninput=mix
export function startSound(){
 if(ctx){ctx.resume().catch(()=>{});return}
 if(!window.AudioContext)return
 try{ctx=new AudioContext()}catch{return}
 master=ctx.createGain();const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-14;limiter.ratio.value=5
 master.connect(limiter).connect(ctx.destination);mix()
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const rain=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 stormNoise=noise;rain.buffer=noise;rain.loop=true;filter.frequency.value=2400
 rush=ctx.createGain();rush.gain.value=.075
 rain.connect(filter).connect(rush).connect(master);rain.start()
 motor=ctx.createOscillator();motor.type='triangle';motor.frequency.value=48
 engine=ctx.createGain();engine.gain.value=0
 motor.connect(engine).connect(master);motor.start()
}
export function driveSound(speed,active){
 if(!ctx)return
 const t=ctx.currentTime
 motor.frequency.setTargetAtTime(47+speed*6,t,.09)
 engine.gain.setTargetAtTime(active?.105:0,t,.07)
 rush.gain.setTargetAtTime(active?.105+speed*.009:.035,t,.1)
}
export function cue(freq,end,duration=.25){
 if(!ctx)return
 const level=Number(document.getElementById('effects').value)/100
 if(!level)return
 const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
 g.gain.setValueAtTime(.32*level,t);g.gain.exponentialRampToValueAtTime(.001,t+duration)
 o.connect(g).connect(master);o.start();o.stop(t+duration)
}

document.addEventListener('visibilitychange',()=>{
 if(!ctx)return
 if(document.hidden)ctx.suspend().catch(()=>{})
 else ctx.resume().catch(()=>{})
})

// Filtered noise envelopes for bow strikes and distant thunder.
export function stormSound(thunder){
 if(!ctx||ctx.state!=='running')return
 const amount=Number(document.getElementById('effects').value)/100
 if(!amount)return
 const now=ctx.currentTime,d=thunder?2.7:.48
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 source.buffer=stormNoise
 filter.frequency.setValueAtTime(thunder?225:3500,now)
 filter.frequency.exponentialRampToValueAtTime(thunder?57:550,now+d)
 gain.gain.setValueAtTime(.001,now)
 gain.gain.exponentialRampToValueAtTime(amount*(thunder?2.2:.41),now+(thunder?.18:.024))
 gain.gain.exponentialRampToValueAtTime(.001,now+d)
 source.connect(filter).connect(gain).connect(master);source.start();source.stop(now+d)
}
