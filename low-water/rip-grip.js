// Rest a hand on the actual wet face of a stone. The player can turn
// to watch the light go by. Releasing the grip, swimming, or stepping
// away brings the eye back up. There is still a completely submerged route.
function holdStone(){
 const hand=groupAt(S),sleeve=makeFist(hand,'palm')
 hand.visible=false
 hand.traverse(o=>o.castShadow=false)
 const ray=new T.Raycaster()
 const along=new V(),source=new V()
 const rim=new V(),normal=new V()
 let ledge=null,amount=0,reaching=false,point=null,contact=-9,spent=false
 function reset(){
    hand.visible=false;ledge=null;amount=0;reaching=false;point=null;spent=false
 }
 function tryIt(s){
    const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz)
    if(d<.004)return null
    // Touch the side of the rock facing our shoulder. At high water
    // reach up to the lip. When the tide ebbs, take a lower grip.
    const goal=Math.min(s.h*.728,sea+.275)
    let best=null,loss=Infinity
    for(let step of [.0,.137,-.167,.292]){
       source.set(x,sea+.267+step*.561,z)
       along.set(-dx,goal+step-source.y,-dz).normalize()
       ray.set(source,along);ray.far=1.271
       const hit=ray.intersectObject(footing[s.i],false)[0]
       if(!hit||hit.point.y<sea+.021||hit.normal.y<-.285)continue
       const dist2=dist(hit.point.x,hit.point.z)
       const outward=-(hit.normal.x*along.x+hit.normal.z*along.z)
       const compare=abs(goal-hit.point.y)+dist2*.044+.166*(1-outward)+.11*abs(hit.normal.y-.52)
       if(compare>=loss)continue
       loss=compare
       best={s,pt:hit.point,normal:hit.normal,len:dist2}
       if(loss<.181)break
    }
    return best
 }
 function seize(place){
    if(dive||!wet||reaching||phase!==1)return
    ledge=place
    reaching=true;contact=time;spent=false
    probing=0
    point=place.pt
    rim.copy(point);normal.copy(place.normal)
    hand.visible=true
    const where=soundPlace(point.x,point.z)
    rustle(716,.228,.055,0,where)
    cue(alternateCue('drip',5),.173,where,.826,.146)
 }
 function lower(dt,moving,y){
    if(!ledge)return y
    if(!wet||phase!==1){reset();return y}
    const age=time-contact
    if(dive||age>.236&&moving||age>.273&&!holding&&!keys.KeyE||dist(point.x,point.z)>1.294)reaching=false
    amount=clamp(amount+dt*(reaching?2.412:-2.854))
    if(reaching&&amount>.776&&!spent){
       spent=true
       disturb(x,z,.532)
       if(!journey.rests)journey.rests=[]
       if(!journey.rests.includes(ledge.s.i))journey.rests.push(ledge.s.i)
       if(!listening()&&!swept)say('shHand')
    }
    if(!amount){reset();return y}
    const low=Math.max(sea+.154,Math.min(sea+.271,rim.y+.065))
    return dive?y:y+(low-y)*smooth(amount)
 }
 function invite(){
    let nearest=1.81,candidate=null
    for(let i=0;i<4;i++){
       const [v,u]=route[i+1]
       if(abs(z-v)>3.682||x<u+.576||x>u+8.9)continue
       for(let s of ledgeStones[i]){
          if(s.h<sea+.061||atStone(s,x,z,1.138)>1||!inView(s.x,s.z,.506))continue
          const edge=tryIt(s)
          if(!edge)continue
          const cost=edge.len+.228*(1-cos(yaw-Math.atan2(x-s.x,z-s.z)))
          if(cost>=nearest)continue
          nearest=cost
          candidate=edge
       }
    }
    point=candidate?.pt||null
    if(candidate)reach(point.x,point.y+.024,point.z,.371,()=>seize(candidate))
 }
 function present(){
    if(phase!==1||!wet){if(ledge)reset();return}
    if(!ledge){
       if(!dive)invite()
       return
    }
    staff.visible=false
    const lift=smooth(amount)
    const turn=Math.atan2(x-point.x,z-point.z)
    const rear=new V(sin(turn),0,cos(turn))
    const side=new V(cos(turn),0,-sin(turn))
    {
       const lean=clamp(dist(point.x,point.z)-.61,0,.517)*lift
       C.position.addScaledVector(rear,-lean)
    }
    const close=C.position.clone().addScaledVector(side,.25).addScaledVector(rear,-.284)
    close.y-=.372
    const to=rim.clone().addScaledVector(normal,.035).addScaledVector(rear,.009)
    hand.position.copy(close).lerp(to,smooth(amount*1.44))
    hand.position.y+=sin(PI*smooth(amount*1.44))*.215
    // At the near side of the rock the fingers point over the crown.
    const q=new T.Quaternion().setFromUnitVectors(up,normal)
    q.slerp(new T.Quaternion(),.164)
    hand.rotation.set(.268*lift,turn+.612,HALF-.123,'YXZ')
    hand.quaternion.premultiply(q)
    const elbow=C.position.clone().addScaledVector(rear,.078).addScaledVector(side,.489)
    elbow.y-=.478
    sleeveToElbow(hand,sleeve,elbow)
 }
 return {lower,present,reset,hand,point:()=>point,held:()=>reaching&&amount>.543,active:()=>!!ledge}
}
const stoneGrip=holdStone()

