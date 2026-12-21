
// Sit at the actual table on the upper road. E and the primary button
// use the same hold, release and impulse. Scores only change on settling.
function invitePitch(){
 const t=tale('pitch')
 if(t.complete)return sayHere(martin,t.games>1?'tpAgain':'tpGone','tpDare')
 if(t.stage===2)return sayHere(martin,'tpPiece')
 if(!t.stage){
   nextBeat('pitch',1,[journey.day===2?'tpSun':null,'tpGame','tpAsk','tpDump','tpMade','tpStart'])
   currentTalker=martin
 }else sayHere(martin,t.played?'tpBack':'tpStart','tpRule')
}
function pitchEdge(t){
 if(activity||phase||inSaddle()||!lottery.bed.visible)return
 const {bed,spare}=lottery
 let p=bed.position
 spare.visible=t.stage===2&&!t.complete
 if(dist(p.x,p.z)>3.86)return
 const [a,b]=martin.pod.seats[1]
 if(dist(a,b)<2.88)reach(a,p.y-.167,b,.49,startPitch)
 if(dist(p.x,p.z)<2.912){
   const play=spare.visible?inspectCounter:startPitch
   reach(p.x,p.y,p.z+.154,.598,play)
   if(spare.visible)reach(p.x+.694,p.y+.012,p.z+.232,.197,play)
 }
}
function pitchFrame(a){
 const o=lottery.bed.position
 const fit=Math.max(1,.985/C.aspect),angle=.839
 const t=smooth(a.t/.6)
 // The seated legs, lap and resting hand belong below our own eyes.
 // Do not render a second body on the empty seat as we approach it.
 passengersLegs.visible=t>.934
 const reach=.886,lean=1.068
 C.position.set(o.x+lean,o.y+reach,o.z).lerp(a.origin,1-t)
 C.rotation.set(-angle,HALF,0)
 C.quaternion.slerp(a.rotation,1-t)
 const f=68+(2*Math.atan(Math.tan(31*PI/180)*fit)*180/PI-68)*t
 if(C.fov!==f){C.fov=f;C.updateProjectionMatrix()}
 C.updateMatrixWorld(true)
}
function pitchPoint(a){
 let p=new V(a.hand.x,a.hand.y,.33).unproject(C)
 const cam=C.position,center=lottery.bed.position
 p.sub(cam)
 const factor=(center.y+.002-cam.y)/Math.min(-.036,p.y)
 p.multiplyScalar(factor).add(cam)
 a.target.set(clamp(center.z-p.z,-.567,.567),clamp(p.x-center.x,-.565,.565))
 a.angle=Math.atan2(a.target.x-.121,.731-a.target.y)
 const dot=$('finger')
 dot.hidden=a.anim!=='lead'||a.t<.636
 dot.className=a.pull!=null?'grip':'contact'
 dot.style.left=(50+50*a.hand.x)+'%'
 dot.style.top=(50-50*a.hand.y)+'%'
 if(a.pull!=null){
    // The range shortens as the wrist comes forward again. Give a
    // moving point of aim, with no prediction of collisions or score.
    let power=holdCounter(a)
    let span=.37205+power*(.71737+.22421*power)
    let mark=new V(center.x+.731-span*cos(a.angle),center.y+.005,center.z-.121-span*sin(a.angle)).project(C)
    dot.style.left=(50+50*mark.x)+'%'
    dot.style.top=(50-50*mark.y)+'%'
 }
 if(a.anim==='lead'&&time-a.until>.413)action=()=>{if(a.pull==null&&a.anim==='lead')a.pull=time}
}
function holdCounter(a){
 const rate=.856
 if(a.pull==null)return 0
 let raw=.5-.5*cos(tau*rate*.5*Math.max(0,time-a.pull))
 // Ease the wrist near the distance being sighted. A 30 Hz player
 // still gets several frames in which to let go cleanly.
 const dist=hypot(a.target.x-.121,.731-a.target.y)
 const sight=clamp((Math.sqrt(.71737**2+4*.22421*Math.max(0,dist-.37205))-.71737)/.44842)
 const gap=raw-sight
 return raw-.886*gap*(1-smooth(abs(gap)*4.309))*smooth(Math.min(raw,1-raw)*21)
}
function pitchFingers(a,chip){
 const {palm,penumbra}=lottery
 const lead=a.anim==='lead',throwing=a.anim==='loft'&&a.last?.side===0
 const beat=throwing?time-a.release:0
 const toss=throwing?smooth((beat+.116)/.116):0
 const drawn=lead?holdCounter(a):a.power*(1-toss)
 const ease=smooth(beat/.165),away=smooth((beat-.097)/.312)
 palm.visible=penumbra.visible=lead||throwing&&beat<.413
 if(!palm.visible)return
 const angle=a.angle,age=time-a.until
 const approach=lead?1-smooth(age/.243):0
 const lift=lead?1-smooth((age-.192)/.248):0
 const pile=lottery.stacks[lead?a.list.length-1:a.list.length-2].position
 const h=(.107+.088*drawn+ease*.126-away*.083)*(1-lift)+.014*lift+.061*sin(PI*lift)
 const x=(.121+a.target.x*.026*(1-toss)+.069*sin(angle)*ease+.206*away)*(1-lift)+pile.x*lift
 const z=(.731+.113*drawn-.128*ease+.447*away)*(1-lift)+pile.z*lift
 palm.position.set(x+.013+.233*approach,h-.039+.099*lift+.029*approach,z+.044+.306*approach)
 palm.rotation.set(-.061+.263*drawn-.53*ease-.873*lift,-angle*.27*(1-lift)+.134,-1.319+drawn*.229+ease*.24-.232*lift)
 penumbra.position.set(palm.position.x+.042,.0019,palm.position.z)
 penumbra.material.opacity=(.521-drawn*.17)*(1-approach)*(1-away)
 if(lead||beat<=0){
   const piece=lead?chip:castPieces[a.list.length-1]
   piece.p.position.set(x,h,z)
   piece.p.rotation.set(.143*drawn+.454*toss,(1-lift)*(throwing?a.last.angle*toss-angle*(1-toss):-angle),.078*(1-lift)*(1-toss))
   piece.p.visible=true;piece.drop.visible=false
 }
}
function placeMartinHand(a,item){
 const his=a.anim==='him'||a.anim==='loft'&&a.last?.side===1
 const rest=new V(-.205,martin.h*.199+martin.pod.level-martin.sitFloor+.727,.469)
 if(!his){
    martin.gear.grip(1,rest,1,.883,-.221,.186)
    return
 }
 const wait=a.anim==='him'?clamp(1-(a.until-time)/.744):1
 const step=a.anim==='him'?0:smooth((time-a.release)/.263)
 const extend=smooth(wait)
 const rise=.017+.132*sin(wait*PI)+.123*step
 const d=lottery.bed.position
 const gripX=-.119,at=d.y+.043+rise,along=-.785+.061*extend+.045*step
 const q=new V(martin.z-d.z+gripX,at-martin.sitFloor+martin.h*.199,d.x+along-martin.x)
 q.applyAxisAngle(up,HALF-martin.yaw)
 const waiting=a.anim==='him'?1-smooth(wait/.284):smooth((time-a.release-.232)/.278)
 q.lerp(rest,waiting)
 martin.gear.grip(1,q,1,.915,-.249,.167)
 if(wait<1){
   item.p.visible=true;item.drop.visible=false
   item.p.position.set(gripX-.013,at-d.y+.016,along+.032)
   item.p.rotation.set(.253*wait,wait*.661,-.134)
 }
}
function launchCounter(a){
 let side=a.anim==='him'?1:0
 const [angle,power]=side?martinPlay(tale('pitch'),a.list):[a.angle,holdCounter(a)]
 const p=a.last=makeCast(side,angle,power,.382+.113*cos(.89*time))
 a.before=counterScores(a.list)
 a.list.push(p)
 // On key-up commit the player's power immediately, then give the
 // wrist a short return to the actual release point. Only the fraction
 // of the frame after release belongs to the flight.
 a.power=power
 a.release=time+(side?0:.116)
 a.drift=0;a.anim='loft';a.knocked=false;a.pull=null
 rustle(side?1512:1834,.148,.104,0,side?-.23:.18)
}
function laud(a,id,...more){
 if(!id)return
 if(!listening())sayHere(martin,id,...more)
 else if(!queue.length)converse(id,...more)
}
function callPitch(a){
 let p=a.last,n=a.list.length
 const score=counterScores(a.list),t=tale('pitch')
 const worth=stakeAt(p)
 for(let i of [0,1])lottery.scores[i](score[i],3-Math.floor((n+i)/2))
 if(n>=6){
   t.games=(t.games||0)+1
   if(score[0]>score[1])t.wins=(t.wins||0)+1
   t.best=Math.max(t.best??-6,score[0]);t.scores=score
   const win=score[0]===score[1]?['tpDraw','tpDraw2']:score[0]>score[1]?['tpWin']:['tpLoss']
   if(!t.complete)t.stage=2
   a.anim='end'
   a.until=time+1.61
   if(listening())converse(...win)
   else sayHere(martin,...win)
   if(!t.complete)converse('tpLook')
   saveWalk(true)
   return
 }
 const hit=score[1-p.side]<a.before[1-p.side]
 if(p.side){
   const touching=!recentlySaid('tpFoul',126)?'tpFoul':!recentlySaid('tpSkip',73)?'tpSkip':'tpNick'
   let line=worth===6?'tpBig':worth===-2?'tpOops':!worth?touching:
     score[1]<score[0]&&n===5?'tpLosing':worth>2?'tpLucky':null
   if(n===1&&!a.replay){
      converse('tpBlack','tpGrip')
   }else if(n===5)laud(a,line||'tpLast')
   else laud(a,line||(n===1?'tpNext':'tpTwice'))
   a.anim='lead'
   a.until=time
   a.hand.set(.0,.308)
 }else{
   const line=hit?'tpWhoa':p.lost?'tpOut':worth===-2?'tpNo':!worth?'tpNear':worth===6?'tpSix':
      worth===3?'tpYes':a.knocked?'tpWall':'tpTake'
   laud(a,line)
   if(n===2&&!t.bump&&!hit){t.bump=true;converse('tpBump')}
   a.anim='him'
   a.until=time+2.151
 }
}
function rollingChips(a,dt){
 if(a.anim==='loft'){
   a.drift+=clamp(time-a.release,0,Math.min(.106,dt))
   const fall=(p,v)=>impact(p.side?841:1061,0,.027*clamp(v,.283,2.031),.072)
   const strike=(p,q,v)=>{
     a.knocked=true
     impact(1324,.0,.087,.106);impact(741,.028,.028,.105)
   }
   while(a.drift>=1/240){
     a.drift-=1/240
     if(!stepPieces(a.list,fall,strike)){
        callPitch(a);break
     }
   }
 }
 for(let i=0;i<castPieces.length;i++){
   let {p,drop}=castPieces[i],o=a.list[i]
   p.visible=!!o&&!o.lost
   drop.visible=p.visible&&!o?.over
   if(!o)continue
   p.position.set(o.x,.00394+o.y+.021*abs(sin(o.rock)),o.z)
   p.rotation.set(o.rock,o.angle,0)
   drop.position.set(o.x,.0019,o.z)
   drop.material.opacity=.737-.423*clamp(o.y/.091)
 }
}


