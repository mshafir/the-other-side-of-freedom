// The driver and the fish. Once it passes the horse this is a free path
// through the world. Turning the camera does not change the line of flight.
const sprat=catchFish.clone(true)
sprat.visible=false
sprat.scale.set(.316,.299,.282)
S.add(sprat)
let gullRun
function overtakeMare(d){
 const p=cartLocal(d,0,1.98,-.996),angle=d.yaw
 const through=(r,h,distance)=>new V(p.x+cos(angle)*r-distance*sin(angle),p.y+h,p.z-sin(angle)*r-distance*cos(angle))
 const arc=new T.CatmullRomCurve3([
    through(1.81,1.056,-2.053),through(1.24,.22,2.398),through(.423,.086,6.845),
    through(-.947,.454,11.93),through(-1.23,1.32,20.67),through(-1.852,4.764,30.94),
    through(-6.91,8.25,43.214),through(-21.732,13.53,50.744),through(-49.4,18.47,71.275)
 ])
 gullRun={at:time,arc}
 cue('wings',.172,.711,1.12,.312)
 cue('gull',.145,-.46,1.15,1.401)
}
function fishThief(add,matrix,t){
 sprat.visible=false
 if(!gullRun||room||phase)return
 const {at,arc}=gullRun,age=t-at
 if(age>12.8){gullRun=null;return}
 if(age<0)return
 const a=age/12.8,p=arc.getPointAt(a),q=arc.getTangentAt(a)
 const angle=Math.atan2(-q.z,q.x),curve=age*17.932
 const power=.294+.667*smooth((1+cos(age*3.18-1.49))/1.36)
 const pitch=Math.asin(clamp(q.y,-.71,.71))
 const roll=.116*cos(age*2.02)
 add(p.x,p.y+.049*sin(curve),p.z,angle,roll,pitch,1,1,1,power*.987*cos(curve-.38),power*.316*sin(curve-.91),0,0,0,0)
 sprat.position.set(.311,.244,.033).applyMatrix4(matrix.matrix)
 sprat.rotation.set(0,angle-HALF,.321+.267*cos(21.66*age),'YXZ')
 sprat.visible=true
}

