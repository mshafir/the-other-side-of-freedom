
// The loose end on the starboard side can get round the handle if the
// rower throws the boat into a turn. Check her first or take it in hand.
// Nothing pulls a player back to a checkpoint for failing to notice it.
function holdFast(){
 const cord=bentLine(cargoDeck,.0122,65,9)
 cord.obj.castShadow=true
 const hitch=groupAt(cargoDeck)
 const oak=surface('weathered_planks',0xad7549)
 bit(hitch,coinShape,oak,0,0,0,.031,.136,.031)
 for(let i of [-1,1]){
    bit(hitch,knobShape,oak,0,i*.065,0,.03,.023,.03)
    loopAt(hitch,0,.012*i,0,.034,.008,0x8d3931)
 }
 const set=[
  [.291,.623,-.967],[.347,.645,-.952],[.438,.571,-.953],[.527,.494,-.861],
  [.552,.445,-.694],[.519,.359,-.628],[.452,.352,-.58],
  [.449,.342,-.71],[.501,.35,-.76],[.538,.373,-.736],[.558,.367,-.694],
  [.53,.36,-.621],[.577,.35,-.592],[.63,.38,-.612]
 ]
 const traces=set.map(([x,y,z])=>new V(x,y,z))
 const path=new T.CatmullRomCurve3(traces)
 const catchPoint=new V(),handAt=new V(),loose=new V(),local=new V()
 const rot=new T.Quaternion(),halfTurn=new T.Quaternion()
 halfTurn.setFromEuler(new T.Euler(.474,-.191,HALF,'YXZ'))
 function mark(r,arm){
    const s=r.shifting
    const {palm,boom}=arm
    const t=s.release?time-s.release:-1
    const move=t<0?0:smooth((t-.267)/.497)
    const free=move>0&&t<.83
    const grab=t<0?0:smooth(t/.291)*smooth((.917-t)/.358)
    boom.localToWorld(catchPoint.set(-.408,0,0))
    bow.worldToLocal(catchPoint)
    // The end of the lashing rides over, then under, the loom.
    // Lift it towards the casks before returning to the grip.
    for(let [i,p]of traces.entries()){
       const at=set[i]
       p.set(at[0],at[1],at[2])
       let u=s.out
       if(i<2||!u)continue
       if(i===2)loose.set(.379,.593,-.873)
       else if(i===3)loose.set(.358,.482,-.816)
       else if(i===4)loose.set(.327,.405,-.783)
       else if(i===5)loose.set(.342,.413,-.737)
       else {
          const w=(i-6)/7
          loose.copy(catchPoint)
          loose.x+=.033*(i-9)
          loose.z+=.079*sin(tau*(w-.612))
          loose.y+=.084*cos(tau*(w-.612))
          if(i===6)loose.lerp(traces[5],.496)
          if(i>11){
             loose.z+=.021*(i-11)
             loose.y-=.052*(i-11)
          }
       }
       p.lerp(loose,u)
       if(free)p.y+=.365*sin(PI*move)*smooth((i-3)/5)
    }
    hitch.position.copy(traces[10])
    hitch.rotation.set(.167-.308*s.out,.275-.391*s.out,1.544+.046*s.out,'YXZ')
    cord.through((p,u)=>path.getPoint(u,p))
    if(!grab)return
    handAt.copy(traces[10])
    handAt.y+=.011
    bow.localToWorld(handAt)
    boom.worldToLocal(handAt)
    palm.position.lerp(handAt,grab)
    palm.quaternion.slerp(rot.copy(boom.quaternion).invert().multiply(halfTurn),grab)
 }
 function check(r,dt,brake){
    const s=r.shifting??={out:0,roll:0,rush:0,check:0,secured:false,release:0}
    const heave=r.rudder*r.v
    // The hull keeps sliding sideways when Boston turns across the flood.
    s.roll+=(clamp(heave*.237,-.748,.748)-s.roll)*(1-Math.exp(-dt*2.73))
    r.list=s.roll*(brake?.31:.981)+s.out*.121
    if(s.secured)return
    if(s.release){
       s.out=s.start*(1-smooth((time-s.release-.271)/.487))
       if(time-s.release>1.135){s.out=0;s.secured=true}
       return
    }
    s.check=brake?s.check+dt:0
    if(r.gate>=3&&!s.warned&&r.v>1.35){
       s.warned=true
       if(!recentlySaid('pairWrong',57))converse('pairWrong')
    }
    if(r.gate>=3&&s.check>.42&&s.out<.161){
       s.secured=true;s.out=0
       if(!recentlySaid('pairAhead',26))converse('pairAhead')
       return
    }
    // A checked turn or a slow row will keep the lashing in place.
    if(r.gate>=3&&s.rush<.293){
       s.rush=clamp(s.rush+dt*(abs(heave)>.848?1.221:-.131))
    }
    if(s.rush>=.293){
       if(!s.out){
          rustle(1286,.37,.315);impact(147,.288)
          if(!recentlySaid('pairOars',26))converse('pairOars')
       }
       s.out=clamp(s.out+dt*1.185)
       const drag=.074+.217*abs(r.rudder)
       if(r.v>.232)r.v*=Math.exp(-dt*s.out*drag)
       if(s.check>.71)takeIn(s)
    }
 }
 function takeIn(s){
    if(s.release||s.secured)return
    s.release=time;s.start=s.out
    rustle(829,.295,.462);impact(163,.176,.028,.465)
    if(!recentlySaid('pairSet',29))converse('pairSet')
 }
 function reachEnd(r){
    const s=r.shifting
    if(!s||s.release||s.secured||s.out<.748)return
    hitch.getWorldPosition(local)
    reach(local.x,local.y,local.z,.219,()=>takeIn(s))
 }
 return {mark,check,reachEnd}
}
let loadCheck
function trimFreight(r,dt,brake){
 if(!loadCheck)loadCheck=holdFast()
 loadCheck.check(r,dt,brake)
}
function wristAtOar(r,arm,push){
 if(arm.s>0){
    arm.palm.position.set(-.683,0,0)
    arm.palm.rotation.set(.641-arm.boom.rotation.x+.138*(1-push),0,HALF)
    if(r.kind==='cargo')loadCheck.mark(r,arm)
 }else arm.palm.rotation.x=.641-arm.boom.rotation.x+.138*(1-push)
}
