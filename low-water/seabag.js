
// The empty bread locker. The ring, hinge, hand, and sack stay in the
// rolling hull's coordinates until Boston draws the cloth against him.
function breadLocker(hamper,cover,sack){
 const fist=groupAt(hamper)
 const cuff=makeFist(fist,'unclasp')
 const pull=cover.userData.pull,hook=new V(.042,-.009,0)
 const open=groupAt(hamper)
 open.userData.tuck={value:0}
 const sleeve=makeFist(open,'palm')
 // Glancing up at the sail doesn't move the box or the arm holding it.
 // Keep a bearing for the body until the cloth is clear of the rim.
 const pose=new T.Quaternion(),attitude=new T.Euler(0,0,0,'YXZ')
 const nearEye=p=>hamper.worldToLocal(p.applyQuaternion(pose).add(C.position))
 function eyes(o,y,p){
    if(o.prevYaw!=null&&(abs(normTurn(yaw-o.prevYaw))>.001||abs(pitch-o.prevPitch)>.001))o.manual=true
    if(!o.manual){yaw=y;pitch=p}
    else o.follow=false
    o.prevYaw=yaw;o.prevPitch=pitch
    o.bodyYaw=y;o.bodyPitch=p
 }
 function armView(a,t){
    const o=a.hinge||a.step===2&&a.bundle
    if(!o||!o.manual||o.bodyYaw==null){
       pose.copy(C.quaternion)
       sleeve.userData.body=cuff.userData.body=null
       return
    }
    // Let the shoulders follow at walking speed after the lift. Using
    // the live gaze for this part used to sweep the sack through wood.
    const dt=clamp(time-(o.lastPose??time),0,.109)
    o.lastPose=time
    if(!o.lid&&t>1.309){
       const step=dt*3.596*smooth((t-1.309)/.217)
       o.bodyYaw+=clamp(normTurn(yaw-o.bodyYaw),-step,step)
       o.bodyPitch+=clamp(pitch-o.bodyPitch,-step,step)
    }
    pose.setFromEuler(attitude.set(o.bodyPitch+.0031*sin(time*1.85),o.bodyYaw,C.rotation.z))
    sleeve.userData.body=cuff.userData.body=pose
 }
 const lint=groupAt(hamper)
 const specks=[],folds=[]
 const nib=bit(hamper,knobShape,0x453128,-.14,.092,.086,.0037,.0027,.007)
 nib.rotation.y=1.57
 for(let i=0;i<97;i++){
   const x=sin(23.1216*i)*.32,z=.231*cos(i*13.6)
   const r=.0014+.0013*cos(i)
   const o=bit(lint,rock,i%7?0xdfd2ac:0x935a22,x,.091,z,r*.763,r*.573,r)
   o.castShadow=false;o.receiveShadow=false
   specks.push({o,x,z,r})
 }
 const closeShadow=softSpot(hamper,0,0,1.328,.916,.0889,.91)
 const scroll=softSpot(hamper,0,.003,.753,.571,.098,.94)
 const canvasFolds=groupAt(hamper,0,.163,.007)
 for(let layer of sack.children){
    const c=layer.clone()
    c.geometry=layer.geometry.clone()
    c.frustumCulled=false
    const pos=c.geometry.attributes.position
    folds.push({c,pos,old:pos.array.slice(),angle:c.rotation.y})
    canvasFolds.add(c)
 }
 const foldMat=sack.children[0].material
 foldMat.roughness=.917
 // Chafing has marked the underside of the lid.
 for(let i of [-1,1]){
    for(let h of [.08,.42]){
       const head=nail(cover,.29*i,-.032,h,.009,0x53412c)
       head.scale.y=.005
    }
 }
 let pivot=0
 function idle(){
    fist.visible=open.visible=canvasFolds.visible=lint.visible=false
    cover.rotation.x=0
    closeShadow.material.opacity=.988
    scroll.material.opacity=.936
 }
 idle()
 // The second reach can be requested from any point that sees the
 // open chest, including several steps away after loading a save. Find
 // a place to kneel beside it. Take the long way round the upright lid.
 function besideBox(a,lid){
   const from=new V(a.u,a.eye,a.v)
   const side=a.v<2.921||a.u<.258&&a.v<3.18
   const to=side?(lid?new V(.136,.942,2.991):new V(.355,.943,3.064)):new V(.661,.946,3.283)
   const u=.803,v=2.576
   const start=Math.atan2(from.x-u,from.z-v),end=Math.atan2(to.x-u,to.z-v)
   const delta=from.z<v&&start>0?end-start+tau:normTurn(end-start)
   const lost=hypot(from.x-u,from.z-v),gain=hypot(to.x-u,to.z-v)
   const arc=abs(delta)>.663
   const d=to.distanceTo(from)
   const length=arc?Math.max(d,hypot(.5*(lost+gain)*delta,lost-gain,to.y-from.y)):d
   const duration=lid?Math.max(.526,.151+length*.536):Math.max(.595*length,.343*smooth(d/.331))
   const enter=side?(lid?-1.071:-.739):-.161
   return {from,to,at:time,duration,side,u,v,start,delta,lost,gain,arc,lid,
     x:yaw,y:pitch,enter:yaw+normTurn(enter-yaw),look:side?-.798:-.841}
 }
 function openBox(a){
   a.hinge=besideBox(a,true)
   crouch=true
 }
 function gather(a){
   const o=a.bundle=besideBox(a,false)
   o.stay=o.duration+1.361
   o.rise=o.duration+1.594
   o.follow=!prefs.still&&pitch<-.346&&a.v>1.98
   crouch=true
 }
 function face(a){
    const o=a.hinge||a.step===2&&a.bundle
    if(!o||o.clear)return false
    const age=time-o.at,k=o.duration>.001?smooth(age/o.duration):1
    const t=age-o.duration,from=o.from,{to,side}=o
    if(o.arc){
       const angle=o.start+o.delta*k
       const rad=o.lost+(o.gain-o.lost)*k
       a.u=o.u+sin(angle)*rad
       a.v=o.v+cos(angle)*rad
    }else{
       a.u=from.x+(to.x-from.x)*k
       a.v=from.z+(to.z-from.z)*k
    }
    a.eye=from.y+(to.y-from.y)*k
    const focus=o.lid?k:smooth(age/(.469+o.duration))
    const y=o.x+(o.enter-o.x)*focus,p=o.y+(o.look-o.y)*focus
    if(o.lid){
       eyes(o,y,p+(1-smooth((t-.102)/.746))*.118*k)
       if(t>=.905){a.hinge=null;return false}
    }else{
       // Bring the cloth over the rim before standing up. The camera
       // leans beyond the toes. The feet never enter the chest.
       const lean=smooth(t/.536)*smooth((1.293-t)/.557)
       a.eye+=(1.562-to.y)*smooth((t-.926)/.668)-(side?.088:.093)*lean
       eyes(o,y,p-.177*lean)
       if(age>=o.stay){
          o.clear=true
          if(o.follow)a.liftEyes={pitch,yaw,px:pitch,py:yaw,since:time}
          crouch=false
          return false
       }
    }
    return true
 }
 function lean(a,target){
    if(!a.bundle||a.step!==2)return target
    const {side,at,duration}=a.bundle
    const t=time-at-duration
    const k=smooth(t/.536)*smooth((1.293-t)/.557)
    target.x+=k*(side?.097:.043)
    target.z-=k*(side?.048:.132)
    return target
 }
 function rise(a){
    const o=a.bundle
    if(!o?.clear||a.step!==2||crouch||time-o.at>o.rise)return false
    a.eye=o.to.y+(1.562-o.to.y)*smooth((time-o.at-o.duration-.926)/.668)
    return true
 }
 function pickUp(k,side){
    // Keeping the near edge taut pulls the far edge toward the palm.
    // Compress the six return folds before lifting them over the rim.
    if(abs(k-pivot)<.003&&k)return
    pivot=k
    for(const {c,pos,old,angle}of folds){
       const b=cos(angle),d=sin(angle)
       for(let j=0;j<pos.count;j++){
          const x=old[3*j],y=old[3*j+1],z=old[3*j+2]
          const u=b*x+d*z,v=b*z-d*x
          const q=smooth((.288-v)*1.997)
          const drape=.22*q+.011*sin(19*u-4*v)
          const toward=hypot(u-(side?.021:.136),v-.127)
          const pinch=smooth(1-toward/.225)
          const across=u*(1-k*.29)+.023*sin(k*3.1)*sin(v*8+.51)+k*((side?.061:.132)-u)*pinch*.52
          const down=y*(1-.58*k)-k*(drape+.013*cos(u*37+v*8))+k*pinch*.056
          const run=v+(q*.187-.023)*k
          pos.setXYZ(j,b*across-d*run,down,d*across+b*run)
       }
       pos.needsUpdate=true
       c.geometry.computeVertexNormals()
    }
 }
 const end=new V(),shoulder=new V(),approach=new V(),carry=new V(),axisLid=new V(1,0,0)
 const palmTurn=new T.Quaternion().setFromEuler(new T.Euler(-.771,-.294,HALF-.119,'YXZ'))
 function tick(a){
    const n=a.step
    const lift=a.hinge?time-a.hinge.at-a.hinge.duration:50
    const letGo=smooth((lift-.303)/.51)
    const curl=smooth((lift+.047)/.244)*(1-smooth((lift-.396)/.412))
    pull.rotation.x=-.27-.68*curl
    pull.position.set(0,-.091-.043*cos(pull.rotation.x),.646-.043*sin(pull.rotation.x))
    const opening=a.hinge?smooth((lift-.102)/.746):n?1:0
    const t=a.bundle?time-a.bundle.at-a.bundle.duration:40
    const cloth=n===2?1:n===3&&a.bundle?1-smooth(a.stay/.567):0
    const raise=smooth((t-.931)/.431)
    const clear=smooth((t-.558)/.429)
    const moved=n>=2
    const reach=clamp((lift+.431)/.492)
    fist.visible=!!(a.hinge&&lift>-.406&&lift<.846)
    open.visible=!!cloth
    canvasFolds.visible=!!(cloth&&t>.56)
    sack.visible=n<2||n===2&&t<=.56
    closeShadow.material.opacity=.97-.47*opening
    scroll.material.opacity=.89*(moved?1-clear:1)
    cover.rotation.x=-1.855*opening-(a.hinge?.084:0)*sin(PI*opening)
    if(a.hinge&&lift>=.08&&!a.hinge.sound){
       cue('latch',.16,.277,.812)
       cue('creak',.124,.291,1.233,.114)
       impact(197,.016,.043)
       for(let d of [0,.183,.331])rustle(1043,.222,.093,d)
       a.hinge.sound=true
    }
    if(fist.visible||open.visible){
       armView(a,t)
       nearEye(shoulder.set(.379,-.368,-.148))
       nearEye(approach.set(.363,-.449,-.304))
       if(fist.visible){
          const cap=smooth((Math.min(lift,.388)-.102)/.746)
          const lid=-1.855*cap-.084*sin(PI*cap)
          const tip=end.copy(hook).applyQuaternion(pull.quaternion).add(pull.position)
          tip.applyAxisAngle(axisLid,lid).add(cover.position)
          const grab=smooth(reach)*(1-letGo)
          fist.position.copy(approach).lerp(tip,grab)
          fist.position.x+=.076*sin(PI*grab)
          fist.position.z+=.094*sin(PI*letGo)
          fist.position.y+=.044*sin(PI*grab)
          fist.userData.release(.928*(1-smooth((grab-.58)/.409)))
          fist.rotation.set(lid+pull.rotation.x,-.148-.51*(a.hinge.side?1:0),-.211,'XZY')
          sleeveToElbow(fist,cuff,shoulder)
          fist.visible=grab>.115
       }else{
          const side=a.bundle?.side
          const tip=new V(side?.021:.136,.377,.127)
          const draw=smooth(t/.561)
          const wrist=nearEye(carry.set(.203,-.24+.117*smooth((1.472-t)/.434)-.28*(1-cloth),-.463))
          open.position.copy(approach).lerp(tip,draw)
          open.position.y+=.17*sin(PI*draw)+.402*clear
          open.position.x+=.057*sin(PI*draw)
          open.position.lerp(wrist,raise)
          open.position.y+=.209*sin(PI*raise)
          open.visible=draw>.036
          if(a.bundle&&t>.48&&!a.bundle.rustled){
             for(let d of [0,.166,.281])rustle(824,.34,.118,d,.194)
             a.bundle.rustled=true
          }
          open.userData.tuck.value=clear*.844
          open.quaternion.copy(palmTurn)
          if(side)open.rotateOnWorldAxis(up,-.683)
          const toward=hamper.getWorldQuaternion(new T.Quaternion()).invert().multiply(pose)
          toward.multiply(new T.Quaternion().setFromEuler(new T.Euler(-.117,.249,HALF+.124,'YXZ')))
          open.quaternion.slerp(toward,raise)
          sleeveToElbow(open,sleeve,shoulder)
          if(canvasFolds.visible){
             pickUp(smooth((t-.56)/.482),side)
             const p=canvasFolds
             toward.multiply(new T.Quaternion().setFromAxisAngle(frontG,-HALF-.34))
             p.quaternion.identity().slerp(toward,raise)
             end.copy(tip).sub(sack.position)
             end.lerp(carry.set(side?.091:.126,.081,.106),smooth((t-.723)/.389)).applyQuaternion(p.quaternion)
             p.position.copy(open.position).sub(end)
             p.position.y-=.032*clear
          }
       }
    }
    lint.visible=n===2&&t>.523&&t<1.786
    if(lint.visible){
       for(let [i,{o,x,z,r}] of specks.entries()){
          const q=clamp((t-.517-i*.0029)*1.291)
          o.position.set(x+.046*sin(i+q*7),.093+q*(1-q)*(.467+.625*r*333),z+.038*cos(i*13.16))
          o.visible=q>0&&q<1
       }
    }
 }
 return {tick,face,idle,openBox,gather,lean,rise,...(SIMULATION?{fist,open,canvasFolds}:{})}
}


