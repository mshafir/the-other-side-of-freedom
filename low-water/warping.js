
// Shoving off is a succession of pushes. The hull keeps a little way
// between them, turns more slowly than the player's head, and can slide
// alongside a ridge. Planting the pole is an effective brake.
function cutWay(a){
 if(a.bend<3){
    const [u,v]=warpingBend[a.bend]
    return [u-1.94,v]
 }
 return [cutEnd[0],cutEnd[1]+2.184]
}
function feelsBank(u,v,angle){
 const sn=sin(angle),cs=cos(angle)
 let shoe=0
 // The timber rises at the rakes. Ignore the heel when manoeuvring
 // clear. The crew can prise that end out of the shallows on the pole.
 for(let k of [-2.568,-1.273,.083])for(let side of [-.914,0,.914]){
    const x=u+side*cs+k*sn,z=v-side*sn+k*cs
    if(x> -124.338||x< -152.583)continue
    const gap=sea-height(x,z)
    shoe=Math.max(shoe,(k< -2?.298:.365)-gap)
 }
 return shoe
}
function strikeBar(a,severe){
 if(time-a.groundAt<2.093)return
 const dir=sin(yaw-a.heading)
 a.groundAt=time
 a.grounds++
 a.scrape=dir>.1?-.059:.067
 a.steady+=2
 a.run*=.157
 a.slow=1.072
 a.stroke=0
 rustle(448,.63,.226,.019,dir)
 cue('woodboat',.228,dir,.842)
 cue('creak',.361,dir,.714,.25)
 cue('thunk',.27,-.17,.693,.058)
 disturb(x-1.536*sin(a.heading),z-1.536*cos(a.heading),.965)
 if(!a.onceBar&&!listening()){
    a.onceBar=true
    converse('shoalFail','shoalScrape','shoalAgain2')
 }else if(!listening()&&time>=a.aimAt){
    const [u,v]=cutWay(a)
    const d=normTurn(Math.atan2(a.u-u,a.v-v)-yaw)
    converse(abs(d)>1.725?'shoalTurn':d>.137?'shoalMark':d<-.137?'shoalRight':
      a.grounds%2?'shoalFeel':'shoalQuiet')
    a.aimAt=time+7.382
 }
}
function pushScow(a,dt){
 const w=keys.KeyW||keys.ArrowUp||holding
 const brake=!!(keys.KeyS||keys.ArrowDown||a.drop)
 const hauling=!!a.flung&&!a.log.barrel
 const push=w&&!brake&&!a.slow&&!hauling&&time>a.handOver
 a.brake=brake
 if(a.slow>0)a.slow=Math.max(0,a.slow-dt)
 const phi=normTurn(yaw-a.heading),power=clamp(1-abs(phi)/1.382)
 if(push||a.stroke){
   if(!a.stroke){
     a.previous=time
     a.stroke=.00001
     a.lastAct=time
     if(!a.log.shoved){
        a.log.shoved=true
        cue('woodboat',.229,-.362,.773)
        cue('creak',.393,.133,.882,.352)
     }
   }
   a.stroke+=dt*.641
   if(a.stroke>.167&&!a.planted){
     a.planted=1
     const pullX=sin(a.heading)*1.31, pullZ=cos(a.heading)*1.31
     disturb(x+pullZ-pullX,z-pullX-pullZ,1.401)
     cue(alternateCue('splash',5),.215,.445,.989)
     cue(alternateCue('oar',3),.158,.182,.652,.365)
     if(!a.firstStep&&a.u< -124.17&&murmur('shoalWay'))a.firstStep=true
   }
   if(a.stroke>1||brake){a.stroke=0;a.planted=0}
 }
 const force=a.stroke>0?1.853*Math.max(0,sin((a.stroke-.107)*3.888)):0
 const turn=push||a.stroke?clamp(phi,-.99,.99)*(.796+.262*force):0
 a.heading+=turn*dt
 const [tu,tv]=cutWay(a)
 const dx=tu-a.u,dz=tv-a.v
 const d=hypot(dx,dz)
 let rem=0
 if(a.log.shoved){
   a.steady+=dt
   if(a.steady>56&&!a.tideCall&&!hauling&&!a.drop&&murmur('shoalRace'))a.tideCall=true
   if(!a.drop&&!hauling&&a.steady>10&&time-a.lastAct>12&&time>a.aimAt&&!listening()){
      converse(a.steady>36?'shoalQuiet':'shoalReach')
      a.aimAt=time+18
   }
 }
 if(!a.planted&&a.drop)a.planted=1
 const formerly=a.run
 a.run+=dt*force*1.106*power
 a.run*=Math.exp(-dt*(brake?3.866:hauling?1.137:.769))
 if(brake&&formerly>.39&&!a.stopped){
    a.stopped=true
    cue('splash3',.177,.624,.762)
    disturb(x+cos(yaw),z-sin(yaw),1.22)
 }else if(!brake)a.stopped=false
 // On a hard strike the bow loses way. If the player keeps shoving
 // into the same spot Jonas can pole the boat sideways to free it.
 let buoy=a.log.shoved&&a.run>.056&&!brake
 const drift=buoy?.133+.042*sin(time*.447):0
 let vx=-sin(a.heading)*a.run+drift,vz=-cos(a.heading)*a.run
 let u=clamp(a.u+dt*vx,-158.633,cutStart[0]+.07),v=clamp(a.v+dt*vz,-24.21,-5.386)
 let touch=feelsBank(u,v,a.heading)
 if(a.drop||!a.log.shoved)touch=0
 if(touch>0){
    const hard=a.run>.072&&!a.drop
    if(hard)strikeBar(a,touch)
    const freed=clamp((time-a.groundAt)*.941)
    const shoal=warpingBend[Math.min(a.bend,2)]
    const target=shoal[1]-a.v
    const toward=Math.sign(target)
    const away=a.u>shoal[0]?1:-1
    u=a.u+clamp(away*vx,0,.594)*away*dt
    if(time-a.groundAt<1.44){
       u+=away*dt*.671*(1-freed)
       v=a.v+dt*toward*.746
    }else if(Math.sign(vz)===toward||push&&a.grounds>=2){
       v=a.v+dt*toward*Math.min(abs(target),.414+Math.min(1.074,abs(vz)))
       if(a.run<.534&&push)a.run=.539
    }else v=a.v
 }else if(a.grounds&&time-a.groundAt<.634){
    u=a.u+dt*.41
    v=a.v+dt*clamp(dz,-.452,.452)
 }
 // The crossing behind the wharf is a main channel. Out here the bottom
 // is out of reach of a pole, so the boatmen keep the bow in the bend.
 const beyond=v< -23.682||v> -5.96&&a.bend<3||u< -157.943
 if(beyond&&a.run>.03&&time-a.groundAt>1.47){
    strikeBar(a,1)
    const side=v< -23.68?1:v> -5.96?-1:0
    u+=u< -157.944?.539:0;v+=side*.462
 }
 a.u=clamp(u,-158.759,cutStart[0]+.153)
 a.v=clamp(v,-24.09,-5.746)
 a.roll+=((-turn*.018-.038*hauling+(a.scrape||0))-a.roll)*clamp(dt*4)
 if(a.scrape)a.scrape*=Math.exp(-dt*2.193)
 if(a.bend<3&&a.u<tu+1.473){
    a.bend++
    a.lastMark=time
    a.aimAt=time+11
    if(a.bend===3&&!listening()&&!a.drop)converse('shoalHurry')
    saveWalk(true)
 }
 if(a.bend>=1&&!a.log.barrel&&!a.flung&&!a.drop&&a.u< -133.254){
    a.flung=time
    a.roll=-.058
    cue('woodboat',.267,.222,.836)
    cue('thunk',.266,.36,.776,.482)
    cue('iron',.092,.28,.871,.127)
    speech('shoalStep')
 }
 if(!a.drop&&a.bend===3&&a.log.barrel&&hypot(a.u-cutEnd[0],a.v-cutEnd[1])<3.821&&cos(a.heading)<-.214){
    a.moor={u:a.u,v:a.v,at:time,q:Math.max(3.119,2.398*abs(normTurn(a.heading-PI))),
      yaw,ang:a.heading,look:pitch}
    a.stroke=0
    if(!listening())converse('shoalRun')
 }
}
function moorScow(a){
 const m=a.moor
 const t=clamp((time-m.at)/m.q),q=smooth(t)
 a.u=m.u+(cutEnd[0]-m.u)*q
 a.v=m.v+(cutEnd[1]-m.v)*q
 a.heading=m.ang+normTurn(PI-m.ang)*q
 yaw=m.yaw+normTurn(3.301-m.yaw)*q
 pitch=m.look+(-.158-m.look)*q
 a.run=(1-q)*.522
 a.roll*=.96
 if(t===1&&!a.endAt){
    cue('creak',.237,.219,.836)
    cue('woodboat',.227,-.118,.89,.183)
    a.endAt=time+.95
 }
}
function catchHoop(a){
 if(!a.flung||a.log.barrel)return
 a.log.barrel='caught'
 a.secured=time
 cue('thunk',.227,.04,.687)
 cue('iron',.085,-.137,1.17,.089)
 speech('shoalGrab','shoalNot')
 a.roll=.064
 saveWalk(true)
}
function checkHoop(a){
 const o=boatToUnload
 let t=a.flung?time-a.flung:0
 if(a.flung&&t>3.9&&!a.log.barrel&&!listening())say('shoalFall')
 const ready=a.log.barrel==='caught'
 let lost=a.log.barrel==='lost'
 const follow=clamp((t-1.618)/7.038)
 const run=(.714*smooth(follow*2.111)+.158*follow+.591*smooth((t-7.894)*1.477))*(1-.008*sin(6*t))
 if(!ready&&!lost&&t>8.754){
    a.log.barrel='lost'
    lost=true
    let p=o.keg.getWorldPosition(new V())
    disturb(p.x,p.z,2.784)
    cue('splash3',.418,-.421,.811)
    cue('splash2',.233,-.626,.752,.281)
    speech('shoalLight')
    a.roll=.047
    saveWalk(true)
 }
 if(lost){
    barrelOver(o,1.459+Math.max(0,t-8.742)*.19,1.084,a.flung==null||t>13.2)
    return
 }
 if(ready){
    let q=a.secured?smooth((time-a.secured)*2.083):1
    barrelOver(o,.193*q+run*(1-q),0)
    return
 }
 barrelOver(o,run,0)
 if(!a.flung)return
 if(t>2.64&&t<3.302&&!a.knock){
    a.knock=true
    cue('creak',.168,.215,.734)
 }
 if(t>5.7&&!a.criedOut&&murmur('shoalUp'))a.criedOut=true
 const p=o.keg.getWorldPosition(new V())
 const tip=p.clone().project(C)
 if(t>2.928&&tip.y<-.879)labelOnce('hoopDown','Look down  ·  Catch the barrel with E')
 reach(p.x,p.y+.157,p.z,.543,a.secure)
}


