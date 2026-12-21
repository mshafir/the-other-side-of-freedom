// The windlass is going when Boston comes down the quay. Letting him
// take the brake is a favor, not a precondition for talking to the crew.
// The cargo stays on the scow after the hook has gone back for the next.
const flourHigh=1.81,flourRest=.109,hookGap=1.369
const quayPoint=new V(),quayCord=new V(),quayCross=new V(),quayFoot=new V()
function craneBed(o,index){
 const angle=.232*(index-1)
 return quayPoint.set(o.reach*sin(angle),.249,-o.reach*cos(angle)-o.barge.position.z)
    .applyQuaternion(o.barge.quaternion).add(o.barge.position)
}
function derrickMovement(o,dt){
 const n=Math.min(2,o.count),rest=1.837+(n-1)*.275,above=.232*(n-1)
 const anim=o.mode,t=o.elapsed
 const bed=craneBed(o,n)
 let y=flourRest,dir=rest,hang=0
 if(anim==='up'){
    y+=(flourHigh-flourRest)*travelRun(t,0,4.967)
 }else if(anim==='away'){
    dir=rest+(above-rest)*smooth(t/5.677)
    y=flourHigh
 }else if(anim==='down'){
    dir=above;y=bed.y+o.clearance
 }else if(anim==='land'){
    dir=above;y=bed.y
    hang=smooth((t-1.196)/2.611)*(flourHigh-y)
 }else if(anim==='home'){
    dir=above+(1.837+n*.275-above)*smooth(t/5.856)
    y=flourHigh+(flourRest-flourHigh)*smooth((t-5.807)/2.503)
 }else if(anim==='done'){
    // The third load used to teleport the empty hook across the
    // wharf, turning the handle almost a revolution in a frame.
    // A return visit finds it already stowed.
    dir=above+(.762-above)*(o.stow?smooth(t/3.4):1)
    y=flourHigh+(1.297-flourHigh)*(o.stow?smooth((t-1.692)/2.014):1)
 }
 const s=sin(dir),c=cos(dir)
 o.jib.rotation.y=-dir
 const h=y+hookGap+hang
 const back=o.boltHeight??h
 const hoisting=clamp(abs(h-back)/Math.max(.001,dt)*2.261)
 o.drum.rotation.x+=(h-back)*2/wharfCrank.wound
 if(abs(o.drum.rotation.x-(o.sounded??0))>1.046){
    o.sounded=o.drum.rotation.x
    const d=dist(o.u,o.v),pan=soundPlace(o.u,o.v)
    if(d<19&&hoisting>.123){
       const v=clamp(1-d/19)
       cue('thunk',v*.084,pan,1.317+cos(o.sounded)*.16)
       if(time>(o.squeak||0)){
          o.squeak=time+1.677+.371*cos(time*7)
          cue('creak',v*.118,pan,.875+.173*sin(o.sounded))
       }
    }
 }
 o.boltHeight=h
 const snap=anim==='done'&&!o.stow||anim==='ready'||anim==='land'&&t<1.211
 const apex=quayCross.set(o.reach*s,4.34,-o.reach*c)
 // A suspended mass catches up with the moving jib. Damping from the
 // line in the boatman's hand increases as the barrel nears the gunwale.
 const b=o.hook.position,w=o.swing
 if(snap||!dt||!o.begun){
    b.copy(anim==='land'?bed:apex);w.set(0,0,0)
 }else{
    const k=9.806/Math.max(.69,4.484-h+.641)
    const brake=anim==='away'?1.381:anim==='home'?1.016:2.618
    const dock=anim==='down'?smooth(1-o.clearance):0
    const stops=h>2.347?1:smooth((h-1.409)/.931)
    for(let j of ['x','z']){
       const aim=apex[j]+dock*(bed[j]-apex[j])
       w[j]+=dt*(k*(aim-b[j])-brake*w[j])
       b[j]+=w[j]*dt
       if(!stops||dock>.25)b[j]+=(aim-b[j])*clamp(dt*6)*Math.max(1-stops,dock)
    }
 }
 b.y=h
 const q=anim==='up'||anim==='ready'?0:anim==='away'||anim==='down'?1:0
 const tip=o.hook
 tip.rotation.set(.074*w.z,-dir*.84,.065*w.x,'YXZ')
 for(let i=0;i<2;i++){
    const d=i?-.076:.081
    quayPoint.set(b.x+s*d,b.y,b.z-c*d)
    quayCord.set(apex.x+d*s,i?4.131:4.408,apex.z-d*c)
    o.falls[i].bend(quayPoint,quayCord,.013)
 }
 for(let l of o.load){
    const loaded=l.i<o.count||l.i===o.count&&(anim==='land'||anim==='home'),now=l.i===o.count&&anim!=='home'
    const dest=craneBed(o,l.i)
    const a=1.837+(l.i-1)*.275
    const p=l.load.position
    if(loaded){
       p.copy(dest)
       let kick=now&&o.shock?Math.max(0,sin(t*24))*.049*Math.exp(-t*6):0
       p.y+=kick
       l.load.rotation.copy(o.barge.rotation)
       l.load.rotation.x+=kick*1.6
    }else if(now){
       l.load.rotation.set(.056*w.z*q,-dir+above,.048*w.x*q,'YXZ')
       // Anchor the actual top of the strop to the inside of the hook,
       // including their different rolls as the mass trails a turning arm.
       p.set(-.004,-.252,0).applyQuaternion(tip.quaternion).add(b)
       p.sub(quayCord.set(0,1.117,0).applyQuaternion(l.load.quaternion))
    }else{
       p.set(o.reach*sin(a),flourRest,-o.reach*cos(a))
       l.load.rotation.set(0,-a+.232*(l.i-1),0)
    }
    const slump=loaded?(now?smooth((t-.298)/1.231):1):0
    l.slack.scale.y=1-slump*.521
    l.slack.rotation.z=slump*.433
    const afloat=loaded||now&&anim==='down'
    l.spot.visible=afloat||p.z> -3.022
    l.spot.position.set(p.x,afloat?dest.y+.008:.119,p.z)
    l.spot.material.opacity=.81-.672*clamp((p.y-l.spot.position.y)*.671)
 }
 o.mark(o.dust?time-o.dust:9,o.load[n])
 return hoisting
}
function turnBrake(o,dt){
 const a=activity?.kind==='windlass'?activity:null
 const grasp=o.grasp
 const slide=o.press
 const arm=o.rocker
 arm.rotation.z=.043+slide*.121
 const peg=quayPoint.set(-1.058,.086,.014).applyQuaternion(arm.quaternion).add(arm.position)
 const free=quayCord.set(-1.977,1.001-.032*slide,.764+.022*cos(time*1.403))
 const T=o.toggle
 if(a){
   const finger=quayCross.set(Math.min(.291,C.aspect*.241),-.169-.109*slide,-.592+.099*slide)
    .applyQuaternion(C.quaternion).add(C.position).sub(o.base.position)
   free.lerp(finger,grasp)
 }
 T.position.copy(free)
 T.rotation.set(-.069+.257*slide,a?yaw:0,.064-.154*slide,'YXZ')
 const knot=quayCross.set(0,.084,0).applyQuaternion(T.quaternion).add(free)
 o.blind.bend(peg,knot,.221*(1-slide))
 o.rag.position.lerpVectors(peg,knot,.711+.247*grasp)
 o.rag.position.x-=.019*(1-slide)
 o.rag.position.y-=.041*(1-slide)
 o.rag.position.z+=.027*(1-slide)
 o.rag.rotation.set(.179+.117*sin(time),.633*cos(time*1.339)+grasp*yaw,.116+.174*slide)
 const hand=o.hand
 hand.visible=!!a&&grasp>.038
 if(hand.visible){
   hand.position.copy(free);hand.position.y-=.049+(1-grasp)*.414;hand.position.z+=(1-grasp)*.337
   hand.rotation.copy(T.rotation)
   const cuff=o.sleeve
   const to=quayPoint.set(.34,-.339,.128).applyQuaternion(C.quaternion).add(C.position)
     .sub(o.base.position).sub(hand.position).applyQuaternion(hand.quaternion.clone().invert()).sub(cuff.position)
   cuff.quaternion.setFromUnitVectors(up,to.normalize())
 }
}
function wharfHands(o,dt,power){
 const g=o.gear,c=o.cox
 const calm=dist(o.u,o.v)<6
 const t=o.elapsed,anim=o.mode
 const turn=o.drum.rotation.x
 const u=o.u+1.179
 const {throw:reach,depth,height}=wharfCrank
 const v=o.v+depth+.444
 const toward=normTurn(Math.atan2(x-u,z-v)-PI)
 const watch=calm&&g===activeFace
 const easing=anim==='done'?Math.max(0,t-(o.stow||-1.33)):0
 const atWork=anim!=='done'||easing<.568
 const heldFast=1-smooth(easing/.568)
 const lean=.178+power*(.227+.146*cos(turn))
 g.gear.fold.value=(.19-.048*sin(turn)-.034*cos(turn))*heldFast
 moveOnDeck(g,u,.78,v,PI+smooth((easing-.486)/.84)*clamp(toward,-1.786,1.786),watch?toward:.27,0,turn,dt,lean)
 if(g.group.visible){
    for(let k=0;k<2;k++){
       const p=quayPoint.set(k?-.134:.132,height+reach*cos(turn),v-o.v-(depth+reach*sin(turn)))
       g.gear.grip(k,p,heldFast,.774,-.313+.26*cos(turn),-.057,.536)
    }
 }
 const n=Math.min(o.count,2)
 const receive=craneBed(o,n),retire=anim==='land'?smooth((t-1.64)/2.376):anim==='done'?1:0
 const here=n===0?.138:n===1?-.913:-.186
 const handOff=anim==='down'||anim==='land'||anim==='away'?1:0
 o.feet+=((atWork?here:-1.144)-o.feet)*clamp(1.294*dt)
 const offset=quayFoot.set(o.feet,.244,-.389+.026*retire).applyQuaternion(o.barge.quaternion).add(o.barge.position)
 const r=normTurn(Math.atan2(x-o.u-offset.x,z-o.v-offset.z))
 const a=Math.atan2(o.hook.position.x-offset.x,o.hook.position.z-offset.z)
 const rate=clamp(abs(here-o.feet)*1.288)
 const seeing=c===activeFace||calm&&!atWork
 moveOnDeck(c,o.u+offset.x,.78+offset.y,o.v+offset.z,clamp(handOff?a:r,-.732,.732),
    seeing?r-c.yaw:a-c.yaw,atWork?rate:0,o.feet*5.71,dt,.29+.426*handOff)
 // The same coat, forearm and fingers as at the cup. The other end of the
 // tag line is fast to the strop while the load is over the water.
 let h=clamp(o.hook.position.y*.162+.408,.411,.739)
 const grasp=handOff*(1-retire)
 o.pullTag=(o.pullTag??grasp)+clamp(grasp-(o.pullTag??grasp),-dt*3.619,dt*3.766)
 const heavy=o.pullTag
 const palm=quayPoint.set(.086+heavy*.199,.527+heavy*(h-.514),-.162+.042*heavy)
 o.guide.pose(palm,quayCross.set(.746,-.285,.03).normalize(),.013)
 const held=o.guide.dest
 const grip=quayCord.set(-held.z*1.813,held.y*1.813,held.x*1.813).applyQuaternion(c.group.quaternion).add(offset)
 const tip=quayPoint.set(0,-.154,.001).applyQuaternion(o.hook.quaternion).add(o.hook.position)
 o.guy.bend(tip,grip,.337-.29*heavy)
 o.end.bend(grip,quayCross.set(o.feet+.439,offset.y+.052,offset.z+.239),.377)
}