// The man across the meal board and the shipmate still on the captured
// pilot boat are distinct voices and bodies. Turning back to the latter
// is optional. He will remember the last empty bread box.
function closeAlongside(man,gear,aboard,sail,cox,arm,helmsman,pilot,helm,hamper){
 const onWatch=workTheHelm(helm,gear,man,aboard,pilot,hamper)
 let offered=0,lift=0,hailTime=0,point=0,empty=0
 const cupPalm={guide:new V(.423,-1,-.583),direction:new V(-.492,-.711,-.521).normalize(),amount:0}
 const p=new V(),q=new V()
 const pos0=man.position.clone()
 const path=new T.CatmullRomCurve3([
    pos0,new V(-.415,.346,2.004),new V(-.348,.299,.722),
    new V(-.23,.308,-.265),new V(-.379,.295,-1.377),new V(-1.083,.339,-1.703)
 ])
 function soldier(a,dt){
    const role=roleOf(voiceId)
    const t=time-voiceStart
    const talking=role==='cox'
    const over=a.step===10&&voiceId==='pOver'
    const speaking=a.step>=10&&talking
    const explain=speaking&&['pEat','seaTip','seaSip','seaDry','seaTide'].includes(voiceId)
    const open=over||explain&&!a.presenting?.57+.271*smooth((cos(t*2.344)-.091)*2.13):0
    offered+=(open-offered)*(1-Math.exp(-dt*(over?4.116:2.318)))
    lift+=((over?1:0)-lift)*(1-Math.exp(-dt*4.94))
    const since=a.cast?.wind?time-a.throwAt:-1
    const fast=a.landed?smooth((since-.331)/.734)*(1-smooth((since-1.358)/.697)):0
    const called=talking&&a.step<9&&since<0
    hailTime=clamp(hailTime+(called?1:-1)*dt/(called?.776:.893))
    const hail=smooth(hailTime)
    cupPalm.amount=smooth(hail*1.193)
    const curve=sin(PI*hail)
    // Bring the hand toward his mouth to hail them, or offer the meal
    // board palm up. Set it down before he turns back to the rowers.
    let fore=.041+offered*.219+hail*.066+.092*curve
    let drop=.454+offered*(.052+.135*lift)+hail*.414
    const easy=1-smooth(Math.max(offered*1.842,hail*1.818,voiceId==='pEat'&&a.presenting?smooth(t/.809)*(1-smooth((t-2.547)/.814)):0))
    let side=-.166+.095*hail+.053*offered-.024*curve+.021*easy
    p.set(fore+.005*cos(time*1.68),drop+.009*sin(time*2.019),side-.047*offered*sin(1.837*time))
    q.set(1-.771*offered-.904*hail,.071+.753*offered+.541*hail,.138+.341*offered)
    if(fast){
       const bring=smooth((since-1.217)/.494)
       p.lerp(new V(.226-.09*bring,.794-.231*bring,-.134),fast)
       q.lerp(new V(.237,.897,.197),fast)
    }
    a.cupSlide=0
    const push=voiceId==='pEat'&&a.presenting
    arm.brace.value=0
    let contact=0
    if(push){
       // Slide, then let go. He can reach the far half of the board.
       const move=smooth((t-1.42)/1.047)
       a.cupSlide=move
       if(!a.mugSound&&move>.001){
          a.mugSound=true
          rustle(841,.679,.071,0,.029);impact(566,.868,.026,.046)
       }
       contact=smooth((t-.258)/.943)*(1-smooth((t-2.513)/.791))
       const lean=smooth((t-.263)/.931)*(1-smooth((t-2.526)/1.044))
       arm.brace.value=lean
       cox.rotation.set(.259*lean,.021-.391*lean,.015*lean,'YXZ')
       cox.position.set(.02-.073*lean,.279-.193*lean,-2.815+.081*lean)
       arm.slide(p,move,contact)
       q.lerp(new V(.237,.897,.123),contact)
       if(t>3.619){a.presenting=false;offered=0}
    }else{
       cox.rotation.x=cox.rotation.z=0
       cox.position.set(.02,.279,-2.815)
       if(a.step===10&&!listening())a.presenting=false
    }
    arm.pose(p,q.normalize(),.011*offered,contact?arm.mug:cupPalm.amount>0?cupPalm:null,smooth(contact*1.141))
    arm.hail(hail,offered+.713*fast,contact,fast?smooth((since-1.2)/.123)*(1-smooth((since-1.553)/.264)):0)
    const look=role==='mate'||voiceId==='pShare'
    const head=a.step>=10?(look?.552:push?.302:explain?.116:-.037)+.019*cos(time*2.33):-.09+.11*sin(time)
    const bend=a.step>=10?.598+(a.taste?.111:0)+.352*offered+(push?.736:0):.136
    helmsman(0,0,head,talking,bend)
 }
 function relieve(){arm.brace.value=0;arm.pose(p.set(.016,.447,-.134),q.set(1,.07,.139).normalize());arm.hail(0,0,0);cox.rotation.x=0;cox.rotation.z=0}
 function atEnd(a,dt){
    const n=a.step
    const speaking=roleOf(voiceId)==='mate'
    const begun=n>=10
    if(!begun)a.otherAt=null
    if(begun&&!a.otherAt)a.otherAt=n>10||a.enteredLate?time-9.2:time
    const t=begun?time-a.otherAt:-1
    const part=begun?smooth((t-.814)/4.868):0
    const steps=part>0&&part<1?Math.pow(sin(part*PI),.389):0
    path.getPointAt(part,man.position)
    if(part>0)man.position.y=sail.deckAt(.5+man.position.z/10.76)+.013
    const toward=pilot.worldToLocal(C.position.clone())
    const gaze=Math.atan2(toward.x-man.position.x,toward.z-man.position.z)
    if(!begun||t<.651)return onWatch(a,dt,gaze,speaking,t)
    man.rotation.x=man.rotation.z=0
    let facing=gaze
    if(part>0&&part<1){
       const v=path.getTangentAt(part)
       facing+=steps*normTurn(Math.atan2(v.x,v.z)-facing)
    }
    if(n===0&&a.stay<.31)man.rotation.y=facing
    else man.rotation.y+=clamp(normTurn(facing-man.rotation.y),-dt*3.54,dt*3.54)
    const small=n<2||begun&&part>.92
    const hungry=small&&['pBiscuit','pCup','seaBox','seaFirst','seaCold','pDust2'].includes(voiceId)
    point+=((hungry?.814:0)-point)*(1-Math.exp(-dt*3.38))
    empty+=((n<=1?1:!begun&&n<6?.35:0)-empty)*(1-Math.exp(-dt*2.46))
    const showing=n<=1?(voiceId==='pCup'||voiceId==='seaBox'):part>.92&&hungry
    const turn=(showing||n===1?.435:0)*smooth(point+.404)
    const fwd=n<=1?1:-1
    const body=normTurn(gaze-man.rotation.y)
    const down=small?.38+.849*point+.122*sin(time*1.14):.111
    aboard(part*33.67,steps,body+turn*fwd,speaking,down)
    const reach=n<2?point:part>.9?point*.679:0
    const armSwing=steps*sin(part*33.67)
    gear.grip(0,p.set(.253+.083*reach,.816+.268*reach+.063*armSwing*armSwing,.153+.24*reach+.188*armSwing),1,.531,-.644,.045)
    gear.indicate.pose(q.set(.27,-.494,.853),0)
    gear.grip(1,p.set(-.053,1.024+.019*sin(time*3.791),.231),empty,.083,-.133,.974)
 }
 function glance(a,dt){
    if(a.taste||a.bite===0||a.bite===3||listening()||a.lookedAway||time-a.otherAt<6.12)return
    const face=man.localToWorld(p.set(0,1.49,0))
    const dot=C.getWorldDirection(q).dot(face.clone().sub(C.position).normalize())
    const ask=()=>{
      if(a.lookedAway)return
      a.lookedAway=true
      if(a.bite===1)converse('seaFirst','seaHere')
      else converse('seaCold','seaCold2')
    }
    reachPerson(face.x,face.y,face.z,.364,ask)
    a.heldLook=dot>.98?(a.heldLook||0)+dt:0
    if(a.heldLook>1.238)ask()
 }
 return {soldier,atEnd,glance,relieve}
}