// Put the counter between the player and the board. Attach it to the
// hand's position in view space so the distance is stable at any FOV.
function inspectCounter(){
 const a=activity
 if(!a)return startPitch(true)
 if(a.anim!=='end'||a.t<.626||time<a.until)return
 a.anim='study';a.exam=time;a.flip=null
 for(let p of a.list)if(!p.side&&!p.lost){p.lost=true;break}
 lottery.spare.visible=false
 $('finger').hidden=true
 rustle(681,.13,.053,.001)
}
function studyCounter(a){
 const {painting,palm,bed}=lottery
 const moving=a.flip!=null
 const f=smooth((time-a.exam)/.586),q=moving?smooth((time-a.flip)/.561):0
 const hold=1-Math.min(1,abs(.5-q)*2)
 C.fov=57-f*23;C.updateProjectionMatrix();C.updateMatrixWorld(true)
 bed.updateMatrixWorld(true)
 let pos=new V(-.013+.015*sin(PI*q),.012-.142*(1-f)+.002*cos(3*time),-.184-.214*(1-f)-.025*hold)
 let axis=new T.Quaternion().setFromEuler(new T.Euler(.053+.058*sin(time*1.08),.197+.111*sin(time*1.597)-q*PI,.147-.067*q+.177*hold,'YXZ'))
 const turn=new T.Quaternion().setFromAxisAngle(up,-HALF).multiply(C.quaternion)
 function placement(o,p,angle){
    o.visible=true
    o.position.copy(p).applyQuaternion(turn).add(bed.worldToLocal(C.position.clone()))
    o.quaternion.copy(turn).multiply(angle)
 }
 // Turn it over on the pads of the fingers.
 placement(painting,pos,axis.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),HALF)))
 const pose=new T.Quaternion().setFromEuler(new T.Euler(1.317-.16*hold+.056*q,.343-.421*hold,-1.384-.125*q))
 placement(palm,pos.clone().sub(new V(-.009,.009,-.057).applyQuaternion(pose)).add(new V(0,-.003*hold,-.017*hold)),pose)
 lottery.tuckThumb(.477+.523*hold)
 placement(lottery.contact,pos.clone().add(new V(-.002,-.002,-.007-.014*hold)),new T.Quaternion())
 if(!moving&&f>=1){
    signalPiece(bed.localToWorld(painting.position.clone()),.22)
 }
 if(!moving&&f>=1)action=()=>{
   if(a.flip!=null)return
   a.flip=time
   impact(1103,.215,.035,.086)
 }
 if(q===1&&!a.seen){
   a.seen=true
   resolve('pitch','A woman in a cap, cast from a chalk mold. Martin said his mother held still while he drew her.','portrait')
   if(!listening())sayHere(martin,'tpSide','tpSide2','tpSide3','tpSide4','tpGive')
   else converse('tpSide','tpSide2','tpSide3','tpSide4','tpGive')
 }
 if(a.seen){
    action=()=>endActivity(true)
    if(!listening()&&time-a.flip>1.293)a.endAt??=time+.873
 }
}
function signalPiece(position,aside=0){
 const point=position.project(C)
 const key=$('contact')
 key.hidden=false
 key.classList.remove('human')
 key.style.left=(50+50*point.x+aside*50/C.aspect)+'%'
 key.style.top=(50-50*point.y)+'%'
}
function startPitch(counterOnly=false){
 const t=tale('pitch')
 if(t.stage===2&&!t.complete)counterOnly=true
 const a={kind:'pitch',counterOnly,table:true,host:martin,from:[x,z,yaw,pitch],view:true,
    origin:C.position.clone(),rotation:C.quaternion.clone(),target:new T.Vector2(),hand:new T.Vector2(),
    anim:counterOnly?'end':'him',replay:!!t.played,list:[],angle:0,
    onAim(){if(a.anim==='lead')pitchPoint(a)},
    hint(){
       if(a.anim==='study')return a.seen?'Space to stand.':'Press E or click to turn it over.'
       if(a.anim==='end')return t.complete?'Press E for another round. Space to stand.':'Press E to pick up a piece.'
       return 'Aim with your mouse or arrows. Hold E or click and hold to draw back. Release to throw. A half pull reaches the middle.'
    },
    onStart(){
       sitAt(martin)
       remember('pitch')
       lottery.clear()
       lottery.spare.visible=counterOnly
       if(counterOnly){
          a.until=time+.67
          if(!listening())sayHere(martin,'tpLook')
          return
       }
       let first=!t.stage
       t.stage ||= 1
       t.played=true
       lottery.scores.forEach(f=>f(0,3))
       a.until=time+(a.replay?1.726:3.224)
       if(first)sayHere(martin,'tpMade','tpAim','tpFirst')
       else if(!a.replay){
          if(currentTalker===martin&&listening()){
             queue=queue.filter(line=>line!=='tpStart')
             converse('tpAim','tpFirst')
          }else sayHere(martin,'tpAim','tpFirst')
       }else sayHere(martin,'tpFirst')
       saveWalk(true)
    },
    onEnd(done){
       lottery.clear();standFrom(martin)
       lottery.spare.visible=!t.complete&&t.stage===2
       if(!done&&a.list.length<6&&a.anim!=='end'&&a.anim!=='study')sayHere(martin,'tpLeave')
    },
    tick(dt){
       pitchFrame(a)
       updatesInTown(dt,false)
       contacts.length=0
       if(a.anim==='lead'){
         let i=+(!!(keys.KeyD||keys.ArrowRight))-+(!!(keys.KeyA||keys.ArrowLeft))
         let j=+(!!(keys.KeyW||keys.ArrowUp))-+(!!(keys.KeyS||keys.ArrowDown))
         let rate=keys.AltLeft?.195:.926
         a.hand.x=clamp(a.hand.x+dt*rate*i/C.aspect,-.96,.96)
         a.hand.y=clamp(a.hand.y+dt*rate*j,-.96,.96)
         pitchPoint(a)
         if(a.pull!=null&&!holding&&!keys.KeyE){
            launchCounter(a)
            $('finger').hidden=true
         }
       }
       if(a.anim==='him'&&time>=a.until)launchCounter(a)
       rollingChips(a,dt)
       const piece=castPieces[Math.min(5,a.list.length)]
       for(let i=0;i<6;i++)lottery.stacks[(i+1)-i%2*2].visible=i>=a.list.length+(a.anim==='him'||a.anim==='lead'?1:0)
       if(!counterOnly)placeMartinHand(a,piece)
       pitchFingers(a,piece)
       if(a.anim==='end'&&time>=a.until){
          if(counterOnly)inspectCounter()
          else if(!t.complete){
            let p=a.list.find(v=>!v.side&&!v.lost)
            if(p)signalPiece(lottery.bed.localToWorld(new V(p.x,.047,p.z)))
            else signalPiece(lottery.bed.position.clone())
            action=inspectCounter
          }
          else action=()=>{endActivity(true);startPitch()}
       }
       if(a.anim==='study')studyCounter(a)
    }
 }
 startActivity(a)
 document.body.classList.add('atbench')
 a.tick(.001)
}
kitLabel.portrait='A pocket portrait'
episode('pitch','The woman in the chalk','martin',{
   say:invitePitch,return:invitePitch,tick:pitchEdge,
   note:t=>t.stage===2?'Martin left a piece on his board. He wants me to look at the other side.':
     'A table on the upper road. Three throws each. Land between the chalk lines. Watch where Martin puts his pieces.'
})