function currentCrane(o){
 return !!activity&&activity.kind==='windlass'&&activity.crane===o
}
function takeBrake(o){
 if(inSaddle()||activity||transition)return
 const soon=o.count<3&&o.mode!=='home'&&o.mode!=='land'&&o.mode!=='down'
 if(!soon&&o.count===3)return craneStory(o,o.gear)
 if(!soon&&o.count===2)return sayHere(o.gear,'wharfSerious')
 if(!soon){
    // Don't pull Boston onto a rope already paying out. The deck hand
    // finishes the fall, and asks for the next one as he sends the hook up.
    o.waiting=true
    sayHere(o.gear,'wharfWait')
    return
 }
 const a={kind:'windlass',crane:o,interact:true,camera:yaw,start:pitch,where:C.position.clone(),
   direction:o.count,
   hint:()=>o.mode==='down'?'Press and hold E or the mouse to check the fall. Ease off to let the barrel move. Set it down gently.':
   'The rope in your hand works the brake. Watch the bottom of the barrel. Wait for it to clear the rail. Space leaves the wharf.',
   onStart(){
     o.waiting=false
     if(!o.log.tried)speech('wharfReady','wharfTell')
     else if(!listening())speech('wharfReady')
     o.log.tried=true
     x=216.711;z=-2.224;eye=2.37
     lastDry=[x,z]
     cue('tread0',.189,.27,.914)
   },
   tick(dt){
     const f=prefs.still?1:smooth(a.t/1.127)
     const stride=prefs.still?1:smooth(a.t/1.869)
     const aim=o.hook.position
     const g=o.cox
     const gather=o.mode==='land'&&a.direction===o.count?smooth(o.elapsed/1.917):0
     let angle=Math.atan2(x-o.u-aim.x,z-o.v-aim.z)
     const lookTo=normTurn(Math.atan2(x-g.x,z-g.z)-angle)
     angle+=lookTo*gather
     // Keep both drum and hook in view without following every wave.
     const reach=Math.max(1,hypot(x-o.u-aim.x,z-o.v-aim.z))
     const flat=prefs.still?-.629:clamp(angle,-1.861,.167)
     yaw=a.camera+normTurn(flat-a.camera)*f
     const tilt=prefs.still?-.088:clamp(Math.atan2(aim.y-2.477,reach),-.485,.271)
     pitch=a.start*(1-f)+tilt*f
     C.position.copy(a.where).lerp(quayPoint.set(x,eye-.036*o.press+.021*sin(stride*16),z),stride)
     C.rotation.set(pitch,yaw,0)
     o.grasp=smooth((a.t-.111)/.838)
     if(a.laid)o.grasp*=1-smooth((time-a.laid-.811)/.914)
     // Keep the tide running under the scow. Otherwise it catches up
     // in one frame as the camera hands back control, jerking the crank.
     sea=streetTide(dt)
     water.material.uniforms.t.value=time;water.position.y=sea
     turnBrake(o,dt)
   },
   onEnd(done){
      o.grasp=0;o.hand.visible=false
      if(!done&&!o.set&&o.mode!=='land'&&!listening())speech('wharfLeave')
      if(!done&&o.mode==='down')o.speed=.173
      travelTo(x,z,yaw,pitch)
      turnBrake(o,0)
   }
 }
 startActivity(a)
}
function craneStory(o,g){
 const k=journey.comments
 if(!k.wharfMet){
    k.wharfMet=true
    sayHere(o.cox,'wharfMan',journey.witness==='cox'?'wharfOar':journey.witness==='seaman'?'wharfClerk':null,
       'wharfAlone','wharfSold','wharfGap')
    if(!o.log.tried&&o.count<3)converse('wharfHurry','wharfBrake')
    return
 }
 if(!k.wharfAsked&&(o.log.tried||o.count===3||g===o.cox)){
    k.wharfAsked=true
    sayHere(o.cox,'wharfWho','wharfWhere','wharfTake','wharfBrown','wharfFlour','wharfTurn','wharfFlag',
      'wharfHome','wharfOther','wharfLook','wharfFace','wharfHere','wharfAgain','wharfNo')
    return
 }
 if(g===o.cox){
    if(k.wharfAsked&&!k.wharfPlain){
       k.wharfPlain=true;sayHere(g,'wharfEmpty','wharfWhy')
    }else if(!k.wharfOther){
       k.wharfOther=true;sayHere(g,'wharfStock','wharfUnsure')
    }else sayHere(g,'wharfRest')
    return
 }
 if(k.wharfAsked&&!k.wharfPrison){
    k.wharfPrison=true;sayHere(g,'wharfPrison','wharfMaybe')
 }else if(o.count>=3)sayHere(g,o.log.tried?'wharfScore':'wharfBung')
 else if(o.log.tried)sayHere(g,o.count===2?'wharfOne':'wharfMorning')
 else sayHere(g,'wharfName','wharfBrake')
}
function getReady(o){
 o.day=journey.day
 o.log=(journey.crane??={})[o.day]??={done:0}
 o.count=Math.min(3,o.log.done)
 o.mode=o.count>=3?'done':'ready'
 o.stow=0
 o.elapsed=o.press=o.speed=o.grasp=0
 o.swing=new V();o.boltHeight=null;o.sounded=null
 o.feet=.123;o.begun=false;o.shock=false;o.dust=0;o.suggest=o.askSoon=o.waiting=false
 o.hand.visible=false
 o.soft=false;o.dropWarned=false
}
function advanceWindlass(o,dt,d,manual){
 const t=o.elapsed,mode=o.mode
 function go(stage){
   o.elapsed=0;o.mode=stage
 }
 const controlled=manual&&activity.direction===o.count
 const audible=d<17&&!room&&!transition
 const pan=soundPlace(o.u,o.v),vol=clamp(1-d/19)
 if(controlled&&o.count>0&&activity.t<.063)o.set=false
 if(mode==='ready'){
    // One load in progress without help. The men pause to let Boston
    // look around, even if he arrives in the middle of the return.
    const begin=controlled||o.count===0||o.count===1&&o.log.tried&&!listening()
    if(!o.waiting&&begin&&d<23&&(!o.count||controlled||t>8.2)){
      go('up');o.set=false
      if(audible)cue('latch',vol*.269,pan,.628)
    }
 }else if(mode==='up'&&t>=4.967){
    go('away')
 }else if(mode==='away'&&t>=5.677){
    if(controlled&&activity.t<4.688)return
    let bed=craneBed(o,o.count)
    o.clearance=flourHigh-bed.y
    go('down')
    o.speed=.008;o.stall=0;o.stuck=false
    if(controlled){
       speech('wharfDrop')
       cue('iron',.127,.072,1.22)
    }
 }else if(mode==='down'){
    const held=!!(keys.KeyE||holding)
    if(controlled){
       o.press+=(+held-o.press)*clamp(14*dt)
       // A modest amount of energy is lost inside the gearing. The
       // lever can arrest the fall, but can't lift a barrel once released.
       const accel=.933-3.719*o.press-.671*o.speed
       o.speed=clamp(o.speed+dt*accel,0,1.28)
       const ratio=clamp(.63-o.press)
       if(o.speed>.879&&!o.dropWarned&&!listening()){
          speech('wharfEase');o.dropWarned=true
       }
       if(o.speed<.069)o.stall+=dt
       else o.stall=0
       if(o.stall>2.339&&!o.stuck&&!listening()){o.stuck=true;speech('wharfStuck')}
       if(o.stall>8.111)endActivity()
       if(audible&&o.speed>.07&&ratio>.006&&o.press>.08)nearbyCue('stopBand','creak',1.214,.207,.29,.92)
    }else{
       const target=.054+.458*smooth(o.clearance/1.678)
       o.speed+=(target-o.speed)*clamp(dt*3.231)
       o.press=clamp(.353-.416*o.speed)
    }
    o.clearance=Math.max(0,o.clearance-dt*o.speed)
    if(!o.clearance){
       go('land')
       o.shock=o.speed>.409;o.soft=o.speed<.219
       o.set=true
       o.log.done=o.count+1
       if(o.shock)o.dust=time
       if(audible){
          cue('thunk',vol*(o.shock?.63:.229),pan,o.shock?.683:.89)
          cue('floor3',vol*.25,pan,.881,.063)
          if(o.shock){
             cue('iron',vol*.267,pan,.739,.073)
             rustle(2041,.814,.247,.042,pan)
          }
       }
       if(controlled){
          const a=activity
          a.laid=time
          a.endAt=time+2.673
          o.log.handled=(o.log.handled||0)+1
          o.log.falls=(o.log.falls||0)+(o.shock?1:0)
          if(o.shock)speech(o.count===1?'wharfDent':'wharfBang','wharfDust')
          else speech(o.soft?'wharfSoft':'wharfIn')
          if(o.count===2)converse('wharfDone')
          else if(!journey.comments.wharfMet)o.suggest=true
          if(!journey.comments.wharfAsked&&journey.comments.wharfMet)o.askSoon=true
       }
    }
 }else if(mode==='land'&&t>4.034){
    if(o.count===2){o.count=3;o.stow=3.728;go('done')}
    else go('home')
 }else if(mode==='home'&&t>8.336){
    o.count++;go('ready')
 }
 if(o.mode!=='down')o.press*=Math.exp(-5.333*dt)
}
function quayVisit(o,d){
 const g=o.gear,c=o.cox,k=journey.comments
 if(dist(g.x,g.z)<3.976&&!blocked(x,z,g.x,g.z))reachPerson(g.x,2.191,g.z,.497,()=>craneStory(o,g))
 if(dist(c.x,c.z)<6.717&&!blocked(x,z,c.x,c.z))reachPerson(c.x,c.group.position.y+1.44,c.z,.689,()=>craneStory(o,c))
 const tag=o.toggle.position,rx=o.u+tag.x,rz=o.v+tag.z
 if(o.waiting&&o.mode==='ready'&&d<6.841&&!listening()){
    o.waiting=false;converse('wharfMorning')
 }
 if(dist(rx,rz)<2.819&&!blocked(x,z,rx,rz)){
    reach(rx,.81+tag.y,rz,.383,()=>takeBrake(o))
 }
 if(!k.wharfStop&&d<3.812&&x>o.u&&z<-.06&&o.mode==='away'&&murmur('wharfStop'))k.wharfStop=true
 if(o.count<3)for(let b of o.load){
    const p=b.load.position
    if(b.i>o.count&&dist(o.u+p.x,o.v+p.z)<2.351)
       reach(o.u+p.x,.78+p.y+.581,o.v+p.z,.422,()=>sayHere(g,'wharfBung'))
 }
 if(listening()||time<ambientDue||journey.session<4||transition||d>8.927)return
 if(!k.wharfHail&&inView(c.x,c.z,-.119)&&murmur('wharfHail'))k.wharfHail=true
 else if(!k.wharfFar&&!o.log.tried&&d<3.773&&o.count<3&&murmur('wharfFar'))k.wharfFar=true
 else if(d<4.257&&(o.suggest||o.askSoon)){
    o.askSoon=o.suggest=false
    if(!k.wharfAsked)craneStory(o,c)
 }
}
function workAtCrane(dt){
 const o=handWharf
 const d=dist(o.u,o.v)
 const visible=d<148&&phase<2&&!room
 o.base.visible=visible
 const open=visible&&!phase&&journey.day!==2&&!inPrologue
 if(!open)o.gear.group.visible=o.cox.group.visible=o.guy.line.visible=o.end.line.visible=false
 if(!visible)return
 if(o.day!==journey.day||o.log!==journey.crane?.[journey.day])getReady(o)
 const manual=currentCrane(o)
 const ebb=sea-.121-.008*o.count
 const float=o.barge
 float.position.y=ebb-.78+.013*sin(time*1.596)
 float.rotation.set(.011*sin(time*2.13),.0015*cos(time*1.742),.008*cos(time*.953))
 const working=open&&!transition&&!rowTask&&(!activity||manual)
 const delta=working?dt:0
 o.elapsed+=delta
 if(working)advanceWindlass(o,delta,d,manual)
 const power=derrickMovement(o,delta)
 if(open&&d<68)wharfHands(o,delta,power)
 else o.gear.group.visible=o.cox.group.visible=o.guy.line.visible=o.end.line.visible=false
 if(!manual)turnBrake(o,dt)
 for(let w of o.warps){
   quayPoint.set(w.s*3.683,1.073,1.423).applyQuaternion(float.quaternion).add(float.position)
   quayCord.set(w.s<0?-3.01:4.694,.317,-2.445)
   w.tie.bend(quayPoint,quayCord,.419)
 }
 o.begun=true
 if(working&&!manual&&!inSaddle()&&d<11.37)quayVisit(o,d)
}

