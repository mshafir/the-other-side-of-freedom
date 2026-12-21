
// A man on either beam works a long pole. For the driving part of the
// stroke the iron shoe stays on the river bed as the scow moves past it.
// On the return he slides the spar up and walks it ahead of himself.
const foreShoe=new V(),poleRest=new V(),poleGrip=new V(),deckFly=new V(),poleArm=new V()
function deckPoint(out,u,v,h=.236){
 return out.set(u,h+.151*Math.max(0,abs(v)-3.284),v)
     .applyQuaternion(ferryScow.quaternion).add(ferryScow.position)
}
function moveOnDeck(g,u,h,v,a,turn,pace,step,dt,work=.37){
 g.group.visible=dist(u,v)<148
 g.x=u;g.z=v
 if(!g.group.visible)return
 g.yaw+=clamp(normTurn(a-g.yaw),-5.395*dt,5.395*dt)
 if(!dt||g.ferryDay!==journey.day){g.ferryDay=journey.day;g.yaw=a}
 // A crossing can take the scow a hundred metres with the passengers
 // standing still. Drive their feet by travel relative to the barge.
 // This also keeps the stride running forward when headed up the far ramp.
 if(g===passage.alice||g===passage.man){
    const prev=g.deckStep??={t:-3,u:0,v:0}
    const a=u-ferryScow.position.x,b=v-ferryScow.position.z
    const dx=a-prev.u,dz=b-prev.v,move=hypot(dx,dz)
    const trace=dt>0&&time>prev.t&&time-prev.t<.158&&move<.411
    pace=trace?smooth(move/(dt*.276)):0
    if(pace>.002)g.step+=g.pace.travel(dx,dz,g.yaw,dt)
    prev.t=time;prev.u=a;prev.v=b
 }else g.step=step
 g.group.position.set(u,h,v)
 g.group.rotation.set(0,g.yaw,0)
 g.pace(g.step,pace,turn,g===activeFace,work)
 if(g.burden)g.burden(pace,dt)
}
const ferryArm=new T.Quaternion()
function pushFromBed(o,dt){
 const {worker:g,s,handle}=o,p=passage,amount=smooth(p.moving)
 const back=p.returning?1:-1
 const base=(time*.307+(s<0?.348:0))%1
 const drive=clamp(base/.61),recover=clamp((base-.61)/.39)
 const reset=smooth(recover),press=sin(PI*drive),lift=sin(PI*recover)
 const swing=1-2*(smooth(drive)-reset)
 const pace=amount*(reset-smooth(drive))
 const zBoat=1.954*s+.298*pace*back
 const body=deckPoint(deckFly,1.122*s,zBoat)
 const eyeTo=normTurn(Math.atan2(x-body.x,z-body.z)-g.yaw)
 const glance=dist(body.x,body.z)<4||g===activeFace
 // Square the chest to the spar, not to the bow. In both directions
 // the outside rail remains on the same side of this worker's body.
 const face=s*(HALF+.067*(1-amount)-.273*swing*amount*back)
 moveOnDeck(g,body.x,body.y,body.z,face,glance?eyeTo:0,
     amount*(press*.268+lift*.439),-tau*base,dt,press*amount*.66+.145)
 handle.visible=g.group.visible
 if(!g.group.visible)return
 // The shoe lands once. Keep it planted while the deck passes. Sweep
 // forward just clear of the bed on the return, without ever bringing
 // the heel of the pole above either of the man's hands.
 const B=deckPoint(foreShoe,s*1.782,zBoat+1.616*back)
 B.y=Math.min(body.y-.267,height(B.x,B.z))
 // A later morning can start halfway home. Don't inherit a planted
 // pole from a different sailing or from before a saved game was loaded.
 if(base<(o.stroke??0)||!o.anchor||o.bearing!==back||o.poleDay!==p.day||
       time<o.poleTime||time>o.poleTime+.236||abs(p.clock-o.poleClock)>.236){
    if(!o.anchor)o.anchor=new V()
    o.anchor.copy(B)
    o.bearing=back
    if(amount>.1&&dist(B.x,B.z)<49){
       disturb(B.x,B.z,.637)
       if(dist(B.x,B.z)<24)cue(alternateCue('drip',5),(.17-.006*dist(B.x,B.z)),soundPlace(B.x,B.z),.624+.341*base)
    }
 }
 o.stroke=base;o.poleDay=p.day;o.poleTime=time;o.poleClock=p.clock
 B.lerp(o.anchor,1-reset)
 B.y+=lift*lift*clamp(body.y-B.y-.124,.084,.662)
 const restQ=deckPoint(poleRest,1.728*s,1.967*s)
 restQ.y=clamp(height(restQ.x,restQ.z),body.y-2.314,body.y-.408)
 B.lerp(restQ,1-amount)
 // Fit the shaft through a point between the palms. The hands can
 // slide along the wood, but stay on opposite sides of this point.
 const carry=1.481+amount*(.031*swing+.044*lift-.054*press)
 const desired=deckPoint(poleGrip,s*1.586,zBoat+amount*.142*back*swing,carry)
 const dir=desired.sub(B)
 const distance=dir.length()
 dir.normalize()
 handle.position.copy(B)
 handle.quaternion.setFromUnitVectors(up,dir)
 ferryArm.copy(g.group.quaternion).invert()
 for(let k=0;k<2;k++){
    const high=(s>0?0:1)===k
    const length=clamp(distance+(high?.142:-.133),.214,5.478)
    const target=poleArm.copy(B).addScaledVector(dir,length)
    target.sub(body).applyQuaternion(ferryArm)
    g.gear.grip(k,target,1,.833,high?.228:-.089,s*.092)
 }
}
// Travel measured along a plank, with short sections on each bank.
// The leading and trailing hooves meet the ramp at different heights.
function footingAtFerry(u,v){
 let q=v< -55?-110-v:v
 if(q>1.637)return height(u,v)
 let h=ferryScow.position.y+.246+Math.max(0,abs(v-ferryScow.position.z)-3.312)*.148
 const roll=(u-ferryScow.position.x)*ferryScow.rotation.z
 const tilt=(v-ferryScow.position.z)*ferryScow.rotation.x
 const hull=h+roll-tilt
 if(q<=-1.461)return hull
 // On the step straddling two surfaces, transfer weight from one
 // foot to the other instead of raising the whole person at the seam.
 const ground=height(u,v)
 const y=.446+(ferryScow.position.y+.436-.442)*clamp((1.397-q)/2.477)
 const ramp=Math.max(y,ground)
 const support=hull+(ramp-hull)*smooth((q+1.461)/.773)
 return support+(ground-support)*smooth((q-1.083)/.554)
}
function travelRun(t,a,b){
 const k=clamp((t-a)/(b-a))
 const w=.145
 return k<w?k*k*.5/w/(1-w):k>1-w?1-(1-k)**2*.5/w/(1-w):(k-.5*w)/(1-w)
}
const halterPin=new V(),droverHand=new V(),leadA=new V(),leadB=new V()
function horseOnBoard(dt){
 const p=passage,day=p.day,t=p.clock
 const {horse,man:g,lead}=p
 const center=ferryScow.position
 horse.visible=lead.line.visible=g.group.visible=day<2
 if(day===2)return
 let u=center.x-.048,v=center.z-.31,yaw0=PI
 // A walk to the town, a slow turn, then wait for the next sailing.
 const approach=travelRun(t,16.787,29.3)
 const farOut=travelRun(t,132.7,145.4),farBack=travelRun(t,160,173)
 const town=travelRun(t,day?22.7:266.51,day?35.3:279.1)
 const farTurn=betweenTimes(t,146,157),nearTurn=betweenTimes(t,day?36:280,day?48:293)
 const atFar=(farOut-farBack),before=day?0:1-approach
 const a=day?1:farTurn
 const after=town
 u+=atFar*.975*sin(farTurn*PI)+after*-1.159*sin(nearTurn*PI)
 v=center.z+(.51*a-.31)+11.63*before-11.28*atFar+11.12*after
 v+=2.984*sin(nearTurn*PI)-1.318*sin(farTurn*PI)
 yaw0=PI*(1-a+nearTurn)
 const step=p.clockStep
 if(p.horseDay!==day||dt===0){
    p.horseDay=day;p.horseOld=new V(u-center.x,0,v-center.z);p.steps=0
 }
 let speed=clamp(hypot(u-center.x-p.horseOld.x,v-center.z-p.horseOld.z)/Math.max(.014,step))
 p.horseOld.set(u-center.x,0,v-center.z)
 p.steps+=step*speed*5.143
 const c=cos(yaw0),s=sin(yaw0)
 const ahead=footingAtFerry(u+s*.637,v+c*.637),behind=footingAtFerry(u-s*.639,v-c*.639)
 horse.position.set(u,(ahead+behind)*.5,v)
 horse.rotation.set(-Math.atan2(ahead-behind,1.276),yaw0,0,'YXZ')
 p.walk(p.steps,speed,0,0)
 p.nod.value.set(.049*cos(p.steps*2+.23)*speed+.061*cos(.63*time),.089*sin(time*.973))
 let xMan=u-c*.466+s*1.292,zMan=v+s*.466+c*1.292
 const angle=yaw0+.094
 const toward=normTurn(Math.atan2(x-xMan,z-zMan)-g.yaw)
 const look=g===activeFace||dist(xMan,zMan)<4.191?toward:1.03
 moveOnDeck(g,xMan,footingAtFerry(xMan,zMan),zMan,angle,look,speed,g.step,dt)
 if(g.group.visible){
    // Carry the slack in front of the left hip. Reaching back towards
    // the horse put the wrist almost directly under the shoulder and
    // sent the elbow up above it. The rope still follows the same grip.
    const hand=droverHand.set(.329,1.034+.036*sin(g.step+.468)*speed,.289+.021*cos(g.step)*speed)
    g.gear.grip(0,hand,1,.718,-.563,.084,.553)
    g.group.localToWorld(leadB.copy(hand))
    halterPin.set(-.128,1.292,1.051)
    halterPin.y+=p.nod.value.x*.776
    halterPin.x+=p.nod.value.y*.811
    horse.localToWorld(leadA.copy(halterPin))
    lead.bend(leadA,leadB,.626-.227*speed)
 }
 if(speed>.25&&time>p.lastHoof+.544&&dist(u,v)<37){
    clop(soundPlace(u,v),.177*clamp(1-dist(u,v)/37))
    if(v<.6&&v> -9)cue('floor2',.143,soundPlace(u,v),.845)
    p.lastHoof=time
 }
}