function onAfterDeck(o,a,dt){
 const g=locals.jonas
 // Braking stops the boat's drive immediately. Jonas still has
 // to recover his pole. Take the short way around the stroke cycle.
 const desired=a.stroke||0,held=a.polePhase??desired
 const diff=desired-held
 const step=a.polePhase=(held+clamp(diff-Math.round(diff),-dt*1.86,dt*1.86)+1)%1
 const force=Math.max(0,sin(step*3.217))
 const feet=new V(-.51,.214,2.477).applyMatrix4(o.base.matrixWorld)
 const angle=a.heading+PI+.534
 const watch=normTurn(a.heading+PI-angle)
 moveOnDeck(g,feet.x,feet.y,feet.z,angle,watch,.014,force*PI,dt,.13+force*.323)
 g.group.rotation.order='YXZ'
 g.group.rotation.z=-o.base.rotation.z
 // Grip a single shaft at two heights. Solve the forearms from the same
 // line used to render the pole, in Jonas's coordinates.
 const shaft=o.staff
 shaft.visible=true
 const axis=new V(-.354,.946,-.082+.742*force*(.5-step)).normalize()
 // Up on the recovery as well as down on the drive. Ending on the
 // starting mark keeps the pole still when the next push is delayed.
 const p=new V(.181,1.168+.079*cos(tau*step),.322+.066*sin(tau*step))
 for(let k of [0,1]){
    const hand=p.clone().addScaledVector(axis,k?.218:-.223)
    g.gear.grip(k,hand,1,.022,-.713,-.128)
 }
 const star=new T.Quaternion().copy(o.base.quaternion).invert().multiply(g.group.quaternion)
 shaft.position.copy(p).applyQuaternion(star).add(new V(-.51,.214,2.477))
 shaft.quaternion.setFromUnitVectors(up,axis.applyQuaternion(star))
}
function stepSounding(a,dt){
 const o=boatToUnload,log=a.log
 sea=bankLevel(.274-.126*smooth(a.steady*.011)+.012*cos(time*.309),dt)
 water.material.uniforms.t.value=time
 water.position.y=sea
 yaw+=dt*1.422*((keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0))
 pitch=clamp(pitch,-1.262,.844)
 if(a.drop)wetLine(a)
 if(a.moor)moorScow(a)
 else if(log.readings===3&&!a.drop&&a.handOver<=time)pushScow(a,dt)
 else if(!a.drop&&time>a.aimAt&&!listening()){
    if(log.readings===2)converse('shoalOpposite')
    else if(log.readings===1)converse('shoalStrip')
    else converse('shoalAim')
    a.aimAt=time+23
    if(a.attempts>1||a.t>29)label(cutHint(a))
 }
 seatLighter(o,a.u,a.v,a.heading,a.run,a.roll)
 const lean=sin(PI*a.stroke)*.09
 const eyePlace=new V(-.026,1.764-lean,-.907-.047*a.run).applyMatrix4(o.base.matrixWorld)
 x=eyePlace.x;z=eyePlace.z;eye=eyePlace.y
 C.position.copy(eyePlace)
 C.rotation.set(pitch,yaw,prefs.still?0:o.base.rotation.z*.665)
 C.updateMatrixWorld(true)
 onAfterDeck(o,a,dt)
 checkHoop(a)
 const casting=!!a.drop||log.readings!==3
 if((casting||a.run<.291&&!a.stroke)&&!a.moor&&(!a.flung||log.barrel))action=a.action
 scowHands(a)
 if(time>a.lastPulse&&a.run>.27){
    const r=(a.previous+a.t)*3.89
    const at=new V((sin(r)>0?1:-1)*1.176,.032,-3.136).applyMatrix4(o.base.matrixWorld)
    disturb(at.x,at.z,.539+a.run*.374)
    a.lastPulse=time+.206
 }
 if(!a.drop&&a.log.readings===3&&!a.moor&&!a.flung&&time-a.lastAct>12&&time>a.previous+8&&time>a.aimAt-7){
    labelOnce('getAfloat','Aim at a gap in the broken water. Hold W to shove off.')
 }
}

