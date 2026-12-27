export const docks=[
 [-5,0,'Market roof'],[50,-5,'Clinic roof'],[55,60,'School roof'],[0,65,'High Ground'],
 [-5,30,'Supply pier'],[55,29,'River hospital']
]
export const missions=[
 {name:'First Response',seconds:120,route:[0,1,2,3],
 intro:'Follow amber. Deliver the medical kit at the clinic and evacuate three residents. Keep throttle on to push crates sideways.'},
 {name:'The Current',seconds:80,route:[4,5,4],
 intro:'Load medicine at the west pier. Push through the crates under the bridge against the westward current or take the longer market loop. Deliver to the river hospital and ride the flow back to the pier.'},
 {name:'Last Light',seconds:150,route:[0,1,2,3,4,5,2,3],
 intro:'Six residents. Three seats. Return to High Ground after each group. The school has two calls. As the water rises the current strengthens and visibility drops. Follow amber and brake to anchor.'}
]
export function river(mission,x,z,progress){
 if(!mission||x<7||x>43||Math.abs(z-30)>9)return 0
 return -(mission===1?5:2+5*progress)*Math.min(1,(x-7)/5,(43-x)/5)
}
