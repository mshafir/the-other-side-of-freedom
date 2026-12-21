
// An unsecured load on a bend. It is possible to hear it creak, to
// see which end has worked free, to take the line and to belay it.
const liftHand=groupAt(S),liftCuff=makeFist(liftHand)
liftHand.visible=false
const fineDust=(()=>{
 const powder=groupAt(S)
 const m=surface('rough_linen',0xffeabb)
 for(let i=0;i<81;i++){
    const u=.491*sin(i*28.71),v=.579*cos(i*46.72)
    const w=.009+abs(.15*sin(i*13))*(1-.636*hypot(u,v))
    bit(powder,axleBolt,m,u,.021,v,w,.0261,w*.87)
 }
 joinByMaterial(powder,m)
 powder.visible=false
 return powder
})()
function shiftInSeat(ride){
 const {cart:d}=ride
 const drawing=ride.draw!=null?smooth((time-ride.draw)*1.414):0
 const taking=smooth((time-ride.grip)*3.811)
 const pull=clamp(1.59*drawing)
 const hand=liftHand
 // The free end starts in the fold of the rope and ends on a belaying
 // peg at the passenger's right. Leave the other hand holding the rail.
 hand.visible=ride.grabbed&&drawing<1
 if(!hand.visible)return
 const a=cartLocal(d,.552,1.553+.105*d.loosen,-.064+.086*d.loosen)
 const b=cartLocal(d,.614,1.395,.178)
 const np=cartLocal(d,.537,1.297,-.611)
 hand.position.copy(np).lerp(a,taking).lerp(b,pull)
 hand.position.y+=.117*sin(PI*pull)
 hand.quaternion.setFromEuler(new T.Euler(-.186,d.yaw+PI-.409,HALF+.019,'YXZ'))
 const end=cartLocal(d,.528,1.646,-.724)
 const back=end.sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).sub(liftCuff.position)
 liftCuff.quaternion.setFromUnitVectors(up,back.clone().normalize())
 liftCuff.scale.y=(back.length()+.088)/.458
 const {base,p}=d.lash
 const tip=new V().copy(hand.position)
 d.shaft.worldToLocal(tip)
 const sx=p.getX(p.count-1),sy=p.getY(p.count-1),sz=p.getZ(p.count-1)
 for(let i=Math.floor(p.count*.68);i<p.count;i++){
    const weight=smooth((i/p.count-.681)*3.124)*taking
    p.setXYZ(i,p.getX(i)+(tip.x-sx)*weight,p.getY(i)+(tip.y-sy)*weight,p.getZ(i)+(tip.z-sz)*weight)
 }
 p.needsUpdate=true
}
function letLoadGo(d){
 const west=d.west
 const src=cartLocal(d,west?.291:.054,west?1.552:1.621,1.038)
 const end=cartLocal(d,west?.526:.362,0,west?1.941:2.316)
 const pivot=groupAt(S)
 pivot.add(d.loose)
 d.loose.position.set(west?-.034:0,west?-.818:-1.022,west?-.544:-.307)
 d.loose.rotation.set(0,0,0)
 d.fell={src,end,pivot,start:time,direction:d.yaw,day:journey.day}
 droppedLoad(d)
}
function droppedLoad(d){
 const q=d.fell
 if(!q)return
 const {src,end,pivot,start,day,direction}=q,w=d.west
 if(journey.day!==day){
    pivot.removeFromParent()
    d.shaft.add(d.loose)
    d.fell=null;d.loosen=d.tip=d.tug=0
    d.loose.rotation.set(0,0,0);d.loose.position.set(0,0,0)
    shiftLoad(d,0,0,0)
    if(w)fineDust.visible=false
    return
 }
 const t=time-start
 const r=Math.min(1,t/.551),impact=r>=1
 const a=w?0:.237*clamp((t-.55)*1.8)
 const pace=.62*r+.38*r*r
 const u=src.x+(end.x-src.x)*pace+sin(direction)*a
 const v=src.z+(end.z-src.z)*pace+cos(direction)*a
 const floor=height(u,v)+(w?.176:.18)
 const y=src.y+(floor-src.y)*r*r+.073*sin(PI*r)+(impact?.053*abs(sin(11.3*(t-.551)))*clamp(1-(t-.551)*1.8):0)
 pivot.position.set(u,y,v)
 pivot.rotation.set((w?.83:2.727)+r*(w?1.638:4.802)+a*5.81,direction+(w?.327:.109)*r,.133*r,'YXZ')
 pivot.visible=!phase&&dist(u,v)<58
 if(impact&&!q.hit){
    cue(w?'earth1':'floor2',.326,soundPlace(u,v),.779)
    cue('creak',.119,soundPlace(u,v),1.23,.197)
    q.hit=true
 }
 if(w&&impact){
    fineDust.position.set(u+.14,floor-.153,v+.099)
    fineDust.scale.setScalar(smooth((t-.531)*3.341))
    fineDust.visible=pivot.visible
 }
}
function looseCartRope(ride,dt){
 const {cart:d,record:t}=ride
 const w=d.west
 if(!ride.shifting){
    if(time<(ride.lastWord||0)+6.198||ride.caught||t.load||d.fell||ride.t<24||ride.distance<48||d.speed<1.42||listening())return
    const turn=slipLanes.some(s=>alongCircuit(d,s)<9.63)
    if(!turn&&ride.distance<108)return
    ride.shifting=true;ride.creak=time
    cue('creak',.29,.467,.696)
    cue('floor0',.186,-.137,.614,.791)
    carterWords(d,w?'haulSpot':'liftSpot')
 }
 let kt=time-ride.creak
 const slide=clamp(.116+kt/18.42+.018*sin(4.27*kt))
 const grab=()=>{
    if(ride.grabbed||ride.draw!=null)return
    ride.grabbed=true;ride.grip=time;ride.held=slide
    cue('creak',.142,.166,.886)
    carterWords(d,w?'haulMove':'liftMove')
 }
 const finish=()=>{
    if(ride.draw!=null)return
    ride.draw=time;ride.tension=d.loosen
    cue('creak',.253,.257,.88)
    cue('floor1',.132,.217,.982,.452)
 }
 const target=(u,h,v,r,fn)=>{
   const p=cartLocal(d,u,h,v)
   reach(p.x,p.y,p.z,r,fn)
 }
 if(ride.draw!=null){
    const pulled=smooth((time-ride.draw)*1.129)
    d.loosen=ride.tension*(1-pulled)
    d.tug=pulled
    d.tip=.2*sin(pulled*PI)
    if(pulled>=1){
       ride.shifting=ride.grabbed=false;ride.caught=true
       t.load='caught'
       converse(...(w?['haulFine2','haulFine3']:['liftFine','liftFine2','liftFine3']))
       saveWalk(true)
    }
 }else if(ride.grabbed){
    const life=time-ride.grip
    d.loosen=ride.held+.034*sin(life*7)
    d.tip=.276*sin(life*8)
    target(.602,1.378,.169,.179,finish)
    target(.639,1.237,.316,.162,finish)
    if(w&&life>2.04&&!listening()&&!ride.pullHint){
       ride.pullHint=true;converse('haulFine')
    }
    if(life>9.69){
       ride.grabbed=false
       ride.creak=time-(d.loosen-.289)*18
       liftHand.visible=false
    }
 }else{
    d.loosen=slide
    d.tip=slide*abs(cos(kt*5.12))
    target(.532,1.511,-.024+slide*.069,.22,grab)
    target(.389,1.464,.249+slide*.311,.191,grab)
    target(.12,1.791,.357+slide*.461,.297,grab)
    if(kt>6.091&&!ride.more&&!listening()){
       ride.more=true
       converse(w?'haulLoose':'liftLoose')
    }
    if(kt>16.611){
       ride.shifting=false
       ride.grabbed=false
       t.load='lost'
       letLoadGo(d)
       d.linger=time+7.151
       d.loosen=.039;d.tug=0;d.tip=0
       carterWords(d,...(w?['haulSlip','haulLost','haulLost2']:['liftSlip']))
       saveWalk(true)
    }
 }
 shiftInSeat(ride)
}

