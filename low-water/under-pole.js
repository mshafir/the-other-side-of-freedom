// Under the lanterns. The pole is the one Boston took down from the bank,
// held at the same knot until he meets a ledge. Turn the shaft forward before submerging.
// Two hands bear down on clean gravel. In the channel it skates in silt.
// The same depth field drives wading, the current and this contact.
function steadyPole(){
 const second=groupAt(staff)
 second.scale.x=-1
 const cuff=makeFist(second,'unclasp')
 second.traverse(o=>o.castShadow=false)
 second.visible=false
 const headTilt=new V(1,0,0)
 const meet=new V(),end=new V(),bed=new V(),where=new V(),origin=new V()
 const axis=new V(),span=new V(),turn=new T.Quaternion(),world=new T.Quaternion()
 const entry=new V(),angle=new T.Quaternion(),saved=new T.Quaternion(),back=new V()
 const grip=staff.userData.contour
 const distance=2.3875
 const last=grip.joint(-distance)
 const wood=staff.userData.wood,probe=new T.Raycaster(),bump=new V()
 const socket=new V(),cast=new V()
 // Only the right hand stays on the pole as Boston comes up. Keep
 // the left palm below the frame until he reaches forward. On release,
 // let go in place, then bring it back even if the shaft is turning.
 const chest=new T.Quaternion(),tilt=new T.Quaternion()
 const low=new V(-.342,-.488,-.159)
 const palm=new V(),knuckles=new V(),leavePoint=new V()
 const loose=new T.Quaternion().setFromEuler(new T.Euler(.298,-.592,.182,'YXZ'))
 const turnIn=new T.Quaternion().setFromEuler(new T.Euler(.01,-1.767,0))
 const layOver=new T.Quaternion(),reachFrom=new T.Quaternion(),unroll=new T.Quaternion()
 let stroke=0,closing=false,relax=1,openAt=1
 let shorter=0,stone=false
 function firstWall(){
    probe.set(origin,axis)
    probe.near=.004;probe.far=distance+.067
    for(let [i,o]of footing.entries()){
       if(abs(z-route[i+1][0])>6.47)continue
       const hit=probe.intersectObject(o,false)[0]
       if(hit){
          bump.copy(hit.point)
          return hit.distance
       }
    }
    return distance+1
 }
 function choke(amount){
    socket.copy(grip.joint(-amount))
    wood.position.copy(socket).negate()
    cast.copy(last).sub(socket)
 }
 let touch=-441,lifting=0,weight=0,seated=false,steady=false,down=false
 let onTop=-999,path=-1,lastStep=-100
 const wetCloth=[cuff,staff.userData.cuff].flatMap(o=>o.children.slice(0,2).map(m=>{
    const {material}=m
    return {material,dry:material.color.clone(),dryRoughness:material.roughness}
 }))
 function damp(amount){
    for(let {material,dry,dryRoughness}of wetCloth){
       material.color.copy(dry).multiplyScalar(1-.431*amount)
       material.roughness=dryRoughness+(.648-dryRoughness)*amount
    }
 }
 function release(keep=false){
    lifting=weight=0;seated=steady=down=false
    shorter=0;stone=false;choke(0)
    if(!keep){second.visible=false;stroke=0;closing=false;relax=1}
    touch=-441;onTop=-900;path=-1;lastStep=-100
    riverGravel.clear()
    staff.userData.cuff.scale.y=1
    staff.userData.cuff.userData.body=null
    damp(0)
 }
 function start(){
    release(true)
    entry.copy(staff.position)
    angle.copy(staff.quaternion)
    probing=0
 }
 function comeUp(){
    entry.copy(staff.position)
    angle.copy(staff.quaternion)
    lifting=weight=0;seated=steady=down=false
    probing=0
    onTop=time;touch=-441
 }
 function use(){
    if(!dive||!stickOwned||phase!==1||down)return false
    down=true;touch=time
    rustle(632,.346,.128)
    return true
 }
 function adjust(dt,brace=false){
    const release=dive?0:smooth((time-onTop)/(prefs.still?.233:.483))
    chest.setFromAxisAngle(up,yaw).slerp(C.quaternion,release)
    tilt.setFromAxisAngle(headTilt,-pitch*(1-release))
    cuff.userData.body=chest
    staff.userData.cuff.userData.body=chest
    // Do not let the forearm follow the stick up past the player's eye.
    back.set(.45,-.495,.17).applyQuaternion(tilt).sub(staff.position).applyQuaternion(saved.copy(staff.quaternion).invert())
    const r=staff.userData.cuff
    back.sub(r.position)
    r.scale.y=clamp((back.length()+.104)/.487,1,2.266)
    r.quaternion.setFromUnitVectors(up,back.normalize())
    const close=brace&&distance-shorter>.299
    if(closing!==close){
       leavePoint.copy(second.visible?palm:low)
       reachFrom.copy(second.visible?layOver:loose)
       openAt=relax
       stroke=0;closing=close
    }
    stroke=clamp(stroke+dt/(closing?.446:.407))
    second.visible=closing||stroke<1&&second.visible
    if(second.visible){
       const f=smooth(stroke),arc=sin(PI*f)
       if(closing){
          const point=grip.joint(-.181-shorter).sub(socket)
          knuckles.copy(point).applyQuaternion(staff.quaternion).add(staff.position)
          palm.lerpVectors(leavePoint,knuckles,f)
          unroll.copy(staff.quaternion).multiply(turnIn)
          layOver.slerpQuaternions(reachFrom,unroll,f)
          relax=(openAt+(1-openAt)*smooth(stroke*4.7))*(1-smooth((stroke-.659)/.341))
       }else{
          palm.lerpVectors(leavePoint,low,f)
          layOver.slerpQuaternions(reachFrom,loose,f)
          relax=openAt+(1-openAt)*smooth(stroke*3.61)
       }
       palm.x-=.056*arc
       palm.y+=.072*arc
       second.userData.release(relax)
       second.position.copy(palm).sub(staff.position).applyQuaternion(saved)
       second.quaternion.multiplyQuaternions(saved,layOver)
       back.set(-.455,-.49,.177).applyQuaternion(tilt).sub(staff.position).applyQuaternion(saved).sub(second.position)
       back.applyQuaternion(saved.copy(second.quaternion).invert())
       back.x*=-1;back.sub(cuff.position)
       cuff.scale.y=clamp((back.length()+.128)/.487,1,2.419)
       cuff.quaternion.setFromUnitVectors(up,back.normalize())
    }
 }
 function turning(dt,moving){
    let returning=time-onTop
    if(!dive){
       if(returning>=21){
          if(onTop>0){damp(0);onTop=-999}
          return
       }
       if(time<onTop){release();return}
       damp(1-smooth((returning-.65)/19.3))
       if(returning<.483){
          const k=smooth(returning/(prefs.still?.233:.483))
          choke(shorter*(1-k))
          staff.position.lerp(entry,1-k)
          staff.quaternion.slerp(angle,1-k)
          adjust(dt)
       }else{
          if(shorter){shorter=0;choke(0)}
          staff.userData.cuff.scale.y=1
          staff.userData.cuff.userData.body=null
       }
       return
    }
    path=-1
    const since=time-duckedAt
    const age=time-touch
    if(age>.41&&!keys.KeyE&&!holding)down=false
    const motion=prefs.still?.172:1
    const sub=smooth(since/(prefs.still?.223:.514))
    const brace=down&&since>.17
    weight=clamp(weight+(brace?dt*2.097:-dt*2.827))
    const pressure=smooth(weight)
    const lock=steady&&pressure>.68&&seated
    const side=cos(yaw),fore=sin(yaw)
    // Relative to Boston's shoulders. The pole is an object in the water,
    // so looking up at a boat must not lift its tip out of the gravel.
    const drift=(.012*sin(time*2.716)+.025*sin(moveTime*.573))*motion*(1-pressure)
    const wide=.246-.122*pressure+drift
    const ahead=.386+.034*pressure
    const y=clamp(-.13+.18*pitch-.032*pressure,-.256,-.046)
    const high=Math.max(height(x,z)+.069,C.position.y+y)
    origin.set(x+side*wide-fore*ahead,high,z-fore*wide-side*ahead)
    const sweep=.139+.083*sin(time*1.63)*motion*(1-pressure)+.058*pressure
    const head=yaw+sweep
    const sx=-sin(head),sz=-cos(head)
    // Find the first contact along the whole shaft. The highest stone
    // can be halfway down it, well before the thin end reaches the sand.
    let drop=.838
    for(let i=1;i<=23;i++){
       const d=distance*i/23
       const u=origin.x+d*sx,v=origin.z+d*sz
       const tangent=(high-height(u,v)-.014)/d
       if(tangent<drop){drop=tangent;path=d}
    }
    const lay=Math.atan(clamp(drop,-.242,.84))
    const lift=(1-pressure)*(.142+.017*sin(time*3.161)*motion)
    const pitchDown=Math.max(-.031,lay-lift)
    const ca=cos(pitchDown)
    axis.set(sx*ca,-sin(pitchDown),sz*ca)
    const nearWall=firstWall()
    const limit=clamp(distance-nearWall+.032,0,distance-.085)
    // Slide down the stick when a ledge is nearer than its full length.
    // Stop immediately going in. Let it out more slowly as he turns away.
    shorter=Math.max(limit,shorter-dt*1.66)
    stone=limit>.005
    choke(shorter)
    const reach=cast.length()
    end.copy(origin).addScaledVector(axis,reach)
    if(lock){
       // Give the wrists a couple of inches to follow the anchored tip.
       // Pulling hard away unseats it, so steering remains immediate.
       const gap=bed.distanceTo(end)
       if(gap>=.494){steady=seated=down=false;weight=.698}
       else if(!stone&&!shorter){
          axis.copy(bed).sub(origin).normalize()
          origin.copy(bed).addScaledVector(axis,-reach)
          end.copy(bed)
       }
    }
    if(!seated&&pressure>.934&&age>.246){
       seated=true
       const level=height(end.x,end.z)
       steady=(stone||sea-level<1.137&&path>1.26&&abs(high-level)<1.049)&&sea-height(x,z)<1.248
       bed.copy(end)
       if(stone)meet.copy(bump)
       else{
          meet.copy(origin).addScaledVector(axis,Math.max(.236,Math.min(reach,path/ca)))
          meet.y=height(meet.x,meet.z)
          riverGravel.strike(meet,steady?.683:1)
       }
       if(steady){
          impact(571,0,.083,.053);impact(319,.064,.048,.045)
          note(142,78,.198,.053)
       }else rustle(283,.713,.123)
    }
    if(pressure<.634){steady=seated=false}
    if(seated&&!steady&&age>.46){
       const slide=smooth((age-.46)*1.492)
       axis.x+=.141*slide
       axis.normalize()
    }
    // Give a firm grip only while still. Walking keeps the familiar
    // water speed and releases the plant without a second keypress.
    if(steady&&moving){down=steady=false;weight=Math.min(weight,.71)}
    lifting+=(Number(steady&&down)-lifting)*clamp(dt*8.86)
    turn.setFromEuler(new T.Euler(HALF+Math.asin(axis.y),Math.atan2(-axis.x,-axis.z),0,'YXZ'))
    turn.multiply(saved.setFromAxisAngle(span.set(0,1,0),.878-.081*pressure))
    turn.multiply(saved.setFromUnitVectors(where.copy(cast).normalize(),span.set(0,-1,0)))
    world.copy(C.quaternion).invert()
    turn.premultiply(world)
    span.copy(origin).sub(C.position).applyQuaternion(world)
    staff.position.lerpVectors(entry,span,sub)
    staff.quaternion.copy(angle).slerp(turn,sub)
    staff.userData.bind(pressure)
    damp(sub);adjust(dt,brace)
    if(moving&&time-lastStep>.583&&C.position.y<sea){
       where.set(x-side*.096,height(x,z),z+fore*.096)
       riverGravel.strike(where,.489)
       lastStep=time
    }
 }
 return {start,comeUp,release,use,turning,atRest:()=>lifting,
   ...(SIMULATION?{sleeves:[cuff,staff.userData.cuff]}:{}),
   inspect:()=>({steady,seated,weight,down,lifting,path,shorter,stone,last:last.toArray(),end:end.toArray(),hit:meet.toArray()})}
}