// Keep the feet on the sole and the coat behind the board when the
// boatman stoops to offer the cup. The fitted sleeve ends at his fingers.
function setBoatStance(arm,cox){
 const open=groupAt(cox)
 open.userData.resting=true
 open.userData.skinTone=new T.Color(2.15,2.57,2.55)
 const hidden=makeFist(open,'palm')
 hidden.visible=false
 open.scale.set(-.913,.913,.913)
 const pivot=new V(.049,-.011,.092).multiply(open.scale)
 const index=new V(.011,.014,-.075).multiply(open.scale).sub(pivot).normalize()
 const basis=new T.Matrix4(),twist=new T.Quaternion(),swing=new T.Quaternion()
 const align=new T.Quaternion().setFromUnitVectors(index,new V(0,0,-1))
 const turn=new T.Quaternion(),back=new V(),side=new V(),tip=new V()
 const seat=new V(),beam=new V(),stem=new V()
 const mugTurn=new T.Quaternion(.3734,.5141,.7254,-.2646).normalize()
 const rest=new T.Quaternion(),behind=new V()
 const mug=arm.mug={amount:0,direction:new V(),palm:open,guide:new V(-.91,-.32,-.645)}
 arm.slide=(p,move,amount)=>{
    // The outside of the cup is 42 mm from its centre. The pad
    // nearest it is 18 mm to the side and 38 mm behind the centre.
    // Work backwards through the wrist to the moving elbow.
    rest.copy(cox.quaternion).invert().multiply(mugTurn)
    behind.copy(pivot).applyQuaternion(rest)
    // Enter from behind the cup and clear the lip before withdrawing.
    const arc=sin((1-amount)*PI)
    seat.set(.068-.211*move+.007,.852+.023*arc,-2.448+.204*move-.0824-.049*arc)
    cox.worldToLocal(cox.parent.localToWorld(seat)).add(behind)
    mug.amount=amount
    mug.direction.set(behind.z,behind.y,-behind.x).normalize()
    tip.set(seat.z,seat.y,-seat.x).divideScalar(1.813)
    tip.addScaledVector(mug.direction,-arm.palm)
    p.lerp(tip,amount)
 }
 let last=-1
 arm.hail=(hail,offer,reach,catching=0)=>{
    const dt=time-last
    last=time
    open.userData.release(Math.max(catching,1-smooth(Math.max(offer*1.842,hail*1.818,reach*2.81))))
    const wrist=arm.toHand,elbow=arm.elbow
    seat.set(-wrist.z,wrist.y,wrist.x).multiplyScalar(1.813)
    stem.subVectors(elbow,wrist).normalize()
    beam.set(-stem.z,stem.y,stem.x)
    // Let the palm rise ahead of the hand at the mouth. Rest the
    // heel of the palm flat on the board when pushing the cup across.
    tip.set(-.016,.98,-.211).lerp(side.set(.125,-.37,-1),offer).normalize()
    tip.lerp(side.set(.038,.037,-1),reach).normalize()
    tip.lerp(side.set(-.041,-.414,-.94),hail).normalize()
    back.copy(beam).lerp(tip,.592+.147*hail).normalize()
    const arc=back.angleTo(beam)
    if(arc>.83){
       swing.setFromUnitVectors(beam,back)
       back.copy(beam).applyQuaternion(twist.identity().slerp(swing,.83/arc))
    }
    side.set(-1,0,0).addScaledVector(back,back.x).normalize()
    basis.makeBasis(side,tip.crossVectors(back,side),back)
    turn.setFromRotationMatrix(basis)
    turn.multiply(twist.setFromAxisAngle(frontG,-.287+.247*hail+1.405*offer-1.038*reach))
    turn.multiply(align)
    if(reach)turn.slerp(rest,reach)
    if(dt>0&&dt<.166)open.quaternion.rotateTowards(turn,5.435*dt)
    else open.quaternion.copy(turn)
    open.position.copy(seat).sub(beam.copy(pivot).applyQuaternion(open.quaternion))
 }
 arm.key='offer-underway'
 arm.brace={value:0}
 arm.lineCoat=s=>{
    s.uniforms.boatWrist={value:arm.toHand}
    s.uniforms.brace=arm.brace
    s.vertexShader='uniform vec3 boatWrist; uniform float brace;\n'+s.vertexShader.replace('#include <project_vertex>',`
        float hip=1.-smoothstep(.421,.756,position.y);
        float knee=1.-smoothstep(.015,.449,position.y);
        transformed.x-=brace*(.158*hip-.076*sin(knee*3.14159));
        transformed.y+=brace*(.011*hip+.098*knee);
        #include <project_vertex>`)
 }
}

