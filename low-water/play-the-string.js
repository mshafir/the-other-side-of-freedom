// Actor and prop contacts in the front room. The bow runs across the
// strings, its stick and frog following the same stroke as the samples.
function redHouseDance(room,kit,J,P,heels,walk,face){
 const {a,b,y}=twoFeet
 const {body,bow,hold,pin,tinAt}=kit
 const fist=tableArm(room,'grip',true),palm=tableArm(room,'palm')
 const tapMark=softSpot(room,1.575,-2.094,.346,.429,.813,.612)
 const cupMark=softSpot(room,tinAt.x-.032,tinAt.z-.206,.272,.415,.813,.511)
 const from=body.position.clone(),fromQ=body.quaternion.clone()
 const frog=bow.position.clone(),frogQ=bow.quaternion.clone()
 const delivery=new V(),place=new V(),local=new V(),app=new V(),point=new V(),goal=new V(),elbow=new V()
 const turn=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion(),inv=new T.Quaternion(),rest=new T.Quaternion()
 const between=new V()
 tapMark.visible=cupMark.visible=false
 let tilt=0,stopped=0,rosin=.57,fill=0,tuningReach=0
 const dance=parlourSteps(P,J,heels)
 // Keep a crisp, separate dark patch under the planted shoe by
 // the fire. Move the shadow with the shoe and soften it on lift.
 const marks=Array.from({length:4},()=>softSpot(room,0,0,.317,.466,.006))
 for(let k of marks)k.visible=false
 function shading(person,plan,first,on){
    const legs=standingLegs.get(person.model)
    for(let i=0;i<2;i++){
       const mark=marks[first+i]
       mark.visible=on>.022
       if(!mark.visible)continue
       const shoe=plan.shoe[i],leg=legs[i],h=person.h
       const u=shoe.x*h,v=shoe.z*h
       const delta=h*.5*(leg.toe-leg.heel)
       const turn=person.yaw+shoe.roll
       const high=clamp((shoe.y-.06*shoe.pitch)*14)
       mark.position.set(person.x-a+u*sin(person.yaw)-v*cos(person.yaw)+delta*sin(turn),
          .006,person.z-b+u*cos(person.yaw)+v*sin(person.yaw)+delta*cos(turn))
       mark.rotation.set(-HALF,turn,0,'YXZ')
       mark.material.opacity=on*(.776-.602*high)
       mark.scale.set(.317+.11*high,.493+.113*high,1)
    }
 }
 function home(turned=false){
    kit.putDown()
    for(let m of marks)m.visible=false
    tapMark.visible=cupMark.visible=false
    kit.turnCup(turned?1:0)
    woodBeat.reset();tinBeat.reset()
    fist.off();palm.off()
    for(let k of heels)k.value.set(0,0,0,0)
    for(let g of [J,P]){
       if(g.gear.fold)g.gear.fold.value=0
       for(let i=0;i<2;i++)g.gear.grip(i,app,0)
       g.group.rotation.z=0
    }
    tilt=0;dance.reset();stopped=0
    rosin=.57;fill=0;tuningReach=0
 }
 function play(dt,t,amount,depart,tuning,music,spin){
    const beat=music?.beat||0
    const foot=(beat/(music?.bar||2))%1
    const rhythm=music&&!music.ready?1:0
    const pulse=Math.exp(-foot*11.84)
    fill+=clamp((rhythm-fill)*dt*6,-dt*4,dt*4)
    const meet=music?.stroke
    let bowing=0
    if(meet&&rhythm){
       const prop=clamp((music.elapsed-meet.at)/Math.max(meet.length,.055))
       const n=prop*.724+.276*smooth(prop)
       rosin=meet.from+(meet.to-meet.from)*n
       bowing=sin(n*PI)
       // Roll on to the several strings. Little coordinated motions of
       // bow, hand, head and shoe read better than a bob of the whole mesh.
       const angle=meet.key>=76?-.184:meet.key>=69?.002:.152
       tilt+=clamp(angle-tilt,-dt*3.19,dt*3.19)
       const fret=meet.key-(meet.key>=76?76:meet.key>=69?69:62)
       stopped+=clamp(fret-stopped,-dt*63,dt*63)
    }else{
       tilt+=(-.096-tilt)*clamp(dt*3.61)
       rosin+=(.49-rosin)*clamp(dt*3.68)
    }
    const lift=smooth((t-2.31)/1.284)*(1-depart)
    const readiness=amount*(1-depart)
    const stand=smooth((t-3.053)/1.317)*(1-smooth(depart*1.178))
    const swinging=fill*(.681*sin(PI*beat)+.27*cos(beat*PI*.5))
    const heading=3.151+.431*stand
    const u=1.605+.137*stand
    const v=-1.464+stand*.953
    const pre=J.yaw,wasX=J.x,wasZ=J.z,wasStep=J.step
    const carrying=walk(J,a+u,b+v,1.862,dt)
    if(t>1.631){
       J.yaw=pre+clamp(normTurn(heading-pre),-dt*3.429,dt*3.429)
       if(carrying)J.step=wasStep+J.pace.direct(J.x-wasX,J.z-wasZ,J.yaw,dt)
    }
    const bending=clamp(smooth((t-1.685)/.649)-smooth((t-2.437)/.624)+depart*(1-depart)*3.4)
    if(J.gear.fold)J.gear.fold.value=.415*bending
    goal.set(J.x+sin(heading),0,J.z+cos(heading))
    if(!carrying&&fill>.001)dance.mark(fill,beat,music?.bar||2,swinging)
    face(J,dt,carrying,false,goal,.115+bending*.86+.224*lift+.114*pulse*fill)
    shading(J,dance.still,0,carrying?0:fill)
    J.group.rotation.z=0
    const position=J.group.position
    const angle=J.group.quaternion
    inv.copy(angle).invert()
    delivery.set(position.x-a,position.y-y,position.z-b)
    const motion=.008*swinging+.0034*sin(4.118*t)
    const height=1.183+.164*readiness+.011*pulse*fill+motion
    place.set(.071,height,.091+.116*(1-readiness)).applyQuaternion(angle).add(delivery)
    place.y+=.078*sin(PI*lift)
    const rot=-.747-.09*(1-readiness)+.039*swinging
    q.setFromEuler(turn.set(.356+.037*cos(t*2.17),rot,-.166+.096*readiness+.021*swinging,'YXZ'))
    q.premultiply(angle)
    body.position.lerpVectors(from,place,lift)
    body.quaternion.slerpQuaternions(fromQ,q,lift)
    kit.under.visible=lift<.23
    kit.under.material.opacity=clamp(1-lift*4.392)*.717
    // Express the bow in the local frame of the moving fiddle. Rotate
    // around the contact before sliding along it.
    // Jasper keeps the frog between his fingers to try the three open
    // strings. Tilt the hair clear and bring it along with the wrist.
    tuningReach=clamp(tuningReach+(tuning!=null?1:-1)*dt*2.851)
    const test=smooth(tuningReach)
    const since=tuning==null||tuning<0?-1:tuning-.352*Math.min(2,Math.floor(tuning/.352))
    const pluck=smooth(since/.041)*(1-smooth((since-.041)/.138))
    rest.setFromEuler(turn.set(tilt+.289*test,.011+.023*bowing-.224*test,-.006,'YXZ'))
    const distance=(.106+.337*rosin)*(1-test)+(.066-.021*pluck)*test
    local.set(0,.006+.077*(1-readiness)+.054*test,distance).applyQuaternion(rest).add(pin)
    local.x+=.033+.018*bowing
    const clasp=smooth((t-2.284)/1.166)*(1-smooth(depart))
    // Get the original world position of the frog, then invert the
    // current fiddle pose so it doesn't drift off the table at pickup.
    q.copy(body.quaternion).invert()
    between.copy(frog).applyQuaternion(fromQ).add(from).sub(body.position).applyQuaternion(q)
    bow.position.lerpVectors(between,local,clasp)
    bow.quaternion.copy(q).multiply(fromQ).multiply(frogQ).slerp(rest,clasp)
    const take=smooth((t-1.732)/.624)*(1-smooth((depart-.47)/.53))
    const inHand=(index,p,tip,sag,side)=>{
       app.copy(p).applyQuaternion(body.quaternion).add(body.position)
          .sub(delivery).applyQuaternion(inv)
       const preparing=1-lift
       J.gear.grip(index,app,take,tip+(1-tip)*preparing,sag-(sag+.639)*preparing,side*lift)
    }
    point.copy(hold)
    point.y-=.013
    point.x-=.013*stopped*fill
    inHand(0,point,.239,.794,-.413)
    point.set(0,.013,0).applyQuaternion(bow.quaternion).add(bow.position)
    inHand(1,point,.623,.239,.528)
    // Cilla steps out so the musician can take the spot beside the
    // table. Turn on the planted foot. A pair of cup taps asks for a
    // full turn on her next step.
    const moving=fill*(1-depart)
    let shift=0,tw=0
    P.group.visible=true
    if(t<2.44){
       const px=t<1.2?-1.176:-.609,pz=t<1.2?-.407:.31
       goal.set(a+1.184,0,b-2.163)
       const stroll=walk(P,a+px,b+pz,1.32,dt)
       face(P,dt,stroll,true,goal,.029)
    }else{
       const mark=dance.play(dt,t,music,spin,moving)
       shift=mark.phase;tw=mark.arc
    }
    shading(P,dance.feet,2,moving)
    for(let j=0;j<2;j++){
       const s=j?-1:1
       app.set(s*(.367+.071*swinging+.082*tw),.767+.096*tw+.038*shift*s,.136+.066*shift*s)
       P.gear.grip(j,app,moving*.947,.212,-.356,.678)
    }
 }
 const lap=new V()
 // Keep the beat on the press. The hand travels the last inch or so
 // during the attack. Fast double taps start from the current rebound.
 function stroke(span){
    let at=-48,start=1
    function height(age){
       if(age<.043)return start*(1-smooth(age/.043))
       const u=clamp((age-.058)/span)
       if(u<.49)return 1.528*smooth(u/.49)
       return 1.528-.528*smooth((u-.49)/.51)
    }
    return {
       reset(){at=-48;start=1},
       sample(stamp){
          if(stamp!==at){start=height(stamp-at);at=stamp}
          return height(time-at)
       }
    }
 }
 const woodBeat=stroke(.263),tinBeat=stroke(.292)
 const takeTin=new T.Quaternion().setFromEuler(new T.Euler(.048,PI+.118,.267,'YXZ'))
 const forward=new V(0,0,1),wristAngle=new T.Euler()
 function table(t,turn,wood,cup,leaving,grip=0){
    const rr=tinBeat.sample(cup),lr=woodBeat.sample(wood)
    const ring=clamp((time-cup-.066)/.271)
    kit.turnCup(turn,(1-grip)*(1-smooth(ring))*sin(23*ring)*.66)
    const rightOn=smooth((t-.922)/.531)*(1-smooth(leaving/.362))
    const leftOn=smooth((t-1.094)/.54)*(1-smooth((leaving-.066)/.379))
    cupMark.visible=rightOn>.622
    tapMark.visible=leftOn>.622
    if(!rightOn&&!leftOn){palm.off();fist.off();return}
    // The shoulders are behind the rim. Anchor the cuffs to elbows even
    // when the player looks down. Both hands reach real things on the
    // table, so the impacts continue to work with a free cursor.
    point.set(1.504+.004*lr,.8573+(.039+.003*cos(t*2.14))*lr,-1.94-.017*lr)
    tapMark.material.opacity=(.654-.179*lr)*smooth((leftOn-.622)/.378)
    cupMark.material.opacity=(.524-.138*rr)*smooth((rightOn-.622)/.378)
    if(leftOn){
       point.lerp(belowFrame(room,lap,-1),1-leftOn)
       point.y+=.091*sin(PI*leftOn)
       fist.show(point,-.149+.113*lr,PI-.228,-1.249-.081*lr,elbow.set(1.57,.871,-2.394))
    }else fist.off()
    if(rightOn){
       point.set(tinAt.x-.051+.003*rr,tinAt.y+.1096+.032*rr,tinAt.z-.108-.014*rr)
       q.setFromEuler(wristAngle.set(-.151+.094*rr,PI+.216,1.533,'YXZ'))
       if(grip){
          // The thumb and index finger meet the near side of the
          // tin. Keep those two contacts fixed all the way through
          // the half-turn, then withdraw clear of the overturned rim.
          inv.setFromAxisAngle(forward,-PI*turn)
          goal.set(-.0625,.0384,-.05526).applyQuaternion(inv).add(kit.cup.position)
          point.lerp(goal,grip)
          const arc=sin(PI*grip)
          point.x+=.044*arc*(2*turn-1)
          point.y+=.046*arc
          point.z-=.047*arc
          q.slerp(inv.multiply(takeTin),grip)
       }
       point.lerp(belowFrame(room,lap,1),1-rightOn)
       point.y+=.091*sin(PI*rightOn)
       palm.show(point,q,0,0,elbow.set(.806+.141*turn*grip,.898+.08*grip,-2.431))
    }else palm.off()
 }
 return {home,play,table}
}
