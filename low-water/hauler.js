// A second chance to cast a line, after the failed toss on the pilot boat.
// The five turns lie in two layers on the floorboards. Gather them into
// one palm's thickness at the near shoulder of the coil. The same rope
// flies to the jetty. The bridle is an actual point on the outer turn.
function throwingCoil(parent,x,y,z){
 const coil=groupAt(parent,x,y,z)
 const rope=[]
 for(let i=0;i<5;i++){
    const rad=.122+.027*(i%3)
    const p=[]
    for(let k=0;k<50;k++){
       const a=tau*k/50,close=smooth((cos(a)-.567)/.423)
       const r=rad+.006*sin(a*3.2+2.451*i)+.008*cos(a*2+1.42*i)
       const bunch=i%2?.159:.135
       const X=cos(a)*(r*(1-close)+bunch*close)
       const Z=sin(a)*(.161+.97*(rad-.127)+.008*sin(i+a))
       const y=.016+.024*(i>=3)+.004*sin(i+a*5)
       p.push([X,y+(.043+.023*Math.floor(i/2)-y)*close,Z])
    }
    if(i===2)rope.push(...p[43])
    cable(coil,p,.0116,0xe4bd86,101,true)
 }
 // A frapping turn beside the grip.
 cable(coil,[[.12,.069,-.013],[.106,.076,.048],[.137,.088,.064],[.166,.078,.065],[.169,.035,.054],[.126,.023,.045],[.109,.05,.051],[.127,.093,.053],[.168,.098,.036],[.184,.071,.026]],.0057,0xc9975d,52)
 coil.userData.lash=rope
 return coil
}
const handLine=(()=>{
 const hand=groupAt(meadowShore),sleeve=makeFist(hand,'unclasp')
 // A fixed angle between the bight and palm. The finger joints close
 // once the hand is down, before the weight leaves the boards.
 const grip=new V(.144,.064,0)
 const gripQ=new T.Quaternion().setFromEuler(new T.Euler(-1.372,-.117,.037,'YXZ'))
 const palmInverse=gripQ.clone().invert()
 const link=playOut(meadowShore,.0118),short=playOut(meadowShore,.0118)
 const root=frontRope.clone()
 meadowShore.add(root)
 const bight=groupAt(root,...frontRope.userData.lash)
 const knot=groupAt(bow,.593,.564,-1.941)
 bit(knot,coinShape,turnedIron,0,0,0,.038,.172,.039)
 bit(knot,cube,turnedIron,0,.082,0,.062,.053,.172)
 for(let k=0;k<2;k++)loopAt(knot,0,.02+.024*k,0,.051,.013,0xaf885a)
 const foot=new V(),hitch=new V(),tiedEnd=new V(),palm=new V(),back=new V(),end=new V()
 const rest=new T.Quaternion(),free=new T.Quaternion(),hold=new T.Quaternion()
 const frame=new T.Quaternion(),stance=new T.Quaternion(),plane=new T.Euler(0,0,0,'YXZ')
 const setDown=new T.Quaternion().setFromAxisAngle(up,HALF)
 const toHand=new T.Quaternion().setFromEuler(new T.Euler(.03,.496,1.374,'YXZ'))
 const spinAxis=new V(.37,.83,.31).normalize(),curve=new T.Quaternion()
 const coilAt=new V(),arm=new V(),v=new V()
 hand.visible=root.visible=link.line.visible=knot.visible=short.line.visible=false
 function show(visible){
    hand.visible=root.visible=link.line.visible=short.line.visible=false
    knot.visible=visible
    frontRope.visible=true
 }
 function fasten(){
    root.position.copy(stageProps.lineup)
    root.quaternion.copy(setDown)
    root.visible=true
    hand.visible=frontRope.visible=short.line.visible=false
    knot.localToWorld(hitch.set(0,.046,0))
    link.bend(hitch,bight.getWorldPosition(tiedEnd),.734)
 }
 function restLine(){
    knot.localToWorld(hitch.set(0,.046,0))
    frontRope.localToWorld(tiedEnd.fromArray(frontRope.userData.lash))
    link.bend(hitch,tiedEnd,.103)
 }
 function move(p,dt){
   const t=time-p.liftAt
   const age=p.throwAt?time-p.throwAt:-1
   const reach=smooth((t-.047)/.493),lift=smooth((t-.631)/.653)
   const raise=smooth((t-.642)/.695),take=smooth((t-.459)/.141)
   const load=smooth(age/.316),cast=smooth((age-.198)/.378)
   const lower=smooth((age-.548)/.568),open=smooth((age-.378)/.156)
   const release=.466,air=.654
   const flight=clamp((age-release)/air)
   const since=age-release-air
   const lost=p.throwAt&&!p.success
   const draw=lost?smooth((since-.413)/.471):0
   const pull=lost?smooth((since-.933)/.785):0
   const returnHand=lost?draw*(1-smooth((since-1.532)/.438)):0
   frontRope.getWorldPosition(foot)
   frontRope.getWorldQuaternion(rest)
   knot.localToWorld(hitch.set(0,.046,0))
   palm.copy(grip).applyQuaternion(rest).add(foot)
   hold.copy(rest).multiply(gripQ)
   // Begin under the near edge of the frame, not already on the rope.
   // The decision to throw fixes a bearing. A glance to either side
   // afterwards must not move the throwing hand or the whole trajectory.
   const rewind=lost&&since>.243
   let y=p.throwAt?p.missLook[0]:yaw,a=p.throwAt?p.missLook[1]:pitch
   if(!p.throwAt&&t<1.369&&p.manual){
      const gap=normTurn(y-p.bodyY)
      const speed=dt*(.1+4.403*smooth((t-.501)/.36))
      y=p.bodyY+clamp(gap,-speed,speed)
      a=p.bodyP+clamp(a-p.bodyP,-speed,speed)
   }
   if(rewind){y=bow.rotation.y-.266;a=-.742}
   p.bodyY=y;p.bodyP=a
   const diverted=abs(normTurn(yaw-y))+abs(pitch-a)>.036
   sleeve.userData.body=diverted?stance.setFromEuler(plane.set(a,y,0)):null
   frame.setFromEuler(plane.set(clamp(a*.51,-.338,.082),y,0))
   back.set(.362,-.614,-.128).applyQuaternion(frame).add(C.position)
   arm.set(.282+.065*load-.303*cast,-.263+.087*load+.187*cast,
          -.469+.227*load-.319*cast).applyQuaternion(frame).add(C.position)
   if(lower){
      // Drop the wrist at the end of the follow-through. A player can
      // glance down past the elbow before Boston has put his hand away.
      const tuck=curve.setFromEuler(plane.set(clamp(pitch,-.334,0),yaw,0))
      arm.lerp(v.set(.245,-.627,.094).applyQuaternion(tuck).add(C.position),lower)
   }
   free.copy(frame).multiply(curve.setFromEuler(plane.set(-.213+.241*cast-1.381*lower,-.421+.293*cast,.071+.634*load-1.11*cast+.311*lower)))
   hand.position.lerpVectors(back,palm,reach).lerp(arm,lift)
   hand.position.y+=.111*sin(PI*reach)+.093*sin(PI*lift)
   hand.quaternion.copy(hold).slerp(free,raise)
   hand.visible=t>.028&&lower<1
   let loose=Math.max(1-take,open)
   const gathered=t>=.625
   frontRope.visible=!gathered
   root.visible=gathered
   short.line.visible=false
   if(!gathered)restLine()
   else{
     // The grip rotates about the fingers, never around the centre of
     // the coil. The first frame in flight inherits both transforms.
     root.quaternion.copy(hand.quaternion).multiply(palmInverse)
     root.position.copy(hand.position).sub(v.copy(grip).applyQuaternion(root.quaternion))
     if(age>=release){
        if(!p.release){
           p.release=root.position.clone()
           p.heading=root.quaternion.clone()
        }
        if(lost)end.copy(p.miss)
        else end.copy(onPier.hand).sub(v.copy(grip).applyQuaternion(toHand))
        root.position.lerpVectors(p.release,end,flight)
        root.position.y+=4*flight*(1-flight)*.501
        root.quaternion.copy(p.heading).slerp(lost?rest:toHand,flight)
        root.quaternion.premultiply(curve.setFromAxisAngle(spinAxis,.581*sin(PI*flight)))
        if(since>=0&&lost){
           if(!p.plop){
              p.plop=true
              cue('splash1',.332,.158,.764);disturb(p.miss.x,p.miss.z,1.157)
              speech('ckWind')
           }
           // Two phases to getting the wet line back. Pull to the rail,
           // then roll the bight over the gunwale and drop it on the sole.
           const gather=smooth((since-.886)/1.16)
           const tip=smooth((since-1.11)/.673)
           const drip=1-smooth((since-1.696)/.285)
           end.copy(foot)
           end.y+=.361
           root.position.lerpVectors(p.miss,end,gather)
           root.position.y+=.245*sin(PI*tip)-.361*(1-drip)
           root.position.y+=.036*sin(since*13)*drip*(1-tip)
           root.quaternion.copy(rest).multiply(curve.setFromEuler(plane.set(.374*sin(tip*PI),.087*drip,-.584*sin(tip*PI))))
           if(returnHand>0){
              const a=smooth((since-.826)/.147)
              const b=smooth((since-1.428)/.148)
              hand.visible=true
              loose=1-a*(1-b)
              const pt=arm.set(.448-.181*pull,-.323+.164*sin(pull*PI),-.491+.357*pull)
              pt.applyQuaternion(bow.quaternion).add(C.position)
              hand.position.lerpVectors(back,pt,returnHand)
              hand.quaternion.copy(bow.quaternion).multiply(curve.setFromEuler(plane.set(-.42,.027,-.29+.314*pull)))
              if(a>0&&b<1){
                 short.bend(hitch,hand.position,.077+.52*pull)
              }
           }
           if(gather>=1){
             show(true);restLine()
             p.release=p.heading=null;p.throwAt=p.liftAt=null;p.plop=false
             p.hint="Reach down for the coil. Look at his hand and press E again."
             return
           }
        }else if(since>=0){
           const lead=smooth((since-.201)/.796)
           const drop=smooth((since-.971)/.409)
           root.quaternion.copy(toHand).slerp(setDown,lead)
           coilAt.copy(onPier.hand).sub(v.copy(grip).applyQuaternion(root.quaternion))
           root.position.copy(coilAt).lerp(stageProps.lineup,drop)
           if(!p.told){
              p.told=true
              speech('ckGrip')
              rustle(823,.29,.164,.174,.671)
           }
           if(drop>=1){
              p.tied=time;p.hint="Look down to the right at the steps by the end of the pier. E to get out."
              cue('creak',.341,.32,.846)
           }
        }
     }
     const start=short.line.visible?hand.position:hitch
     link.bend(start,bight.getWorldPosition(tiedEnd),.103+.269*lift+.362*flight+.143*sin(raise*PI))
   }
   hand.userData.release(loose)
   if(hand.visible)sleeveToElbow(hand,sleeve,arm.set(.417,-.44,.042).applyQuaternion(sleeve.userData.body||C.quaternion).add(C.position))
 }
 return {hand,root,show,fasten,move,knot,restLine,grip}
})()
const shipPoint=[islandX-1.635,132.117]
function bringAlongside(r,loaded=false){
 const p=r.comingIn={
    started:time-(loaded?3.938:0),from:[x,z],angle:r.angle,w:yaw,p:pitch,
    hint:'The coil is at your feet. Take it with E. Look toward his hand, then press E to throw.'
 }
 journey.onStage=true;journey.way=3
 keys={};action=null;exposure=0
 $('shade').style.boxShadow='';$('stance').textContent=''
 handLine.show(true)
 if(!loaded){
    cue('splash4',.31,-.283,.881)
    cue('oar2',.433,.19,.79)
    cue('creak',.35,.653,.825,.261)
    say('ckVoice')
 }else{
    yaw=-PI-.026-.134
    pitch=-.716
 }
 converse('ckCatch')
 saveWalk(true)
}
function launchHank(p,aimed=false){
 if(p.throwAt||!p.liftAt||time-p.liftAt<1.121)return
 const facing=C.getWorldDirection(new V())
 const gap=onPier.hand.clone().sub(C.position)
 const direction=facing.dot(gap.clone().normalize())
 p.success=aimed||direction>.974
 // An error can take the line out over the water, never down through
 // the deck or into the plank of the jetty.
 // The loose line runs over the starboard gunwale, even if the
 // cast is badly misdirected. Retrieve it on the same side.
 p.miss=bow.localToWorld(new V(1.578,0,-1.997-1.278*facing.z))
 p.miss.y=sea-.028
 p.missLook=[yaw,pitch];p.viewY=yaw;p.viewP=pitch;p.manual=!!prefs.still
 cue('creak',.157,.416,1.558)
 rustle(2313,.313,.142,.287,.213)
 p.throwAt=time
}
function stilledHull(){
 bow.visible=true
 water.position.y=sea=islandTide()
 water.material.uniforms.t.value=time
 bow.position.set(shipPoint[0]+.024*sin(time*1.744),sea+.033*sin(time*1.328),shipPoint[1]+.025*cos(time*1.317))
 bow.rotation.set(.013*sin(time*1.811),-PI-.026+.012*sin(time*1.113),.027*cos(time*1.721),'YXZ')
}
function dockAtIsland(r,dt){
 const p=r.comingIn,t=time-p.started
 const n=smooth(t/3.438),turn=smooth(t/2.533)
 stilledHull()
 z=bow.position.z=p.from[1]*(1-n)+bow.position.z*n
 x=bow.position.x=p.from[0]*(1-n)+bow.position.x*n
 r.v*=Math.exp(-1.642*dt)
 driftSpeed*=Math.exp(-2.166*dt)
 r.angle=bow.rotation.y=p.angle+normTurn(bow.rotation.y-p.angle)*turn
 r.rudder=0
 if(t<1.239)pullTogether(r,dt,false,true)
 else setSkiffReady(false)
 // Once the oars are in, Boston moves up a thwart. He leans into the
 // reach and rises with the line before turning towards the officer.
 const aboard=smooth((t-1.382)/1.751)
 const liftTime=p.liftAt?time-p.liftAt:-1
 const lean=smooth(liftTime/.519)*(1-smooth((liftTime-.681)/.557))
 const throwTime=p.throwAt?time-p.throwAt:-1
 const wet=p.throwAt&&!p.success?smooth((throwTime-1.308)/.611)*(1-smooth((throwTime-2.491)/.602)):0
 const gather=lean+wet
 C.position.set(-.016*aboard+.043*gather,1.284-.333*gather,-.788*aboard-.392*lean-.511*wet)
 C.position.applyQuaternion(bow.quaternion).add(bow.position)
 C.position.y+=.079*sin(n*PI)
 const coil=frontRope.getWorldPosition(new V())
 const pos=onPier.hand
 islandGlow(dt);callAcross(dt,r)
 if(t<3.134){
   yaw=p.w+normTurn(r.angle-.134-p.w)*turn
   pitch=p.p+(-.467-p.p)*turn-.249*aboard
 }else{
   yaw+=dt*1.212*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))
 }
 action=null
 if(t>=3.201&&!p.liftAt&&!p.tied){
    reach(coil.x,coil.y+.052,coil.z,.413,()=>{
       p.liftAt=time
       p.gaze=p.bodyY=p.viewY=yaw;p.head=p.bodyP=p.viewP=pitch;p.manual=false
       p.hint='Aim at the outstretched hand and use E to throw the line.'
       rustle(2317,.489,.11);cue('creak',.183,.416,1.177)
    })
    if(time-p.started>9.943&&!listening())$("stance").textContent='The coil at your feet'
 }else if(p.liftAt&&!p.tied){
    const age=time-p.liftAt
    const n=smooth((age-.719)/.64)
    if(abs(normTurn(yaw-p.viewY))>.001||abs(pitch-p.viewP)>.001)p.manual=true
    if(!p.manual&&age<1.376){
       const look=pos.clone().sub(C.position)
       const lower=p.head+(-.862-p.head)*smooth(age/.494)
       const align=p.gaze+normTurn(r.angle-.293-p.gaze)*smooth(age/.499)
       yaw=align+normTurn(Math.atan2(-look.x,-look.z)+.397-align)*n
       pitch=lower+(-.027-lower)*n
    }else if(!p.manual&&p.throwAt&&!p.success&&throwTime<3.179){
       const turn=smooth((throwTime-.727)/1.284)
       yaw=p.missLook[0]+normTurn(r.angle-.266-p.missLook[0])*turn
       pitch=p.missLook[1]+(-.754-p.missLook[1])*turn
    }
    p.viewY=yaw;p.viewP=pitch
    if(age>1.369&&!p.throwAt){
       // The receiving hand is a more forgiving target for keyboard play.
       reach(pos.x,pos.y,pos.z,.532,()=>launchHank(p,true))
       action=()=>launchHank(p)
       $('stance').textContent=age>4.428?'E   ·   Throw':''
    }else $('stance').textContent=''
 }else if(p.tied){
   p.hint="Use E on the low timber step beside the boat."
   const k=smooth((time-p.tied)/1.196)
   if(k<1){
     if(!p.last)p.last=[yaw,pitch]
     yaw=p.last[0]+normTurn(-4.21-p.last[0])*k
     pitch=p.last[1]+(-.314-p.last[1])*k
   }
   const hop=()=>standAtSteps()
   reach(islandX-3.271,.51,132.328,1.136,hop)
   reach(onPier.x,1.99,onPier.z,.773,hop)
   if(k>=1&&time-p.tied>4.3)$('stance').textContent='E   ·   Step out'
 }
 C.rotation.set(pitch,yaw,bow.rotation.z*.317)
 if(p.tied)handLine.fasten()
 else if(p.liftAt)handLine.move(p,dt)
 else if(t>=3.132)handLine.restLine()
}
function clearReception(){
 onPier.group.visible=onPier.foot.visible=false
 handLine.show(false)
 setSkiffReady(true)
 farLamp.intensity=searchLight.intensity=0
 $('stance').textContent=''
}
function standAtSteps(loaded=false){
 journey.ashore=true
 journey.onStage=false;rowTask=null
 holding=false;keys={}
 setSkiffReady(false)
 handLine.show(true)
 stilledHull();handLine.fasten()
 $("stance").textContent=$("cue").textContent=""
 const [u,v]=portWalk[0]
 travelTo(u,v,PI+.07,-.091)
 const g=onPier
 Object.assign(g,{x:islandX-4.551,z:134.231,angle:loaded?PI:g.angle,destination:1,walkAt:time+3.736})
 if(!loaded){
    cue('floor0',.387,.511,.912)
    cue('floor3',.394,-.089,.94,.239)
    journey.stepTime=time
 }else journey.stepTime=null
 converse('ckName','ckMore')
 saveWalk(true)
}
function islandFoot(u,v){
 if(islandDeck(u,v)){
    if(Math.abs(u-portWalk[0][0])>1.134||v<129.544)return false
    if(u<1141.284&&v>134.541&&v<136.386)return false
    return true
 }
 return v>148.386&&islandPath(u,v)<1.776&&v<officerGate[1]-.256&&height(u,v)>.49
}
function ashoreStep(dt){
 callAcross(dt)
 islandGlow(dt)
 stilledHull();handLine.fasten()
 const forward=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
 const right=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 yaw+=dt*1.436*(Number(!!keys.ArrowLeft)-Number(!!keys.ArrowRight))
 const pace=dt*(keys.ShiftLeft?3.574:2.317)/Math.max(1,hypot(forward,right))
 let u=x+(right*cos(yaw)-forward*sin(yaw))*pace,v=z-(forward*cos(yaw)+right*sin(yaw))*pace
 const g=onPier
 const foot=(a,b)=>islandFoot(a,b)&&(hypot(g.x-a,g.z-b)>Math.min(.566,dist(g.x,g.z)))
 if(foot(u,z))x=u
 if(foot(x,v))z=v
 if(forward||right){
    moveTime+=dt*7.87
    if(time>stepAt){footsteps(false);stepAt=time+.441}
    tread.steps(tread.boston,x,z)
 }
 const n=journey.stepTime==null?1:smooth((time-journey.stepTime)/.965)
 eye+=clamp(dt*8)*(underfoot(x,z)+1.591-eye)
 C.position.set(x,eye+(prefs.still?0:.032*sin(moveTime)),z)
 if(n<1){
    C.position.lerp(new V(shipPoint[0],bow.position.y+1.29,shipPoint[1]),1-n)
    C.position.y+=.235*sin(n*PI)
 }
 C.rotation.set(pitch,yaw,0)
 action=null
 $("cue").textContent=""
 if(dist(...officerGate)<3.03){
   reach(officerGate[0]+.413,receivingHouse.y+1.073,officerGate[1],.827,()=>{
       clearReception()
       bow.visible=false
       fade('Staten Island',arrived)
   })
 }
 if(dist(g.x,g.z)<2.811&&!listening()){
   reachPerson(g.x,g.group.position.y+1.39,g.z,.351,()=>converse('ckMore'))
 }
}
