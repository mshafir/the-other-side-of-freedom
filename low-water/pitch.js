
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
   if(spare.visible)reach(p.x+spare.position.z,p.y+.012,p.z-spare.position.x,.197,play)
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
// Hold opposite edges between the right thumb and forefinger. The
// offsets are relative to the face of the counter. The same contact
// survives the pickup, draw and release, whatever power the player sets.
const tossPose=new T.Quaternion().setFromEuler(new T.Euler(-.5841,-.0593,1.5847))
const tossOffset=new V(.006129,.048708,.040016),throwTilt=new T.Euler()
const launchHeight=.00394+.094+.021*abs(sin(.454))
function pitchFingers(a,chip){
 const {palm,penumbra,tuckThumb}=lottery
 const lead=a.anim==='lead',throwing=a.anim==='loft'&&a.last?.side===0
 const beat=throwing?time-a.release:0
 const toss=throwing?smooth((beat+.116)/.116):0
 const drawn=lead?holdCounter(a):a.power*(1-toss)
 const ease=smooth(beat/.165),away=smooth((beat-.097)/.312)
 palm.visible=penumbra.visible=lead||throwing&&beat<.413
 if(!palm.visible)return
 const angle=a.angle,age=time-a.until
 const approach=lead?1-smooth(age/.211):0
 const lift=lead?1-smooth((age-.211)/.202):0
 const pile=lottery.stacks[lead?a.list.length-1:a.list.length-2].position
 const rock=.143*drawn+.454*toss
 const h=(launchHeight+.088*drawn)*(1-lift)+pile.y*lift+.061*sin(PI*lift)
 const x=(.121+a.target.x*.026*(1-toss)+.069*sin(angle)*ease+.206*away)*(1-lift)+pile.x*lift
 const z=(.731+.113*drawn-.128*ease+.447*away)*(1-lift)+pile.z*lift
 const free=clamp(beat/.087)
 // Pick the casting up flat, roll it onto its edge while sighting,
 // then bring the leading edge level for the release.
 const aim=(.84-.248*angle)*(1-lift)
 const lean=-(.69+.067*drawn)*(1-lift)*(1-toss)
 palm.quaternion.setFromEuler(throwTilt.set(rock-.678*ease,aim,lean-.214*ease,'XZY'))
 palm.position.copy(tossOffset).applyQuaternion(palm.quaternion)
 palm.quaternion.multiply(tossPose)
 palm.position.x+=x+.233*approach
 palm.position.y+=h+.029*approach+.063*sin(PI*approach)+.073*free*(2-free)+.053*ease-.119*away
 palm.position.z+=z+.306*approach
 tuckThumb((1-smooth(approach))*(1-smooth(free)))
 penumbra.position.set(palm.position.x+.042,.0019,palm.position.z)
 penumbra.material.opacity=(.521-drawn*.17)*(1-approach)*(1-away)
 if(lead||beat<=0){
   const piece=lead?chip:castPieces[a.list.length-1]
   piece.p.position.set(x,h,z)
   piece.p.rotation.set(rock,(1-lift)*(throwing?a.last.angle*toss-angle*(1-toss):-angle),lean,'XZY')
   piece.p.visible=true;piece.drop.visible=false
 }
}
function placeMartinHand(a,item){
 const his=a.anim==='him'||a.anim==='loft'&&a.last?.side===1
 const rest=new V(-.205,martin.h*.199+martin.pod.level-martin.sitFloor+.775,.469)
 if(!his){
    martin.gear.grip(1,rest,1,.883,-.221,.186)
    return
 }
 const before=a.anim==='him'
 const remaining=before?a.until-time:0
 const since=before?0:time-a.release
 const pile=lottery.stacks[before?a.list.length+1:a.list.length].position
 const lift=smooth(1-remaining/.744),flick=clamp(1-remaining/.154)
 const follow=smooth(since/.239)
 const swing=sin(PI*lift),rock=.15*swing+.454*smooth(flick)
 const x=pile.x*(1-lift)-.121*lift
 const y=pile.y+(launchHeight-pile.y)*lift+.054*swing-.038*sin(PI*flick)**2
 const z=pile.z-.013*lift+.081*flick*flick
 // Aim the pads a finger's width behind the high edge of the chip.
 // The next frame of the toss starts on this very same arc.
 const d=lottery.bed.position
 const gripX=x-.004
 // The fingertips clear the spinning edge while it is still rising.
 const free=clamp(since/.113)
 const at=d.y+y+.0623+.004*sin(rock)+.033*free*(2-free)+.025*follow
 const along=z-.009+.059*follow
 const q=new V(martin.z-d.z+gripX,at-martin.sitFloor+martin.h*.199,d.x+along-martin.x)
 q.applyAxisAngle(up,HALF-martin.yaw)
 const waiting=before?smooth((remaining-.744)/.561):smooth((since-.219)/.359)
 q.lerp(rest,waiting)
 q.y+=.051*sin(PI*waiting)
 martin.gear.grip(1,q,1,.915,-.249,.167)
 if(before){
   item.p.visible=true;item.drop.visible=lift<.317
   item.drop.position.set(x,.001,z)
   item.p.position.set(x,y,z)
   item.p.rotation.set(rock,lift*(.382+.113*cos(.89*a.until))*2.683,0)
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
   if(!t.complete){
      t.stage=2
      lottery.spare.visible=!counterToKeep(a).piece
   }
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


// Pick the nearest bright counter without asking Boston to reach over
// Martin's half of the table. If they all went off, use the spare.
function counterToKeep(a){
 let nearest,reach=.944
 for(let i=0;i<a.list.length;i++){
    const p=a.list[i]
    if(p.side||p.lost||p.over)continue
    const d=hypot(p.x+.097,.873-p.z)
    if(d<reach){reach=d;nearest={piece:p,token:castPieces[i].p}}
 }
 return nearest||{token:lottery.spare}
}
function inspectCounter(){
 const a=activity
 if(!a)return startPitch(true)
 if(a.anim!=='end'||a.t<.626||time<a.until)return
 const {piece,token}=counterToKeep(a)
 a.anim='study';a.exam=time;a.flip=null
 a.take=keepCounter(token)
 if(piece)piece.lost=true
 token.visible=lottery.spare.visible=false
 $('finger').hidden=true
 rustle(681,.13,.053,.001)
}

// Work in board coordinates. The seated left hand slides the piece off
// the edge. The open right hand catches it and turns it up to the light.
function keepCounter(token){
 const {painting,palm,bed,contact,tuckThumb}=lottery
 const left=passengersLegs.userData.left
 const lap=left.position.clone(),rest=left.quaternion.clone()
 const board=bed.getWorldQuaternion(new T.Quaternion())
 const local=left.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(board)
 // Offsets measured from the finger pads on the two rendered meshes.
 // Reflection across X changes the signs of the Y and Z quaternion axes.
 const finger=new V(.005302,-.060289,-.052477)
 const pad=new V(-.012265,.043584,-.025542)
 const slidePose=new T.Quaternion(-.354005,-.178571,-.745359,.535942).normalize()
 const mirror=left.userData.palm.quaternion.clone()
 mirror.y*=-1;mirror.z*=-1
 const wrist=local.multiply(slidePose).multiply(mirror.invert())
 const support=new T.Quaternion(.278875,.462801,-.482431,.689422).normalize()
 const origin=token.position.clone(),angle=token.quaternion.clone()
 const draw=.313+.213*clamp(hypot(origin.x,.837-origin.z))
 const get=.438,edge=get+draw,fall=.086,catchAt=edge+fall,showAt=catchAt+.628
 const speed=.77,well=new V(.026,-.0323,.837+fall*speed)
 const lower=new V(.235,-.084,1.044)
 const flat=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-HALF)
 const coin=flat.clone().invert(),corner=new T.Quaternion()
 const rotation=new T.Quaternion(),face=new T.Quaternion()
 const point=new V(),centre=new V(),deck=new V(),at=new V()
 const q=new T.Euler()
 const base=clamp((.713-origin.z)*1.38)
 function move(a){
    const t=time-a.exam,turn=a.flip==null?-1:time-a.flip
    const dip=turn<0?0:smooth(turn/.195)*(1-smooth((turn-.659)/.293))
    const flick=.286,flight=.252,air=clamp((turn-flick)/flight)
    const reveal=smooth((t-catchAt-.056)/.572)
    const lift=smooth((t-catchAt)/.588),lean=smooth(t/get)*(1-smooth((t-get)/draw))
    const gaze=a.look==null?0:smooth((time-a.look)/.825)
    const pocket=a.endAt?smooth(1-(a.endAt-time)/.81):0
    const wait=1-smooth((t-edge+.23)/.388)
    // Bring Boston's left shoulder over the square and let him sit back
    // as the piece slides toward his right hand.
    // Leave room for the short arc above the palm when the player flips it.
    const scale=clamp((.98-C.aspect)*1.64)
    C.position.set(bed.position.x+1.068-.427*base*lean+.063*(1-wait)*(1-lift),
      bed.position.y+.886-.213*base*lean,bed.position.z-(origin.x*.671+.063)*lean)
    C.rotation.set(-.839-.126*(1-wait)*(1-lift)+.671*gaze,HALF,0)
    C.fov=(2*Math.atan(Math.tan(31*PI/180)*Math.max(1,.985/C.aspect))*180/PI)*(1-reveal)
       +(35+scale*12+dip*8+gaze*16)*reveal
    C.updateProjectionMatrix();C.updateMatrixWorld(true)
    const u=clamp((t-get)/draw),drag=smooth(u)
    deck.copy(origin).lerp(at.set(well.x,.004,.837),drag)
    deck.z+=speed*draw*u*u*(u-1)
    const approach=smooth(t/get),reach=approach*(1-smooth((t-edge)/.441))
    at.copy(deck).sub(finger)
    at.y+=.00306
    left.parent.worldToLocal(bed.localToWorld(at))
    left.position.lerpVectors(lap,at,reach)
    // Lift clear of the lip before reaching over it.
    left.position.z=lap.z+(at.z-lap.z)*reach*reach*(2.2-1.2*reach)
    left.position.y+=.173*sin(PI*reach)
    left.quaternion.copy(rest).slerp(wrist,reach)
    // Wait until the shoulders are moving back before offering the palm
    // beneath the lip. Keep the piece supported
    // while tipping the hand toward the eye.
    const present=smooth((t-edge+.26)/.236)
    centre.lerpVectors(lower,well,present)
    point.set(-.013+.021*gaze,.009-.047*dip-.149*gaze-.378*pocket,
       -.203-.141*dip-.237*gaze-.095*pocket)
    if(!prefs.still)point.y+=.0018*sin(3*time)
    bed.worldToLocal(C.localToWorld(point))
    centre.lerp(point,lift)
    face.setFromEuler(q.set(-1.031+.043*sin(time*1.08),.091,.142))
    face.slerp(flat,dip)
    rotation.copy(flat).slerp(face,lift)
    // Lift the pads into a toss. Match the upward and downward speed
    // of the counter on the two sides of its free flight.
    if(turn>=0){
       const compress=.093
       const low=1-clamp(Math.max(flick-turn,turn-flick-flight)/compress)
       const shift=9.81*flight*.25*compress*low*low
       centre.y+=shift
    }
    palm.visible=present>0
    palm.quaternion.copy(rotation).multiply(support)
    palm.position.copy(centre).sub(at.copy(pad).applyQuaternion(rotation))
    tuckThumb(.477*present)
    painting.visible=contact.visible=true
    if(t<=edge){
       painting.position.copy(deck)
       painting.quaternion.copy(angle).slerp(corner.identity(),drag)
       contact.position.set(deck.x,.0017,deck.z)
       contact.quaternion.identity()
    }else{
       if(t<catchAt){
          const s=t-edge
          painting.position.set(well.x,.004-4.905*s*s,.837+s*speed)
       }else{
          painting.position.copy(centre)
          painting.position.y+=4.905*flight*flight*air*(1-air)
       }
       corner.setFromAxisAngle(up,-PI*air)
       painting.quaternion.copy(rotation).multiply(corner).multiply(coin)
       contact.position.copy(centre).add(at.set(0,0,-.0047).applyQuaternion(rotation))
       contact.quaternion.copy(rotation).multiply(coin)
    }
    contact.material.opacity=.499*(1-.694*sin(PI*air))
    return {ready:t>=showAt,turned:air===1}
 }
 return {move,rest(){left.position.copy(lap);left.quaternion.copy(rest)}}
}
function studyCounter(a){
 const {ready,turned}=a.take.move(a)
 if(a.flip==null&&ready){
    signalPiece(lottery.painting.getWorldPosition(new V()),.22)
    action=()=>{
       if(a.flip!=null)return
       a.flip=time
       impact(1103,.538,.035,.086)
    }
 }
 if(turned&&!a.seen){
   a.seen=true
   resolve('pitch','A woman in a cap, cast from a chalk mold. Martin said his mother held still while he drew her.','portrait')
   if(!listening())sayHere(martin,'tpSide','tpSide2','tpSide3','tpSide4','tpGive')
   else converse('tpSide','tpSide2','tpSide3','tpSide4','tpGive')
 }
 if(a.seen){
    if(a.look==null&&voiceId==='tpSide2')a.look=time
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
       a.take?.rest()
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
            signalPiece(counterToKeep(a).token.getWorldPosition(new V()))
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