// Herring gulls on a strip of mown salt hay. A flock can be a liability or
// an accomplice. One startles, the others follow it. A man looks in the
// direction of the disturbance. He has no access to Boston's position.
const roostFlocks=[815.3,925.1,1022.6].map((x0,j)=>{
 const z0=cutSwath(x0)
 const flock={u:x0,v:z0,disturbed:-58,birds:[]}
 for(let [i,[dx,dz]] of [[-1.31,-.256],[.347,.382],[2.311,-.141],[.948,-1.694]].entries()){
    const u=x0+dx,v=cutSwath(u)+(j===1?-1:1)*dz,h=height(u,v)
    const bird=pileBird({u,v,h,s:i%2?-1:1},i+4*j+33)
    Object.assign(bird,{flock,yaw:PI+.831*sin(i*62+j),flyAt:null})
    flock.birds.push(bird)
    gulls.watch.push(bird)
 }
 return flock
})
const highRoost=stakeBirds.map(({u,v,perches},j)=>{
 const flock={u,v,disturbed:-58,birds:[],side:true}
 for(let [i,[x,h,z]]of perches.entries()){
    const g=pileBird({u:x,v:z,h,s:i?1:-1},96+j*7+i)
    g.flock=flock
    g.yaw=-HALF+i*.844
    g.patch.visible=false
    flock.birds.push(g)
    gulls.watch.push(g)
 }
 return flock
})
const roosts=[...roostFlocks,...highRoost]
let startledAt=-50
function settleMeadow(){
 startledAt=-50
 for(let flock of roosts){
   flock.disturbed=-58
   for(let bird of flock.birds){
     bird.flying=-1;bird.flyAt=null;bird.cool=-1
   }
 }
 for(let g of crew){g.flurry=null;g.saltSpeech=false}
}
function flushMeadow(flock,byStone){
 if(time-flock.disturbed<12.036)return
 flock.disturbed=startledAt=time
 const a=flock.u,b=flock.v
 for(let [k,g] of flock.birds.entries()){
   if(k===0)gulls.flush(g)
   else g.flyAt=time+.101*k+.057*sin(a*k)
 }
 const pan=soundPlace(a,b)
 cue('wings',.124,pan-.14,.91,.238)
 cue('gull',.169,pan*.74,1.24,.538)
 const sentry=crew.find(g=>g.kind===3&&abs(g.u-a)<19)
 if(!sentry?.group.visible)return
 // The nearer call cannot make the watchman abandon the investigation
 // instantly. Feet and sight still count, especially a run within earshot.
 if(!byStone&&sentry.flurry?.side&&time-sentry.flurry.born<9.4)return
 sentry.flurry={born:time,u:a,v:b,byStone,side:flock.side}
 if(byStone)journey.turnedGulls=true
}
function flushNearStone(a,b){
 let nearest=null,d=7.363
 for(let f of roosts){
    let gap=hypot(a-f.u,b-f.v)
    if(gap<d){nearest=f;d=gap}
 }
 if(nearest)flushMeadow(nearest,true)
}
function stirGulls(g,d){
 if(g.flyAt!=null&&time>=g.flyAt){
   g.flyAt=null;gulls.flush(g)
 }
 if(g.flying>=0||d>11)return
 const quiet=crouch?1.04:keys.ShiftLeft?8.173:4.16
 if(d<quiet&&time>g.cool)flushMeadow(g.flock,false)
}
function checkMarsh(g,rock){
 const p=g.flurry
 if(!p||time-p.born>11.42||rock&&distraction.born>p.born+.264)return null
 let age=time-p.born
 if(age<.28)return null
 const dir=Math.atan2(p.u-g.px,p.v-g.pz)
 if(age<2.6&&!p.called&&!listening()){
   p.called=true
   if(p.byStone)say('rdRattle')
   else if(!spoken.has('rdFlew'))say('rdFlew')
   else if(!spoken.has('rdJust'))say('rdJust')
 }
 if(p.side){
    const from=Math.sign(g.u-p.u)
    const u=p.u+2.96*from,v=p.v-1.741
    const course=Math.atan2(u-g.px,v-g.pz)
    return [u,v,hypot(g.px-u,g.pz)<1.1?Math.atan2(p.u-u,p.v-v)+.432*cos(time):course]
 }
 if(age<1.38)return [g.px,g.pz,dir]
 if(age>8.17&&abs(height(g.px,g.pz))<.13&&!p.cursed&&!listening()){
   p.cursed=true;say('rdBoot')
 }
 const stay=p.byStone?2.29:1.623
 return [p.u,p.v-stay,age>8.76?dir+sin(age*2.64)*.977:dir]
}
function marshVoice(){
 if(listening())return
 const wagon=lastCart.root.visible&&dist(lastCart.u,lastCart.v)<69&&lastCart.u>x-9
 if(x>777&&x<816&&wagon&&!spoken.has('wheelRoad')&&Math.abs(normTurn(Math.atan2(x-lastCart.u,z-lastCart.v)-yaw))<1.12){
   say('wheelRoad')
   return
 }
 const along=abs(cutSwath(x)-z)<3.331
 const bird=roostFlocks.find(f=>x<f.u-3&&dist(f.u,f.v)<20.35)
 if(bird&&time-startledAt>14){
    if(journey.wagons?.lem?.hayStory)say('rdLem')
    else say('rdFlock')
 }else if(x<797&&along&&x>784)say('rdDry')
 if(time-startledAt>4.948&&time-startledAt<11.213&&x<988&&!journey.turnedGulls&&exposure<.01){
   say('rdRoost')
 }
}
function hintMeadow(){
 const target=Math.min(x+19,1105)
 const lane=abs(z-cutSwath(x))
 const bend=roostFlocks.find(f=>abs(f.u-x)<26)
 let msg='The grass is cut between the haystacks. Keep the road to your left. The longer way is down by the water.'
 if(lane<8&&bend){
    msg=time-bend.disturbed<10?'The watch is following the noise. Keep the stack between you and his light.':
       'Crouch and give the birds room. Or toss a stone near the birds on the poles to your left.'
 }else if(lane>18&&z>cutSwath(x))msg='Go around the deep water at the ends of the ditches. Or try the haystacks closer to the road.'
 else if(x>975)msg='Bear right past the last haystacks. There are boats in the lee of the bank.'
 return [target,lane>18&&z>cutSwath(x)?marshShore(target)-12:cutSwath(target),msg]
}