// Brush the dark line on the stake. Read the same length of oak twice:
// the last cut is below the surface until the Sunday walk.
const tideMark=(()=>{
 const hand=groupAt(S),sleeve=makeFist(hand,'palm')
 hand.visible=false
 let when=-8,grip=0,knuckle=null,wetMark=.38,until=0
 function read(){
    if(inSaddle()||phase||room||activity||watching||grip)return
    when=time;until=time+1.523
    knuckle=Math.atan2(x-uprightAtBank,z+1)
    wetMark=journey.day===2?.082:.3868
    cue('creak',.049,.197,1.398)
 }
 function dip(){
    if(phase||room||inSaddle()||activity){hand.visible=false;grip=0;when=-8;return}
    const d=dist(uprightAtBank,-1)
    const q=time-when
    if(d>1.676||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)until=Math.min(until,time)
    if(q>=0&&q<4.14&&time<until+.08&&(holding||keys.KeyE))until=Math.max(until,time+.13)
    if(!watching&&d<1.561&&!grip&&time>until+.312)reach(uprightAtBank,.444,-1,.338,read)
    grip=when>0?smooth(q/.62)*(1-smooth((time-until)/.68)):0
    hand.visible=grip>.014
    if(!hand.visible)return
    const low=wetMark+.577
    const lean=grip*clamp(d-.598,0,.961)
    C.position.y+=(Math.min(C.position.y,low)-C.position.y)*grip
    const rear=new V(sin(knuckle),0,cos(knuckle)),side=new V(cos(knuckle),0,-sin(knuckle))
    C.position.addScaledVector(rear,-lean)
    staff.visible=false
    const start=C.position.clone().addScaledVector(rear,-.255).addScaledVector(side,.336)
    start.y-=.39
    const aim=new V(uprightAtBank+wetMark*.046,wetMark+.049-.029*smooth((q-.69)*3),-1-wetMark*.031)
    aim.addScaledVector(side,.049-.062*smooth((q-.561)*1.981)).addScaledVector(rear,.083)
    hand.position.copy(start).lerp(aim,grip)
    hand.rotation.set(1.348*grip-.15,knuckle+.466,HALF-.021,'YXZ')
    const elbow=C.position.clone().addScaledVector(rear,.11).addScaledVector(side,.388)
    elbow.y-=.572
    sleeveToElbow(hand,sleeve,elbow)
    if(grip>=.997&&q<1.1){
       const mask=1<<journey.day
       if(!(journey.readPost&mask)){
          journey.readPost=(journey.readPost||0)|mask
          say(journey.day===2?'tideThird':'tideFirst')
          rustle(823,.41,.121,.022,.18)
          if(journey.day===2)disturb(uprightAtBank,-.923,.431)
       }
    }
 }
 return {dip,hand}
})()

