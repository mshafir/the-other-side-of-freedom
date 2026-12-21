
// There is no errand for the front step. The board tips when Boston puts
// his weight on it. He can keep going, look under it, or do something about
// it. Outside the activity the very same nail, tools and shims stay put.
const crookedStep=(()=>{
 const saved=seed
 seed=916642
 const {x:u,z:v,len,lip,level,drop}=places.lease.stoop
 const span=lip-.113
 const U=u+span,Y=level-drop,Z=v+len+.175
 const {stock,rail,pack}=makeCabinetStock()
 const {oak,walnut,deep,iron,edge,ash}=stock
 const base=groupAt(S,U,Y,Z)
 const still=groupAt(base),top=groupAt(base)
 const dark=new T.MeshStandardMaterial({color:0x342320,roughness:.792})
 const wrought=new T.MeshStandardMaterial({color:0x473934,metalness:.285,roughness:.571})
 const tread=stock.walnut.clone()
 tread.color.setHex(0x926547)
 tread.emissiveIntensity=.059
 tread.normalScale.set(.711,.711)
 function wear(piece,y=.02,z0=.076,z1=.686){
    const g=piece.geometry
    const uv=g.attributes.uv,p=g.attributes.position
    for(let i=0;i<p.count;i++){
       const a=p.getZ(i),b=p.getX(i)
       uv.setXY(i,y+.109*(a+.5)+.021*(p.getY(i)-.5),z0+(z1-z0)*(.5-b))
    }
 }
 const end=deep.clone()
 end.color.setHex(0xae7954)
 // The left end is firmly spiked down. The right bearer is short by
 // the thickness of a finger. Leave a daylight gap over its shoulder.
 rail(still,deep,-span,-.141,.071,lip*2-.017,.084,.098)
 rail(still,walnut,-span,-.129,-.137,lip*2-.08,.094,.047)
 for(let k of [-1,1]){
    const X=(k-1)*span
    rail(still,end,X,k>0?-.179:-.167,0,.14,.172,.361)
    rail(still,deep,X,k>0?-.104:-.085,.162,.142,.012,.042)
    for(let dx of [-.057,.057])rail(still,iron,X+dx,-.141,.181,.003,.046,.004)
 }
 wear(rail(top,tread,-span,-.038,0,lip*2+.064,.076,.36),.317,.978,.059)
 for(let d of [-.171,.17]){
    rail(top,end,-span,-.002,d,lip*2+.065,.006,.014)
    rail(top,deep,-span,-.068,d,lip*2+.064,.011,.016)
 }
 for(let i=0;i<25;i++){
    const x=.119+j(.016)
    const z=j(.163)
    rail(top,i%4?deep:edge,x,.00028,z,.031+rand()*.041,.00086,.00067+rand()*.0015).rotation.y=.032*j(2)
 }
 for(let y of [-.009,-.062]){
    rail(top,deep,.144,y,0,.003,.008,.359)
 }
 for(let x of [-span*2,-.001])for(let z of [-.104,.091]){
    if(z>0&&x>-.154)continue
    rail(top,wrought,x,.002,z,.019,.005,.017).rotation.y=-.142
    rail(top,iron,x,.005,z+.003,.016,.002,.009)
 }
 for(let i=0;i<15;i++){
    const t=rand()
    const c=t<.215?dark:t<.56?edge:end
    rail(top,c,rand()*.189-.056,.00023,.091+.013*j(1),.027+rand()*.061,.00051,.0006+rand()*.001).rotation.y=.112*j(1)
 }
 rail(top,dark,0,.0002,.092,.008,.001,.008)
 pack(still,walnut,deep,end,iron);pack(top,tread,deep,end,iron,wrought,dark,edge)
 const nail=groupAt(base)
 const stem=groupAt(nail)
 rail(stem,wrought,0,-.043,0,.0053,.091,.0052)
 rail(stem,iron,0,-.098,.0001,.0037,.019,.0037)
 rail(stem,dark,.0069,-.008,0,.0059,.024,.007).rotation.z=-.658
 rail(stem,wrought,.013,.002,0,.0171,.0064,.0155).rotation.z=.06
 rail(stem,rubbedYard,.012,.0053,-.0007,.012,.0015,.0139).rotation.z=.064
 pack(stem,wrought,iron,dark)
 const hammer=groupAt(base)
 clawHammer(hammer)
 const head=groupAt(hammer,0,.261,0)
 const hammerRest=new V(-.215,.036,.045)
 const flat=new T.Quaternion().setFromEuler(new T.Euler(.017,PI+.057,-HALF,'YXZ'))
 const scraps=[]
 for(let [index,tone,thick,dx,v0,a] of [
    [0,ash,.021,-.242,-.322,.221],
    [1,oak,.024,-.081,-.321,-.138],
    [2,walnut,.056,-.396,-.341,-.077]
 ]){
    const item=groupAt(base)
    // Thin at its leading edge. Each wedge has a knot or a few narrow
    // growth rings on the end grain, visible even in raking light.
    const taper=(m,x,y,w,h,xb=.23)=>{
       const piece=rail(item,m,x,y,0,w,h,.215)
       const p=piece.geometry.attributes.position
       for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(.5+xb*.5+p.getZ(i)*(1-xb)))
    }
    taper(tone,0,0,.082,thick,index===2?.579:.237)
    for(let i=0;i<3;i++){
       rail(item,i===1?edge:deep,-.003,.102*thick*(i-1),.108,.074,.0007,.001).rotation.z=(i-1)*.021
    }
    for(let k of [-1,1])rail(item,end,k*.036,0,.108,.001,thick*.678,.001)
    if(index===1){
       rail(item,dark,0,.011,.065,.081,.00093,.004).rotation.y=.022
       rail(item,dark,.0414,-.0003,.065,.0014,.02,.004)
       rail(item,dark,-.0414,-.0003,.065,.0014,.02,.004)
    }
    pack(item,tone,edge,deep,end,dark)
    const rest=new V(dx,drop+thick*.5+.006,v0)
    const pose=new T.Quaternion().setFromEuler(new T.Euler(-(thick*.5-.003)/.215,a,0,'YXZ'))
    item.position.copy(rest);item.quaternion.copy(pose)
    scraps.push({index,item,rest,pose,thick})
 }
 const brick=groupAt(base)
 const brickClay=new T.MeshStandardMaterial({color:0x9d583d,map:texture('brick_wall_04Diffuse'),roughness:.913})
 const mortar=new T.MeshStandardMaterial({color:0x97846c,map:texture('rock_face_03Diffuse'),roughness:.823})
 const bridge=new V(-.521,drop+.026,-.327)
 for(let i=0;i<3;i++)rail(brick,brickClay,-.033*i,0,.003*i,.041,.048-i*.004,.089+i*.008).rotation.y=-.037*i
 for(let i=0;i<66;i++){
    let m=.0032+.007*rand(),a=rand()*.096
    bit(brick,rock,i%4?mortar:dark,-a+.014,.022+j(.002),j(.043),m*1.422,m*.63,m).rotation.y=i*.63
 }
 pack(brick,brickClay,mortar,dark)
 const grip=tableArm(base),palm=tableArm(base,'pinch'),left=tableArm(base,'pinch',true)
 const chipShadow=softSpot(base,bridge.x-.029,-.324,.131,.152,drop+.001,.52)
 const nailShadow=softSpot(base,.025,.092,.066,.039,.0018,.574)
 const toolShadow=softSpot(base,-.466,.046,.145,.23,.002,.746)
 const shims=groupAt(base)
 for(let q of scraps){
    const t=softSpot(shims,q.rest.x,q.rest.z,.12,.245,drop+.0017,.59)
    t.rotateZ(q.item.rotation.y);q.shade=t
 }
 const hole=new V(.013,.044,.091)
 const target=new V(.021,-.081,.185)
 const empty={}
 const work=()=>journey.comments.silver?.tread||empty
 const keep=()=>silverStory().tread??={}
 const loose=()=>!work().fixed
 function stoneDown(){
    brick.position.copy(bridge);brick.rotation.set(0,.113,0)
    chipShadow.visible=true
 }
 function hammerDown(){
    hammer.position.copy(hammerRest)
    hammer.quaternion.copy(flat)
    toolShadow.visible=true
    grip.off()
 }
 function board(raise=0){
    top.rotation.z=raise/(2*span)
    top.position.y=raise
    nailShadow.position.y=.0013+raise
 }
 function nailHome(){
    nailShadow.visible=false
    nail.position.set(-.132,.005,-.046)
    nail.rotation.set(-HALF,1.038,0,'YXZ')
 }
 function atRest(t,raise=0){
    if(t.removed)nailHome()
    else{
       nailShadow.visible=true
       nail.position.set(0,(t.raised?.084:.039)+raise,.091)
       nail.rotation.set(0,-.085,-.018)
    }
    board(raise)
    for(const q of scraps){
       const {item,pose,index,rest,shade}=q
       if(index===1&&t.fit){
          item.position.copy(target)
          item.position.z+=.029-.099*(t.fixed?1:t.drive||0)
          item.rotation.set(.013,0,0)
          shade.visible=false
       }else{
          item.position.copy(rest);item.quaternion.copy(pose)
          shade.visible=true
       }
    }
    left.off();palm.off();hammerDown();stoneDown()
 }
 let on=false,after=-1,weight=0,was=null
 atRest(empty)
 seed=saved
 function walk(dt,moving){
    const story=work(),d=dist(U,Z)
    const active=base.visible=d<58
    if(!active)return
    if(was!==story){atRest(story);was=story;weight=0}
    if(!story.fixed&&d<3.233&&!phase&&!inSaddle()){
       const onto=x>u-.562&&x<U+.174&&abs(z-Z)<.178
       if(!on&&onto){
          cue(story.fit?'thunk':'creak',.217,.317,1.233)
          after=time
       }
       if(on&&!onto){cue('thunk',.113,.126,.894);after=time-.014}
       on=onto
       if((onto||d<1.592&&x>u+.09&&pitch<-.588)&&!activity&&!transition&&started&&!listening()&&!story.warn){
          const t=keep()
          if(!t.removed)t.warn=murmur('stileBoots')
       }
    }else on=false
    const target=story.fixed?0:story.fit?-.004:-.019
    weight+=((on?target:0)-weight)*clamp(dt*22.51)
    const bounce=on||story.fixed?0:.0071*sin((time-after)*26)*clamp(1-(time-after)*2.76)
    const n=weight+bounce
    board(n)
    if(!story.removed)nail.position.y=(story.raised?.084:.039)+n
 }
 function offer(){
    if(!loose()||inSaddle()||dist(U-.12,Z)>2.336||z<Z-.51)return
    reach(U,Y+.03,Z+.079,.264,begin)
    reach(U-.318,Y+.04,Z+.046,.228,begin)
 }
 function begin(){
    if(room||phase||activity||!loose())return
    const t=keep()
    atRest(t);on=false
    const owner=beforeHisName.g
    currentTalker=owner;owner.gaze=time+16
    if(!t.heard){
       t.heard=true
       caseSpeech('leafRoad',journey.hammer?null:'garretMove',journey.hammer?null:'garretYou')
    }
    return rightTheStep(t,{base,top,nail,nailShadow,hammer,hammerRest,head,flat,toolShadow,grip,palm,left,scraps,hole,target,brick,bridge,chipShadow,
       board,stoneDown,hammerDown,nailHome,atRest})
 }
 return {walk,offer,begin,base,top,nail,hammer,scraps,U,Y,Z}
})()


