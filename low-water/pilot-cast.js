// The line to the whaleboat. The coil has one transform throughout,
// including a miss, the haul back aboard and the hand-off to the cox.
function whalerLine(root,pilot,ship,whale,arm,line,oak){
 const hand=groupAt(root)
 const sleeve=makeFist(hand,'unclasp')
 const grip=new V(.144,.064,0)
 const gripQ=new T.Quaternion().setFromEuler(new T.Euler(-1.372,-.117,.037,'YXZ'))
 const inverse=gripQ.clone().invert()
 const castLine=playOut(root,.0121),endLine=playOut(root,.0121)
 let snag=0
 const home=line.position.clone()
 const [beam,height]=whale.station(.5-2.374/8.08,1)
 const bollard=groupAt(ship,beam-.068,height,-2.374)
 bit(bollard,rigSpar,oak,0,.036,0,.051,.273,.052)
 bit(bollard,cube,oak,0,.139,0,.054,.058,.163)
 const post=new V(),rail=new V(),end=new V(),at=new V(),aim=new V()
 const v=new V(),w=new V(),start=new V(),centre=new V()
 const palm=new V(),fist=new V(),ready=new V(),wait=new V()
 const R=new T.Quaternion(),L=new T.Quaternion(),turn=new T.Quaternion()
 const swing=new T.Euler(0,0,0,'YXZ'),quat=new T.Quaternion()
 const pitchOf=new T.Quaternion(),body=new T.Quaternion(),offsetQ=new T.Quaternion()
 const inverseBoat=new T.Quaternion(),spin=new V(.186,.937,.307).normalize()
 const catchQ=new T.Quaternion().setFromEuler(new T.Euler(-.024,.191,-1.326,'YXZ'))
 const release=.461,air=.808
 const arrives=release+air
 let shown=false
 function local(o,p){return root.worldToLocal(o.localToWorld(p))}
 function store(){
    line.position.copy(home)
    line.quaternion.identity()
    hand.visible=false
    shown=false
 }
 function moored(){
    L.copy(ship.quaternion)
    at.copy(post)
 }
 function held(){
    L.copy(hand.quaternion).multiply(inverse)
    at.copy(hand.position).sub(v.copy(grip).applyQuaternion(L))
 }
 function place(){
    inverseBoat.copy(pilot.quaternion).invert()
    line.quaternion.copy(inverseBoat).multiply(L)
    line.position.copy(at).sub(pilot.position).applyQuaternion(inverseBoat)
    end.fromArray(line.userData.lash).applyQuaternion(L).add(at)
    if(snag>0){
       v.lerpVectors(rail,end,.179).lerp(hand.position,snag)
       castLine.bend(rail,v,.074+.173*snag)
       endLine.bend(v,end,.121+.247*(1-snag))
    }else castLine.bend(rail,end,.247+.058*sin(time*2)+.082*end.distanceTo(rail))
 }
 function take(a,restored=false){
    const du=a.u-home.x,dv=a.v-home.z
    const stride=Math.min(1,.427/Math.max(.001,hypot(du,dv)))
    a.cast={at:time-(restored?1.52:0),y:yaw,p:pitch,du,dv,stride}
    a.throwAt=-10
    a.landed=false
 }
 function stepIn(a){
    const f=a.cast
    if(!f||a.step!==8||time-f.at>.637)return false
    // Take the short step in from the player's side of the coil.
    // Going back to a fixed mark could send someone through the rope.
    const weight=smooth((time-f.at)/.539)
    const s=1-(1-f.stride)*weight
    a.u=home.x+f.du*s
    a.v=home.z+f.dv*s
    return true
 }
 function lean(a,target){
    if(!a.cast||a.step<8||a.step>9)return
    const t=time-a.cast.at
    // Brace below the boom until the rope is secure. The turn follows
    // the player, including a crouch or a glance away from the throw.
    const rise=a.step===9?smooth((a.stay-.103)/.867):0
    target.y-=.179*smooth((t-.111)/.94)*(1-rise)*smooth((a.eye-1.07)/.41)
    const reach=smooth(t/.554)*(1-smooth((t-.613)/.684))
    if(reach)target.lerp(pilot.localToWorld(w.set(a.u,1.48,a.v)),reach)
 }
 function send(a){
    const f=a.cast
    if(!f||f.wind||time-f.at<1.11)return
    f.wind=true
    a.throwAt=time
    a.landed=a.withinReach
    f.launchYaw=yaw;f.launchPitch=pitch
    rustle(552,.513,.137,.141)
    rustle(1562,.416,.209,.504)
 }
 function shoulder(a,dt,load,toss,lower,returning){
    const f=a.cast
    const old=f.wind&&!returning
    const rate=dt*(old?5.84:3.681)
    f.y+=clamp(normTurn((old?f.launchYaw:yaw)-f.y),-rate,rate)
    f.p+=clamp((old?f.launchPitch:pitch)-f.p,-rate,rate)
    pitchOf.setFromEuler(swing.set(clamp(f.p*.64,-.689,.14),f.y,0))
    const offset=abs(normTurn(f.y-yaw))+abs(f.p-pitch)>.032
    sleeve.userData.body=offset?body.setFromEuler(swing.set(f.p,f.y,0)):null
    const origin=root.worldToLocal(centre.copy(C.position))
    wait.set(.314,-.621,-.094).applyQuaternion(pitchOf).add(origin)
    ready.set(.26+.091*load-.295*toss,-.258-.113*load+.288*toss,
             -.438+.196*load-.367*toss).applyQuaternion(pitchOf).add(origin)
    ready.lerp(wait,lower)
    turn.copy(pitchOf).multiply(quat.setFromEuler(swing.set(
       -.248+.247*toss-1.17*lower,-.412+.272*toss,.025+.523*load-.989*toss+.423*lower)))
 }
 function go(a,dt){
    snag=0;endLine.line.visible=false
    const n=a.step
    local(pilot,rail.set(-1.46,.854,1.09))
    local(bollard,post.set(-.068,.042,0))
    if(n<8){
       if(shown)store()
       local(pilot,end.fromArray(line.userData.lash).add(home))
       castLine.bend(rail,end,.069)
       return false
    }
    shown=true
    const f=a.cast
    if(!f||n>9||n===9&&a.stay>1.635){
       hand.visible=false
       moored();place();return false
    }
    const t=time-f.at,age=f.wind?time-a.throwAt:-1
    const since=age-arrives
    const lost=f.wind&&!a.landed
    const returning=lost&&since>0
    const reach=smooth((t-.034)/.506)
    const lift=smooth((t-.619)/.686)
    const grasp=smooth((t-.442)/.172)
    const load=smooth(age/.293),toss=smooth((age-.181)/.371)
    const lower=smooth((age-.534)/.507)
    const open=smooth((age-.372)/.157)
    shoulder(a,dt,load,toss,lower,returning)
    local(pilot,start.copy(home))
    palm.copy(grip).applyQuaternion(pilot.quaternion).add(start)
    R.copy(pilot.quaternion).multiply(gripQ)
    hand.position.lerpVectors(wait,palm,reach).lerp(ready,lift)
    hand.position.y+=.111*sin(PI*reach)+.107*sin(PI*lift)
    // Interpolate in Boston's frame. A half-turn from the forward
    // side of the coil must not reverse the hand mid-lift.
    if(!f.carry&&t>=.597)f.carry=pitchOf.clone().invert().multiply(R)
    if(lift>0&&lift<1){
       offsetQ.copy(pitchOf).invert().multiply(turn)
       hand.quaternion.copy(f.carry).slerp(offsetQ,lift).premultiply(pitchOf)
    }else hand.quaternion.copy(lift?turn:R)
    hand.visible=t>.02&&lower<1
    hand.userData.release(Math.max(1-grasp,open))
    if(t<.619){
       L.copy(pilot.quaternion);at.copy(start)
    }else held()
    if(age>=release){
       if(!f.origin){
          f.origin=at.clone();f.spin=L.clone()
          if(lost){
             const miss=local(ship,aim.set(.51,.672,-2.31))
             f.miss=rail.clone().lerp(miss,Math.min(.674,7.08/rail.distanceTo(miss)))
             f.miss.y=-.013
          }
       }
       const flight=clamp((age-release)/air)
       if(lost){
          R.copy(pilot.quaternion);aim.copy(f.miss)
       }else{
          R.copy(ship.quaternion).multiply(catchQ)
          local(arm.mug.palm,fist.set(0,-.004,-.009))
          aim.copy(fist).sub(v.copy(grip).applyQuaternion(R))
       }
       at.lerpVectors(f.origin,aim,flight)
       at.y+=4*flight*(1-flight)*(lost?.748:.794)
       L.copy(f.spin).slerp(R,flight).premultiply(quat.setFromAxisAngle(spin,.671*sin(PI*flight)))
       if(since>=0){
          if(lost)recover(a,f,since)
          else{
             const put=smooth((since-.372)/.531)
             at.lerp(post,put)
             L.slerp(ship.quaternion,put)
             if(n===8)cue('thunk',.163,0,.983)
          }
       }
    }
    place()
    return n===8&&a.landed&&since>=0
 }
 function recover(a,f,t){
    if(!f.splashed){
       f.splashed=true
       cue('splash2',.227,.062,1.31)
       disturb(openSeaX+at.x,openSeaZ+at.z,1.58)
       converse('pAgain')
    }
    const reach=smooth((t-.159)/.396)
    const heft=smooth((t-.538)/.541)
    const catchUp=smooth((t-1.115)/.414)
    const get=smooth((t-1.537)/.556)
    const lift=smooth((t-1.669)/.554)
    snag=smooth((t-.417)/.161)*(1-smooth((t-1.748)/.329))
    const draw=heft-catchUp+get
    const incoming=smooth((t-.551)/1.464)
    hand.visible=t>.155
    hand.position.set(.267+.093*draw,-.362+.102*draw,
        -.527+.292*draw).lerp(w.set(.26,-.258,-.438),lift)
    hand.position.applyQuaternion(pitchOf).add(centre).lerp(wait,1-reach)
    hand.quaternion.copy(pitchOf).multiply(quat.setFromEuler(swing.set(
       -.472+.224*lift,-.234-.178*lift,.116-.091*lift)))
    hand.userData.release(1-smooth((t-.413)/.172))
    held()
    at.lerpVectors(f.miss,at,incoming)
    at.y+=(.047*sin(t*10.34)+.021)*(1-incoming)+.331*sin(PI*smooth((t-1.287)/.729))
    L.slerp(pilot.quaternion,1-smooth((t-1.352)/.718))
    if(t>2.219){
       held()
       a.throwAt=-10
       f.splashed=f.wind=false;f.origin=f.spin=f.miss=null
    }
 }
 store()
 return {take,send,stepIn,lean,go,store,...(SIMULATION?{hand,grip,arm,arrives,release,castLine,post}:{})}
}

