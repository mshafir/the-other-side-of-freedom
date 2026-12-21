
// A single line advances four pairs of arms. Each carrier receives with
// one hand, catches up with the other, then lets the next person take it.
// Nobody spawns at the well. Before the alarm these are market customers.
const fullLine=[],backLine=[]
for(let k=0;k<4;k++){
 const u=121.16+k*1.227
 fullLine.push([u,61.693+.121*(k%2)])
 backLine.unshift([u,58.298-.086*(k%2)])
}
const twoLines=fullLine.concat(backLine)
const crowdPails=Array.from({length:4},(_,j)=>{
 const bucket=firePail(j)
 S.add(bucket);bucket.visible=false
 return bucket
})
const relayLocals=streetHands.map((g,i)=>({
 g,i,at:twoLines[i],give:i<4,row:i%4,arrived:false,path:[],wait:0
}))
function startRelay(b){
 marketCustomers.stop()
 b.rally=0;b.ready=0;b.chain=0;b.held=null;b.emptying=null;b.passing=null;b.nextPail=0
 for(let h of relayLocals){
    const {g,at}=h
    h.path=footPath(g.x,g.z,...at,7000,free,1,true)
    h.path.push(at)
    h.arrived=false;h.stepOut=false;h.hurry=0;h.offer=0
    h.wait=.28+.089*(h.i%3)+h.path.length*.017
    // Set down burdens to free both arms. Leave them exactly where the
    // person was standing until they come to collect them.
    if(g.load){
       if(g.reclaim){
          // The alarm can resume before a previous evacuation has ended.
          const r=g.reclaim
          if(g.load.parent===S){
             h.drop=r.kit;h.start=h.finish=r.parcel
             h.toFloor=1
             h.backX=r.original[0];h.backZ=r.original[1];h.backYaw=r.yaw
             g.reclaim=null;g.gear.fold.value=0;g.gear.power.value.set(0,0)
             continue
          }
          g.reclaim=g.lifting=null
       }
       h.drop=g.load
       h.backX=g.x;h.backZ=g.z;h.backYaw=g.yaw
       g.group.updateWorldMatrix(true,true)
       S.attach(g.load)
       h.start=g.load.position.clone()
       const side=g.goods==='wood'
       const depth={wood:.092,crate:.112,cord:.073,linen:.116}[g.goods]??.101
       h.finish=h.start.clone()
       h.finish.addScaledVector(new V(sin(g.yaw),0,cos(g.yaw)),side?.188:.041)
       h.finish.y=height(h.finish.x,h.finish.z)+depth
       h.beginRotation=h.drop.quaternion.clone()
       h.finishRotation=new T.Quaternion().setFromAxisAngle(up,g.yaw+(side?.098:0))
       h.toFloor=0
    }
 }
}
function standDown(){
 for(let p of crowdPails)p.visible=false
 for(let h of relayLocals){
    let {g}=h
    g.angle=g.yaw;g.wait=time+.8+.14*h.i;g.trail=[]
    g.gear.power.value.set(0,0)
    if(h.drop){
       if(h.toFloor<.99){
          h.drop.position.copy(h.finish)
          if(h.finishRotation)h.drop.quaternion.copy(h.finishRotation)
       }
       g.gear.fold.value=0;g.lifting=null
       g.reclaim={path:footPath(g.x,g.z,h.backX,h.backZ,7400,free,1,true),kit:h.drop,along:0}
       const r=g.reclaim
       r.original=[h.backX,h.backZ];r.yaw=h.backYaw
       r.path.push(r.original)
       r.parcel=h.finish.clone()
       // Planks and rope are held to one side, a crate is carried in front.
       r.offset=normTurn(Math.atan2(h.finish.x-h.backX,h.finish.z-h.backZ)-h.backYaw)
       h.drop=null
    }
 }
}
// If someone stands on a worker's old mark, find another stance within
// reach of the dropped bundle. Test the last step off the route grid too.
function returnForBundle(g,r){
 const {x:u,z:v}=r.parcel
 const choices=[]
 const clear=(a,b)=>dist(a,b)>.704&&free(a,b)
 function offer(a,b){
    if(!clear(a,b))return
    choices.push([a,b,hypot(g.x-a,g.z-b)+1.21*hypot(a-r.original[0],b-r.original[1])])
 }
 offer(...r.original)
 for(const radius of [.436,.386,.517]){
    for(let k=0;k<12;k++)offer(u+radius*sin(k*PI/6),v+radius*cos(k*PI/6))
 }
 choices.sort((a,b)=>a[2]-b[2])
 for(const [a,b] of choices){
    const route=footPath(g.x,g.z,a,b,2900,clear,1,true)
    if(!route.length)continue
    const [endX,endZ]=route.at(-1)
    if(hypot(endX-a,endZ-b)>1.53)continue
    let ok=true
    for(let i=1;i<12&&ok;i++)ok=clear(endX+(a-endX)*i/12,endZ+(b-endZ)*i/12)
    if(!ok)continue
    route.push([a,b])
    r.path=route
    return true
 }
 return false
}
// Returning workers bend to collect their own load. They are still
// available to speak with, including the cabinetmaker's recollection.
function collectGear(g,dt){
 const r=g.reclaim
 const pair=r.path[0]
 if(pair){
   if(g===activeFace||time<g.gaze||time<g.wait)return false
   // Standing in the middle of a line must not make both returning
   // porters wait forever. Detour around the visitor on the same surface.
   const other=dist(g.x,g.z),near=dist(...pair)
   if(near<.699&&near<other){
      if(time>(r.tried??0)){
         r.tried=time+.739
         returnForBundle(g,r)
      }
      return false
   }
   const last=r.path.length===1
   const distance=hypot(g.x-pair[0],g.z-pair[1])
   if(distance<(last?.021:.173))r.path.shift()
   else if(movePerson(g,...pair,1.237,dt,last?.017:.06))return true
   else r.path.shift()
   return false
 }
 if(!r.along){
   const dx=r.parcel.x-g.x,dz=r.parcel.z-g.z
   if(hypot(dx,dz)>.57){
      if(time>(r.tried??0)){r.tried=time+.739;returnForBundle(g,r)}
      return false
   }
   r.turn=normTurn(Math.atan2(dx,dz)-r.offset)
   if(abs(normTurn(g.yaw-r.turn))>.037)return false
 }
 r.along+=dt
 const t=takenUp(r)
 const bend=smooth(r.along/.539)*(1-smooth(t))
 g.gear.fold.value=bend
 if(r.kit.parent===S){
    const grasp=smooth((r.along-.287)/.282)
    onGround(g,r.kit,grasp)
    if(r.along>=.598){
       g.group.attach(r.kit)
       r.from=r.kit.position.clone()
       r.orientation=r.kit.quaternion.clone()
       g.lifting=kit=>{
          const low=1-cos(HALF*g.gear.fold.value)
          kit.position.lerp(r.from,low)
          kit.quaternion.slerp(r.orientation,smooth(1-takenUp(r)))
       }
    }
 }
 if(r.along>1.372){
    g.lifting=null;g.reclaim=null
 }
 return false
}
function takenUp(r){return clamp((r.along-.598)/.773)}
const liftPoint=new V(),liftRotation=new T.Quaternion()
function onGround(g,kit,amount){
   g.group.worldToLocal(liftPoint.copy(kit.position))
   liftRotation.copy(g.group.quaternion).invert().multiply(kit.quaternion)
   g.takeWeight(liftPoint,liftRotation,amount)
}
function aimLoad(h,parcel,t,hand,amount){
 const {g}=h
 const p=parcel.position
 const dx=p.x-g.x,dz=p.z-g.z,h0=p.y-g.group.position.y
 const ax=cos(g.yaw)*dx-sin(g.yaw)*dz,az=sin(g.yaw)*dx+cos(g.yaw)*dz
 const safe=(hand?-.038:.038)*smooth((.41-abs(t-.52))/.26)
 const at=new V(ax+safe,h0,az)
 g.gear.grip(hand,at,amount,.912,-.347,.289)
}
// Let the people on the ends take one stride to meet the player.
// Otherwise they would either have to throw their buckets, or trade
// them on unnaturally long straight arms.
function meetPlayer(h,b,dt,part,returning){
 const [u,v]=h.at,g=h.g
 const dx=x-u,dz=z-v,span=Math.max(.001,hypot(dx,dz))
 const nx=dx/span,nz=dz/span
 // One step when Boston comes up to the line. If he reaches early,
 // finish the last half-step before putting weight in his hand.
 const giving=!returning&&b.taking
 const passing=returning&&b.toLine!=null&&b.pass<.39
 const distance=Math.min(giving||passing?2.835:1.665,Math.max(0,span-1.029))*part
 const a=u+nx*distance,c=v+nz*distance
 const d=hypot(a-g.x,c-g.z)
 const k=Math.min(1,dt*2.379/(d+.001))
 if(d>.002)g.step+=g.pace.direct((a-g.x)*k,(c-g.z)*k,g.yaw,dt)
 g.x+=(a-g.x)*k;g.z+=(c-g.z)*k
 h.stepOut=d*k>dt*.31
 h.turned=Math.atan2(dx,dz)
 const px=x-g.x,pz=z-g.z,r=Math.max(.001,hypot(px,pz))
 const reach=Math.min(.536,r*.492)/r
 const contact=returning?bucketPost:(giving?b.held:b.passing)?.position
 if(contact){
   if(returning)relayPoint(false,0,contact)
   const target=new V(g.x+px*reach,underfoot(g.x,g.z)+clamp(C.position.y-underfoot(g.x,g.z)-.264,.938,1.315),g.z+pz*reach)
   contact.lerp(target,part)
 }
}
function reaching(h,b,dt){
 const {g,i,give,row,at:[u,v]}=h
 const delay=h.wait
 if(!h.arrived){
    let walk=false
    h.wait-=dt
    if(h.drop&&h.toFloor<1){
       h.toFloor=clamp(h.toFloor+dt/1.384)
       const stoop=smooth(h.toFloor/.548)
       g.gear.fold.value=stoop*(1-smooth((h.toFloor-.618)/.382))
       h.drop.position.lerpVectors(h.start,h.finish,1-cos(HALF*stoop))
       h.drop.quaternion.slerpQuaternions(h.beginRotation,h.finishRotation,stoop)
       onGround(g,h.drop,1-smooth((h.toFloor-.57)/.196))
    }
    if(h.wait<=0&&(!h.drop||h.toFloor>=1)){
       while(h.path.length&&hypot(g.x-h.path[0][0],g.z-h.path[0][1])<.121)h.path.shift()
       let next=h.path[0]
       if(next)walk=movePerson(g,next[0],next[1],3.367,dt)
       if(next&&!walk&&h.path.length>1)h.path.shift()
       if(!next||b.rally>14)h.arrived=true
    }
    if(!h.arrived){
      g.group.position.set(g.x,underfoot(g.x,g.z)-.016,g.z);g.group.rotation.y=g.yaw
      h.hurry=clamp((h.hurry||0)+(walk?4.5:-4.6)*dt)
      if(walk||h.hurry)g.gear.runArms(g.step,.844*smooth(h.hurry))
      g.pace(g.step,walk?1.04:0,0,g===activeFace,walk?.463:h.wait<0?.16:.451,null,voiceShape,-.69*(g.gear.fold?.value||0))
      return
    }
 }
 let parcel=give?b.passing:b.emptying
 let meet=0
 if(give&&row===3){
    if(b.held&&(b.taking||time-b.lift<.354)){
       parcel=b.held
       meet=1-smooth((time-b.lift)/.354)
    }else if(parcel)meet=smooth((parcel.progress-3.34)/.487)
    // If already carrying a full one, Perry holds the next bucket until
    // Hannah gets the empty. Leave a clear passage for Boston.
    if(b.held&&parcel!==b.held)meet=0
    // A full pail can already be waiting when the empty is returned.
    // Allow time to swivel and extend it in that case too.
    h.offer+=clamp(meet-h.offer,-dt*3.473,dt*3.284)
    meet=h.offer
    meetPlayer(h,b,dt,meet,false)
 }else if(!give&&row===0){
    if(b.held&&b.thrown&&!b.emptying){
       meet=smooth((time-b.fling-.133)/.421)
       if(b.toLine!=null)parcel=b.held
    }else if(b.emptying)meet=1-smooth(b.emptying.progress/.671)
    meetPlayer(h,b,dt,meet,true)
 }else{g.x=u;g.z=v}
 const t=parcel?(parcel===b.held&&!give?0:parcel.progress-row):-2
 const moving=parcel&&t>-.349&&t<1.24
 const forward=give?PI:0
 // Keep looking up the line while the next pail is approaching.
 // A last-second half-turn was outrunning the hand carrying the bail.
 const receiving=parcel&&t<=-.349
 let turn=moving?.471-.942*smooth((t+.126)/1.252):receiving?.48:.253*sin(i*2.532+time*.76)+.16*cos(i*4.173+time*.363)
 if(!moving&&!receiving&&(row===3&&give||row===0&&!give))turn=clamp(normTurn(Math.atan2(x-u,z-v)-forward),-.663,.663)
 if(!moving&&row===3&&!give)turn=.388
 if(give&&row===3&&t>.552)turn+=(-.653-turn)*smooth((t-.552)/.316)
 if(meet)turn+=normTurn(h.turned-(turn+forward))*meet
 g.yaw+=clamp(normTurn(forward+turn-g.yaw),-dt*4.7,dt*4.7)
 g.group.position.set(g.x,underfoot(g.x,g.z)-.017,g.z)
 g.group.rotation.set(0,g.yaw,0)
 // At the near end Hannah takes a backward step as she swings
 // round. A straight line from Boston's grip to Beth cuts through
 // Hannah's waist. Carry the bail round her apron, then hand over.
 if(!give&&row===0&&parcel===b.emptying&&parcel&&t<.838){
    const c=cos(g.yaw),s=sin(g.yaw)
    const p=parcel.position
    const depth=(p.x-g.x)*s+(p.z-g.z)*c
    const near=.328-depth
    const arc=.5*(near+hypot(near,.064))*smooth(t/.31)*(1-smooth((t-.631)/.207))
    p.x+=s*arc;p.z+=c*arc
 }
 const watch=activeFace===g||!moving&&(row===3&&give||row===0&&!give)
 let head=moving&&t<.874?turn:watch?normTurn(Math.atan2(x-u,z-v)-g.yaw):moving?turn:(give?-1:1)*(.344+.182*sin(time*1.74+i))
 g.gear.power.value.set(0,0)
 if(meet>0)head+=normTurn(Math.atan2(x-g.x,z-g.z)-g.yaw-head)*meet
 if(!give&&row===0&&!parcel&&b.held&&b.thrown){
    // Lift a hand to call for the empty when the throw has landed.
    const ask=meet*.86
    g.gear.grip(0,new V(.146,1.181,.477),ask,.928,-.174,-.224)
 }
 const lean=moving?.31+.184*cos(t*tau):.163+.103*sin(time*2.089+i)
 g.pace(g.step,h.stepOut?.881:0,head,activeFace===g,lean)
 if(moving){
    const k=b.held===parcel?give?1-smooth((time-b.lift)/.131):smooth(b.pass*3.041):1
    const into=smooth((t+.199)*4.908)
    const out=1-smooth((t-.941)*5.166)
    const ready=into*out*k
    if(parcel===b.held&&!give)parcel={position:bucketPost}
    if(h.i===7)aimLoad(h,parcel,t,0,ready*(1-smooth((t-.59)/.379)))
    else{
       const change=!give&&row===0?.469:.551
       aimLoad(h,parcel,t,0,ready*(1-smooth((t-change)*5.771)))
       aimLoad(h,parcel,t,1,ready*smooth((t-.263)*5.762))
    }
 }
}
function relayPoint(give,progress,p){
 const q=clamp(progress,0,4)
 const t=q%1
 const right=give?1:-1,along=Math.min(3,Math.floor(q))
 const x=121.16+(give?q-.5:3.5-q)*1.227
 const arc=.111*sin(PI*t)**2
 const z=give?61.445-arc:58.553+arc
 const y=height(x,z)+1.11+.086*cos(tau*t)
 const start=give?1-smooth(q*1.519):smooth((q-3.427)*1.76)
 p.set(x+start*.352,give?y-start*.087:y-start*.23,z-.112*right*start)
 return p
}
function carryPail(parcel,b,give,dt){
   const old=parcel.progress
   // A player at the end of Hannah's reach leaves her an extra
   // step to take. Let her turn with the handle before passing it.
   let rate=give?1.242:1.476
   if(!give&&old<.861){
      if(!old||b.extraStep==null){
         const p=b.handedOff,post=relayPoint(false,0,liftPoint)
         b.extraStep=smooth((hypot(p.x-post.x,p.z-post.z)-.666)/1.223)
      }
      rate-=.408*b.extraStep*(1-smooth((old-.624)/.237))
   }
   parcel.progress=Math.min(give?3.879:4,old+dt*rate)
   relayPoint(give,parcel.progress,parcel.position)
   if(!give&&parcel.progress<.816)parcel.position.lerp(b.handedOff,1-smooth(parcel.progress/.816))
   const swing=.167*sin(PI*parcel.progress)+.043*cos(time*2.8)
   parcel.rotation.set(.083*sin(time*2.27),.372*sin(time*1.227),swing)
   parcel.water.rotation.z=-swing*.79
   if(Math.floor(old)<Math.floor(parcel.progress)){
      cue('creak',.069,soundPlace(parcel.position.x,parcel.position.z),1.278)
      if(give)cue(alternateCue('drip',5),.062,soundPlace(parcel.position.x,parcel.position.z),.937)
   }
   if(!give&&parcel.progress>=4){
      parcel.visible=false;b.emptying=null
   }
}
function passItAlong(b,dt){
 b.rally+=dt
 if(b.ready){
    b.chain+=dt
    if(!b.passing&&b.nextPail<time&&!b.stopping){
       const parcel=crowdPails[b.round%crowdPails.length]
       if(parcel!==b.held&&parcel!==b.emptying){
          b.round++
          b.passing=parcel
          parcel.progress=0;parcel.visible=parcel.water.visible=true
          cue(alternateCue('splash',5),.198,soundPlace(121,60),.961)
       }
    }
    for(let give of [true,false]){
       const parcel=give?b.passing:b.emptying
       if(!parcel)continue
       carryPail(parcel,b,give,dt)
    }
 }
 for(let h of relayLocals)reaching(h,b,dt)
 if(!b.ready&&relayLocals.every(s=>s.arrived))b.ready=time
}
function recoverableLoad(g){
 return !!g.burden&&g.load.parent===g.group
}