function rightTheStep(t,o){
 const {base,nail,nailShadow,hammer,hammerRest,head,flat,toolShadow,grip,palm,left,scraps,hole,target,brick,bridge,chipShadow,
    board,stoneDown,hammerDown,nailHome,atRest}=o
 const standing=C.position.clone(),looking=C.quaternion.clone()
 const low=base.localToWorld(new V(.101,.304,.617))
 const right=base.localToWorld(new V(.019,.482,.419))
 const ready=base.localToWorld(new V(-.117,.512,.393))
 const near=base.localToWorld(new V(-.073,.046,.042))
 const deep=base.localToWorld(new V(-.003,-.067,.186))
 const rail=base.localToWorld(new V(-.171,.071,-.041))
 const frame=new V(),center=new V()
 const elbow=new V(),hand=new V(),tip=new V(),cursor=new V()
 const rotate=new T.Quaternion(),axis=new T.Euler()
 const headPose=new T.Quaternion(),grasp=new T.Quaternion(),lever=new V()
 const gripAtRest=flat.clone().multiply(new T.Quaternion().setFromAxisAngle(up,PI-.295))
 const restingAxis=up.clone().applyQuaternion(flat),settle=new T.Quaternion()
 grasp.copy(gripAtRest)
 const last=new V()
 const lead=base.position
 const ground=new T.Plane(new V(0,1,0),-lead.y)
 const rest=new V(-.174,.054,.047)
 const firstAt=new V(-.049,.017,.065)
 const under=new V(.077,.026,.084)
 let turn=t.caught?1:0,pressure=0,readyAt=0,weight=0,mark=0,heft=0
 let bench=t.removed?1:0,eyeLow=t.fit?1:0,tool=0,retrieved=0,motion=0,accelerate=0
 // The hammer, the bent nail and the oak have weight even on a fast
 // mouse sweep. Keep their motion separate from the saved puzzle state.
 const guidedHead=new V(),stepDelta=new V(),liftOff=new V()
 const liftedTurn=new T.Quaternion(),fallenTurn=new T.Quaternion()
 let guided=false,clearance=t.raised&&!t.braced?1:0,driven=t.drive||0
 const flight=.318,reachOak=.344
 let start=0,delay=0,checked=0,chose=0,recoil=0,returning=null
 let move=new V(),selected=null,aim=new V(),moveQ=new T.Quaternion()
 let pullFrom=0,gripping=false,dwell=0,testing=false
 const handBefore=new T.Vector2()
 // Never clip a line or the anecdote about the garret. Drop the
 // directions the player has already figured out since Philip started.
 function clearCues(took=false){
    queue=queue.filter(id=>{
       if((took||t.caught)&&['stileBoots','garretMove','garretYou'].includes(id))return false
       if(t.caught&&['leafSecond','garretRight','leafWalk','leafPin','garretPry'].includes(id))return false
       if((motion||t.braced||t.removed)&&id==='garretBlock')return false
       if(t.fit&&['leafFix','garretOak','garretGrain','garretWide'].includes(id))return false
       return !(t.fixed&&['garretSide','leafMark','garretSet'].includes(id))
    })
 }
 function say(...words){
    currentTalker=beforeHisName.g
    caseSpeech(...words)
 }
 function within(a,location,limit=.175){
    tip.copy(location).add(lead).project(C)
    return tip.z<1&&hypot((tip.x-a.hand.x)*C.aspect,tip.y-a.hand.y)<limit
 }
 function beneath(){
    stoneDown()
    if(!t.raised||t.removed)return
    const p=t.braced?1:0
    if(!p)return
    brick.position.copy(under)
    brick.rotation.y=-.078
    chipShadow.visible=false
 }
 function catchIt(){
    if(tool>0)return
    tool=1;readyAt=time;clearCues(true)
    if(!t.showClaw){
       t.showClaw=true
       say('leafSecond','garretRight','leafWalk','leafPin')
    }
    cue('latch',.094,.039,1.15)
 }
 function claw(a){
    gripping=true;dwell=time
    a.grasp=true;handBefore.copy(a.hand)
    pullFrom=pressure
    if(!t.caught)pressure=0
 }
 function dropGrip(a){
    gripping=false;a.grasp=false
 }
 function pry(a){
    if(!gripping||!stoneUse())return
    const dx=(a.hand.x-handBefore.x)*C.aspect
    const dy=handBefore.y-a.hand.y
    if(!t.caught){
       turn=clamp(mark+dx*2.173,-.604,1)
       if(turn>.968){
          turn=1;t.caught=true;clearCues()
          cue('latch',.142,.29,1.38)
          handBefore.copy(a.hand);pullFrom=0
       }else if(dy>.158){
          // Pushing the claw straight ahead only skates off the bent head.
          cue('rattle1',.116,.094,1.578)
          pressure=0;delay=.319
          dropGrip(a)
          if(!t.slipped){t.slipped=true;say('garretPry','leafPin')}
       }
       return
    }
    pressure=clamp(pullFrom+dy*2.732)
    if(pressure<1)return
    dropGrip(a)
    if(!t.raised){
       t.raised=true;delay=.37
       t.caught=true;pressure=0;clearCues()
       cue('thunk',.149,.216,.816)
       say('garretBlock')
    }else if(t.braced){
       delay=1.024;pressure=0;t.removed=true
       retrieved=time;clearCues()
       liftOff.copy(nail.position);liftedTurn.copy(nail.quaternion)
       cue('creak',.139,.162,1.246)
       cue('latch',.139,-.253,1.18,flight)
       say('garretNice','leafFix','garretOak')
    }
 }
 function takeBrick(){
    if(t.braced)return
    if(!t.raised){
       if(!t.advised){
          t.advised=true
          say('garretPiece','garretWaste','garretWhich','garretAttic','garretSmoke','garretDraw','garretFilth','garretCertain','garretGuess')
       }
       return
    }
    motion=time;chipShadow.visible=false;clearCues()
    if(!t.advised){
       t.advised=true
       say('garretPiece','garretWaste','garretWhich','garretAttic','garretSmoke','garretDraw','garretFilth','garretCertain','garretGuess')
    }
 }
 function fit(a,q){
    if(selected)return
    a.grasp=true;selected=q
    move.copy(q.rest);moveQ.copy(q.pose)
    q.shade.visible=false
    start=time;chose=0;dwell=time
    handBefore.copy(a.hand)
    cue('rattle1',.06,-.321,1.04)
 }
 function away(a){
    if(!selected||returning)return
    // Back out of the crack and put the same piece down by the knee.
    // A second tap during the reach should just retract the fingers.
    const {position,quaternion}=selected.item
    returning={at:time,from:position.clone(),turn:quaternion.clone(),
       hold:smooth((time-start)/reachOak),span:.431*smooth(position.distanceTo(selected.rest)/.219)}
    chose=0;a.grasp=false
 }
 function wedgeHere(a){
    const rect=new V().copy(target);rect.z+=.029
    if(!selected||chose||returning)return
    if(time-start>reachOak&&within(a,rect,.315)){
       chose=time;delay=.739
       move.copy(selected.item.position)
       moveQ.copy(selected.item.quaternion)
       a.grasp=false
       cue('creak',.082,.097,1.362,.23)
    }
 }
 function drive(a){
    if(testing||t.fixed)return
    testing=true;heft=0
    a.grasp=true;start=time
    cue('rattle0',.054,.161,1.047)
 }
 function strike(a){
    dropGrip(a)
    testing=false
    const power=.218+.923*smooth(heft)
    delay=.447
    accelerate=time
    const full=(t.drive||0)+power*.91
    if(full>.002){
       const far=full>1.126&&heft>.458
       const end=full>=.948&&!far
       recoil=full
       a.hitAt=time+.124
       a.blow=()=>{
          cue('mallet',.17+.198*power,.206,1.077-.394*power)
          t.drive=far?.51:end?1:full
          if(far){
             if(!t.hard)say('garretSet')
             t.hard=true
             cue('thunk',.09,0,.702,.124)
          }
          if(end){
             t.fixed=true;delay=1.674;clearCues()
             say('leafAh','leafFeet','leafGood','garretLast','garretTrade','garretWork','garretHands','garretHouse')
          }
       }
    }
 }
 function toolPose(a,dt){
    // Stay on the claw side of the handle until we lay it flat. The
    // hammer used to switch to a driving pose while still aloft.
    const pulling=tool&&(!t.removed||retrieved)
    const working=pulling?(!retrieved||time-retrieved<.429):t.fit&&!t.fixed
    if(!pulling&&!t.fit&&!weight){
       hammerDown();return
    }
    const reach=.493
    weight=clamp(weight+dt*(working?1.647:-1.752))
    const h=smooth((weight-reach)/(1-reach))
    if(weight<.002){hammerDown();return}
    toolShadow.visible=h<.043
    // First bring the claw around the heel of the nail. Rotation around
    // the underside of the head gives a few inches of lift. A short
    // fulcrum under the poll gives the second bite.
    const arm=turn*1.337
    const jump=delay>0&&!t.caught&&!t.removed?.042*sin(clamp(delay/.324)*PI):0
    const d=t.removed?1:pressure
    const second=t.raised&&t.braced
    let lean=(t.raised?.481:0)+(t.removed?.601:d*(second?.551:.481))
    if(second&&!t.removed)lean=d*.651
    const slip=!t.raised&&!t.caught?.015:0
    const lifting=t.raised&&!t.braced&&!t.removed
    clearance=clamp(clearance+(lifting?1:-1)*dt/.199)
    const wait=.069*smooth(clearance)
    const rho=.084+slip+.012*clamp(d)-.033*sin(lean)+wait*.837
    const lift=(t.raised?.045:0)+jump+wait
    let y=.052+lift
    const apart=retrieved?clamp((time-retrieved)*2.04):0
    if(pulling){
       if(retrieved){
          y+=.176*sin(apart*PI)
          // Pull free of the hole before the iron rolls onto its
          // side. Its first landing coincides with the click on wood.
          const age=time-retrieved,p=clamp(age/flight)
          nailHome()
          fallenTurn.copy(nail.quaternion)
          nail.quaternion.slerpQuaternions(liftedTurn,fallenTurn,smooth(p))
          nail.position.lerpVectors(liftOff,nail.position,p*p*(2-p))
          nail.position.y=liftOff.y*(1-p)+.005*p+4.905*flight*flight*p*(1-p)+.008*sin(PI*clamp((age-flight)/.082))
       }else{
          const pull=t.raised&&!t.braced?0:d
          stepDelta.set(-.013*pull,.039+lift-wait+.041*pull,.091)
          nail.position.add(stepDelta.sub(nail.position).clampLength(0,dt*.811))
          nail.rotation.z+=clamp(.031+.177*pull-nail.rotation.z,-dt*3.413,dt*3.413)
          nailShadow.visible=true
       }
       tip.set(.01+sin(arm)*rho,y,.091+cos(arm)*rho)
       if(!guided){guided=true;guidedHead.copy(tip)}
       guidedHead.add(stepDelta.subVectors(tip,guidedHead).clampLength(0,dt*1.47))
       tip.copy(guidedHead)
       rotate.setFromEuler(axis.set(.061+lean,arm,PI,'YXZ'))
    }else{
       // Poll points into the end grain. Pull the handle back on press
       // and swing through to the oak on release.
       const p=Math.max(0,time-accelerate)
       const lift=testing?heft:accelerate&&p<.124?heft*(1-smooth(p/.124)):0
       const draw=testing?.067+.098*lift:
          accelerate&&p<.124?.067*(1-smooth(p/.116))+.098*lift:
          accelerate&&p<.389?.067*smooth((p-.148)/.241):.067
       const toe=.185+.029+.107-.099*driven
       tip.set(.027+.155*draw,-.084+.197*draw,toe+.086+draw)
       rotate.setFromEuler(axis.set(.001-.48*draw,PI+.239*draw,-1.563+.591*draw,'YXZ'))
    }
    // Keep the poll over the work while the haft rolls through the
    // palm. Transport the grip along the shaft so there is no wrist
    // flip as the bent iron comes loose.
    headPose.slerpQuaternions(flat,rotate,h)
    hammer.quaternion.rotateTowards(headPose,7.251*dt)
    const headAtRest=hand.set(0,.261,0).applyQuaternion(flat).add(hammerRest)
    hammer.position.lerpVectors(headAtRest,tip,h)
    hammer.position.y+=.17*sin(PI*h)
    lever.set(0,1,0).applyQuaternion(hammer.quaternion)
    hammer.position.addScaledVector(lever,-.261)
    last.copy(up).applyQuaternion(grasp)
    grasp.premultiply(headPose.setFromUnitVectors(last,lever))
    // Lowering the claw leaves a twist in the wrist. Bleed it out
    // along the haft, from the start of the descent through release.
    // Both orientations keep the palm centred on the moving shaft.
    if(!working&&weight<.916){
       settle.setFromUnitVectors(restingAxis,lever).multiply(gripAtRest)
       grasp.rotateTowards(settle,dt*3.69*smooth((.916-weight)/.277))
    }
    const moving=1-smooth(weight/reach)
    hand.copy(hammer.position).addScaledVector(lever,.027)
    // This view changes sides as the oak goes in. Retreat to the
    // bottom of the current view on both passes, clear of the tread.
    if(moving)hand.lerp(base.worldToLocal(C.localToWorld(cursor.set(.146,-.332,-.241))),moving)
    hand.y+=.087*sin(moving*PI)
    elbow.set(.527,.138,.682)
    grip.show(hand,grasp,0,0,elbow)
 }
 function scrapsAt(a,dt){
    const q=selected
    // The scraps are beside the left knee. Reach first, then lift.
    const grasp=returning?returning.hold:smooth((time-start)/reachOak)
    const f=clamp((time-start-reachOak)*4.093),arrive=smooth(f)
    if(returning){
       const {at,from,turn,span}=returning
       const age=time-at,k=span?smooth(age/span):1
       q.item.position.lerpVectors(from,q.rest,k)
       q.item.position.y+=.189*span*sin(k*PI)
       q.item.quaternion.copy(turn).slerp(q.pose,k)
       if(k===1)q.shade.visible=true
       if(age>=span+.345){
          returning=null;selected=null;left.off()
          return
       }
    }else if(chose){
       const k=clamp((time-chose)*3.326)
       tip.copy(target);tip.z+=.029
       q.item.position.lerpVectors(move,tip,smooth(k))
       q.item.quaternion.copy(moveQ).slerp(rotate.setFromEuler(axis.set(.019,0,0)),smooth(k))
       const force=sin(PI*clamp((time-chose-.172)*1.886))
       board(q.index===2?.048*force:q.index===0?-.019*force:.011*force)
       if(time-chose>.695){
          board(0)
          if(q.index===1){
             t.fit=true;t.drive=0;clearCues()
             say('garretSide','leafMark');cue('mallet',.077,-.112,.91)
             selected=null;chose=0;palm.off();left.off()
             atRest(t)
             return
          }
          if(!q.index&&!t.soft){t.soft=true;say('garretGrain')}
          if(q.index===2&&!t.thick){t.thick=true;say('garretWide')}
          cue('thunk',.098,.125,1.083)
          away(a)
          return
       }
    }else{
       // Project the fingers on a horizontal plane. As the player brings
       // the narrow end towards the crack, tuck the hand under the edge.
       if(a.ray.ray.intersectPlane(ground,cursor)){
          cursor.sub(lead)
          const f=clamp((cursor.z-.03)*5.89)
          const near=within(a,target,.314)
          aim.set(clamp(cursor.x,-.518,.334),.226*(1-f)+.071+.084*(1-arrive),clamp(cursor.z,-.371,.226))
          if(near){aim.copy(target);aim.z+=.139;aim.y+=.045}
          // The timber is a step above the plane of the crack.
          // Re-projecting an unmoved cursor onto that lower plane
          // used to take the piece farther away as it came up.
          const shift=smooth(a.hand.distanceTo(handBefore)*5.12)
          aim.x=move.x+(aim.x-move.x)*shift
          aim.z=move.z+.086*arrive+(aim.z-move.z-.086*arrive)*shift
          aim.lerp(move,1-arrive)
          q.item.position.lerp(aim,Math.min(1,dt*2.483/Math.max(.0001,aim.distanceTo(q.item.position))))
          q.item.quaternion.copy(q.pose).slerp(rotate.setFromEuler(axis.set(.141,0,0)),arrive)
          if(near&&arrive===1&&a.grasp)wedgeHere(a)
       }
    }
    hand.set(.021,.011,.074).applyQuaternion(q.item.quaternion).add(q.item.position)
    const withdraw=returning?smooth((time-returning.at-returning.span)/reachOak):
       chose&&q.index===1?smooth((time-chose-.347)/reachOak):0
    hand.lerp(belowFrame(base,elbow,-1,.235),1-grasp*(1-withdraw))
    left.show(hand,-.213,-.612,-.726,elbow.set(-.435,.099,.532),new V(.001,.034,-.056))
 }
 function brickAt(){
    const age=time-motion
    const k=clamp((age-.242)/.572)
    brick.position.lerpVectors(bridge,under,smooth(k))
    brick.position.y+=.139*sin(k*PI)
    brick.rotation.y=.113-.191*k
    hand.copy(brick.position);hand.x-=.018;hand.y+=.013
    // Move the left hand in from below the frame while the right
    // keeps the nail under tension. Let go only after the brick lands.
    const hold=smooth(age/.241)*(1-smooth((age-.816)/.216))
    hand.lerp(elbow.set(-.29,.064,.429),1-hold)
    left.show(hand,-.217,-.719,-.613,elbow.set(-.437,.097,.513),new V(.002,.041,-.056))
    if(k===1&&!t.braced){
       t.braced=true
       cue('thunk',.134,.19,1.329)
    }
    if(age>=1.034){
       motion=0;delay=.151
       left.off();clearCues()
    }
 }
 function testWood(){
    if(checked)return
    checked=time
    cue('creak',.132,-.155,.947)
    if(!t.tested){t.tested=true;say('garretEnd','garretTap')}
 }
 function chooseHit(){
    if(this.t<.295||motion||delay>0||t.fixed||chose||returning)return
    if(testing||gripping)return
    if(t.fit){
       if(within(this,target,.51)||within(this,hammer.position,.39)||within(this,tip.copy(head.position).applyQuaternion(hammer.quaternion).add(hammer.position),.398))
          this.hit('hit',()=>drive(this))
       return
    }
    if(t.removed){
       if(selected){
          if(within(this,target,.338))this.hit('gap',()=>wedgeHere(this))
          else this.hit('back',()=>away(this))
          return
       }
       for(let q of scraps)if(within(this,q.rest,.168)){
          this.hit(q.index+1,()=>fit(this,q));return
       }
       if(within(this,firstAt,.213))this.hit('tread',testWood)
       return
    }
    if(within(this,bridge,.191)&&!t.braced){
       this.hit('stone',takeBrick);return
    }
    if(t.raised&&!t.braced)return
    const iron=within(this,hole,.231)
    if(!tool){
       if(iron||within(this,rest,.31)||within(this,hammerRest,.227))
          this.hit('hammer',catchIt)
       else if(within(this,firstAt,.392))this.hit('tread',testWood)
    }else if(weight>.881){
       if(iron||within(this,hammer.position,.541)||within(this,tip.copy(head.position).applyQuaternion(hammer.quaternion).add(hammer.position),.419)){
          this.hit('pull',()=>{mark=turn;claw(this)})
       }
    }
 }
 function moveView(dt){
    const a=this
    delay=Math.max(0,delay-dt)
    if(checked){
       const p=clamp((time-checked)*1.784)
       board(-.019*sin(PI*p))
       if(p>=1)checked=0
    }
    if(readyAt&&weight>.915&&time-readyAt>.31){
       if(stoneUse()&&!gripping&&!t.raised){mark=turn;claw(a)}
       readyAt=0
    }
    if(gripping){
       pry(a)
       if(!stoneUse()){
          if(!t.caught)mark=turn
          if(time-dwell<.241&&!t.caught&&!t.slipped){
             t.slipped=true;houseOnce('leafPin')
          }
          dropGrip(a)
       }
    }
    if(!gripping)pressure=Math.max(0,pressure-dt*2.239)
    if(testing){
       heft=clamp(heft+dt*1.714)
       if(!stoneUse())strike(a)
    }
    if(a.blow&&time>=a.hitAt){a.blow();a.blow=null}
    if(selected&&!chose&&!returning){
       if(a.grasp&&!stoneUse())a.grasp=false
       if(time-dwell>reachOak&&a.hand.distanceTo(handBefore)>.085)wedgeHere(a)
    }
    if(retrieved&&time-retrieved>1.009){
       retrieved=0;tool=0;weight=0;atRest(t)
    }
    if(t.fit){
       const elapsed=accelerate?time-accelerate-.124:0
       const blend=sin(PI*clamp(elapsed*3.223))**2
       const level=t.fixed?1:t.drive||0
       // Only the fraction of this draw after contact advances the
       // oak. Even an overdrive starts with the poll on the end grain.
       const shift=clamp(elapsed,0,dt)*6.7
       driven+=clamp(level-driven,-shift,shift)
       const v=driven+(recoil-driven)*blend
       scraps[1].item.position.z=target.z+.029-.099*v
       board((blend>.0001?-.008:0)*blend)
    }
    if(t.fixed&&delay<=.002){a.later(.039)}
    if(motion)brickAt()
    if(selected)scrapsAt(a,dt)
    const k=smooth(a.t/.312)
    bench+=(Number(!!t.removed&&!t.fit)-bench)*clamp(dt*5.072)
    const lowering=returning?0:selected?chose?1:smooth((.347-a.hand.y)*1.146):0
    eyeLow+=((t.fit?1:lowering)-eyeLow)*clamp(dt*5.099)
    frame.lerpVectors(right,ready,bench)
    frame.lerp(low,eyeLow)
    center.lerpVectors(near,rail,bench)
    center.lerp(deep,eyeLow)
    if(motion){
       const bent=smooth((time-motion)/.207)*(1-smooth((time-motion-.317)/.568))
       frame.x-=.171*bent
       frame.z-=.095*bent
       center.x-=.082*bent
    }
    a.look(frame.lerp(standing,1-k),center,69+6*bench-12*eyeLow,1.587)
    if(k<1){C.quaternion.slerp(looking,1-k);C.updateMatrixWorld(true)}
    toolPose(a,dt)
 }
 beneath()
 const a=caseAction('tread',{
    streetAt:true,grasp:false,view:true,kit:o,
    move:moveView,test:chooseHit,
    pointerMoved(){pry(this)},
    closing(){
       if(motion)motion=0
       queue=queue.filter(id=>!['garretMove','garretYou','garretRight','leafWalk','leafPin','garretPry','garretBlock','leafFix','garretOak','garretSide','leafMark'].includes(id))
       palm.off()
       atRest(t);beneath()
    },
    hint(){
       if(t.fixed)return 'The step sits level.'
       if(t.fit)return 'Tap the hammer or the end of the oak. Short taps are safest near the end. Hold and release for a stronger blow.'
       if(t.removed)return selected?'Bring the narrow end to the crack under the right end of the step.':'Choose a thin piece of oak. Look at the grain along the end.'
       if(t.raised&&!t.braced)return 'Take the piece of brick beside the wood to brace the head.'
       if(!tool)return 'Pick up the claw hammer lying next to the nail.'
       return t.caught?'Hold the hammer and pull down to lift the nail.':'Hold the hammer and sweep to the right, around the bent head. Then pull toward you.'
    }
 })
 return a
}

